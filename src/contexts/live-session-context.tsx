import { collection, doc, getFirestore, onSnapshot, setDoc, updateDoc } from "firebase/firestore";
import { createContext, useCallback, useEffect, useState, type ReactNode } from "react";

import { liveSessionConverter } from "@/converters/live-session-converter";
import { useItems } from "@/contexts/items-context";
import { useTransactions } from "@/contexts/transaction-context";
import { addTransactionToSession } from "@/services/live-session-service";
import { useTempTransactions } from "@/stores/useTempTransactions";
import type { LiveSession, LiveSessionInput, LiveSessionViewer } from "@/types/global";

export interface LiveSessionContextValue {
  currentSession: LiveSession | null;
  isSessionActive: boolean;
  sessionProducts: string[];
  startSession: (products: string[]) => Promise<LiveSession>;
  endSession: () => Promise<void>;
  updateViewers: (count: number) => Promise<void>;
  addTransaction: (transactionId: string) => Promise<void>;
  isLoading: boolean;
  error: Error | null;
}

export const LiveSessionContext = createContext<LiveSessionContextValue | null>(null);

interface LiveSessionProviderProps {
  children: ReactNode;
}

export function LiveSessionProvider({ children }: LiveSessionProviderProps) {
  const [currentSession, setCurrentSession] = useState<LiveSession | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  const { transactions } = useTransactions();
  const { items } = useItems();
  const { transactions: tempTransactions } = useTempTransactions();

  // Listen for active sessions
  useEffect(() => {
    setIsLoading(true);

    const db = getFirestore();
    const liveSessions = collection(db, "live_sessions").withConverter(liveSessionConverter);

    // Check for any active session (where time_end is null)
    const unsubscribe = onSnapshot(
      liveSessions,
      (snapshot) => {
        const activeSessions = snapshot.docs
          .map((doc) => doc.data())
          .filter((session) => session.time_end === null)
          .sort((a, b) => {
            const dateA = a.time_start instanceof Date ? a.time_start.getTime() : 0;
            const dateB = b.time_start instanceof Date ? b.time_start.getTime() : 0;
            return dateB - dateA; // Latest first
          });

        setCurrentSession(activeSessions.length > 0 ? activeSessions[0] : null);
        setIsLoading(false);
        setError(null);
      },
      (err) => {
        console.error("Error fetching live sessions:", err);
        setError(err instanceof Error ? err : new Error(String(err)));
        setIsLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  const updateSessionProfit = useCallback(
    async (profit: number) => {
      if (!currentSession?.id) return;

      try {
        const db = getFirestore();
        const sessionRef = doc(db, "live_sessions", currentSession.id);

        await updateDoc(sessionRef, {
          profit,
        });

        setCurrentSession((prev) => (prev ? { ...prev, profit } : null));
      } catch (err) {
        console.error("Failed to update session profit:", err);
      }
    },
    [currentSession],
  );

  const updateSessionMetrics = useCallback(
    async (profit: number, revenue: number) => {
      if (!currentSession?.id) return;

      try {
        const db = getFirestore();
        const sessionRef = doc(db, "live_sessions", currentSession.id);

        await updateDoc(sessionRef, {
          profit,
          revenue,
        });

        setCurrentSession((prev) => (prev ? { ...prev, profit, revenue } : null));
      } catch (err) {
        console.error("Failed to update session metrics:", err);
      }
    },
    [currentSession],
  );

  // Calculate profit whenever transactions or items change
  useEffect(() => {
    if (!currentSession || !transactions?.length || !items?.length) return;

    const sessionTransactions = transactions.filter((t) =>
      currentSession.transactions.includes(t.id || ""),
    );

    if (sessionTransactions.length === 0) return;

    const totalProfit = sessionTransactions.reduce((total, t) => {
      return (
        total +
        t.items.reduce((itemTotal, item) => {
          const inventoryItem = items.find((i) => i.id === item.id);
          if (inventoryItem) {
            const itemProfit = (item.sellingPrice - inventoryItem.buyingPrice) * item.quantity;
            return itemTotal + itemProfit;
          }
          return itemTotal;
        }, 0)
      );
    }, 0);

    updateSessionProfit(totalProfit);
  }, [currentSession, transactions, items, updateSessionProfit]);

  // Calculate profit and revenue from temp transactions in real-time
  useEffect(() => {
    if (!currentSession || !items?.length) return;

    // Calculate from confirmed transactions
    const sessionTransactions =
      transactions?.filter((t) => currentSession.transactions.includes(t.id || "")) || [];

    const confirmedProfit = sessionTransactions.reduce((total, t) => {
      return (
        total +
        t.items.reduce((itemTotal, item) => {
          const inventoryItem = items.find((i) => i.id === item.id);
          if (inventoryItem) {
            const itemProfit = (item.sellingPrice - inventoryItem.buyingPrice) * item.quantity;
            return itemTotal + itemProfit;
          }
          return itemTotal;
        }, 0)
      );
    }, 0);

    const confirmedRevenue = sessionTransactions.reduce((total, t) => {
      return (
        total +
        t.items.reduce((itemTotal, item) => {
          const itemRevenue = item.sellingPrice * item.quantity;
          return itemTotal + itemRevenue;
        }, 0)
      );
    }, 0);

    // Calculate from temp transactions
    const tempProfit = tempTransactions.reduce((total, tempTx) => {
      const item = items.find((i) => i.id === tempTx.productId);
      if (item) {
        const profit = (tempTx.price - item.buyingPrice) * tempTx.quantity;
        return total + profit;
      }
      return total;
    }, 0);

    const tempRevenue = tempTransactions.reduce((total, tempTx) => {
      return total + tempTx.price * tempTx.quantity;
    }, 0);

    // Total metrics = confirmed + temp
    const totalProfit = confirmedProfit + tempProfit;
    const totalRevenue = confirmedRevenue + tempRevenue;

    // Update session with combined metrics
    updateSessionMetrics(totalProfit, totalRevenue);
  }, [currentSession, transactions, tempTransactions, items, updateSessionMetrics]);

  const startSession = useCallback(async (products: string[]) => {
    setIsLoading(true);
    setError(null);

    try {
      const db = getFirestore();
      const newSessionRef = doc(collection(db, "live_sessions"));

      const currentDate = new Date();
      const newSession: LiveSessionInput = {
        transactions: [],
        time_start: currentDate,
        time_end: null,
        created_at: currentDate,
        viewers: [
          {
            count: 0,
            timestamp: currentDate,
          },
        ],
        products: products,
        profit: 0,
        revenue: 0,
      };

      await setDoc(newSessionRef, newSession);

      const createdSession = {
        ...newSession,
        id: newSessionRef.id,
      };

      setCurrentSession(createdSession);
      setIsLoading(false);
      return createdSession;
    } catch (err) {
      console.error("Failed to start live session:", err);
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      setIsLoading(false);
      throw error;
    }
  }, []);

  const endSession = useCallback(async () => {
    if (!currentSession?.id) return;

    setIsLoading(true);
    setError(null);

    try {
      const db = getFirestore();
      const sessionRef = doc(db, "live_sessions", currentSession.id);

      const currentDate = new Date();

      await updateDoc(sessionRef, {
        time_end: currentDate,
      });

      setCurrentSession((prev) => (prev ? { ...prev, time_end: currentDate } : null));
      setIsLoading(false);
    } catch (err) {
      console.error("Failed to end live session:", err);
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      setIsLoading(false);
      throw error;
    }
  }, [currentSession]);

  const updateViewers = useCallback(
    async (count: number) => {
      if (!currentSession?.id) return;

      try {
        const db = getFirestore();
        const sessionRef = doc(db, "live_sessions", currentSession.id);

        const currentDate = new Date();
        const newViewer: LiveSessionViewer = {
          count,
          timestamp: currentDate,
        };

        const updatedViewers = [...(currentSession.viewers || []), newViewer];

        await updateDoc(sessionRef, {
          viewers: updatedViewers,
        });

        setCurrentSession((prev) => (prev ? { ...prev, viewers: updatedViewers } : null));
      } catch (err) {
        console.error("Failed to update viewers:", err);
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
      }
    },
    [currentSession],
  );

  const addTransaction = useCallback(
    async (transactionId: string) => {
      if (!currentSession?.id) return;

      try {
        // Use the service function that automatically recalculates profit and revenue
        await addTransactionToSession(currentSession.id, transactionId);

        // Update local state to reflect the new transaction
        const updatedTransactions = [...(currentSession.transactions || []), transactionId];
        setCurrentSession((prev) => (prev ? { ...prev, transactions: updatedTransactions } : null));
      } catch (err) {
        console.error("Failed to add transaction:", err);
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
      }
    },
    [currentSession],
  );

  const value: LiveSessionContextValue = {
    currentSession,
    isSessionActive: !!currentSession && currentSession.time_end === null,
    sessionProducts: currentSession?.products || [],
    startSession,
    endSession,
    updateViewers,
    addTransaction,
    isLoading,
    error,
  };

  return <LiveSessionContext.Provider value={value}>{children}</LiveSessionContext.Provider>;
}
