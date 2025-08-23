import {
  collection,
  doc,
  getFirestore,
  onSnapshot,
  setDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { liveSessionConverter } from "@/converters/live-session-converter";
import { useItems } from "@/contexts/items-context";
import { useTransactions } from "@/contexts/transaction-context";
import type { LiveSession, LiveSessionInput, LiveSessionViewer } from "@/types/global";

interface LiveSessionContextValue {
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

const LiveSessionContext = createContext<LiveSessionContextValue | null>(null);

interface LiveSessionProviderProps {
  children: ReactNode;
}

export function LiveSessionProvider({ children }: LiveSessionProviderProps) {
  const [currentSession, setCurrentSession] = useState<LiveSession | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  const { transactions } = useTransactions();
  const { items } = useItems();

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
  }, [currentSession, transactions, items]);

  const startSession = useCallback(async (products: string[]) => {
    setIsLoading(true);
    setError(null);

    try {
      const db = getFirestore();
      const newSessionRef = doc(collection(db, "live_sessions"));

      const newSession: LiveSessionInput = {
        transactions: [],
        time_start: new Date(),
        time_end: null,
        created_at: new Date(),
        viewers: [
          {
            count: 0,
            timestamp: new Date(),
          },
        ],
        products: products,
        profit: 0,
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

      await updateDoc(sessionRef, {
        time_end: new Date(),
      });

      setCurrentSession((prev) => (prev ? { ...prev, time_end: new Date() } : null));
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

        const newViewer: LiveSessionViewer = {
          count,
          timestamp: new Date(),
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
        const db = getFirestore();
        const sessionRef = doc(db, "live_sessions", currentSession.id);

        const updatedTransactions = [...(currentSession.transactions || []), transactionId];

        await updateDoc(sessionRef, {
          transactions: updatedTransactions,
        });

        setCurrentSession((prev) => (prev ? { ...prev, transactions: updatedTransactions } : null));
      } catch (err) {
        console.error("Failed to add transaction:", err);
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
      }
    },
    [currentSession],
  );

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

export function useLiveSession() {
  const context = useContext(LiveSessionContext);

  if (!context) {
    throw new Error("useLiveSession must be used within a LiveSessionProvider");
  }

  return context;
}
