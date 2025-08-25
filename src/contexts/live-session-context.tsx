/**
 * Live Session Context - Local-First Live Streaming Management
 *
 * This context manages live selling sessions with a local-first approach:
 * - All session data is kept in local state during active sessions
 * - Firebase writes are deferred until session end to minimize API calls
 * - Automatic profit/revenue calculations in real-time
 * - Viewer count tracking with local updates
 * - Transaction management with local state
 *
 * Key Features:
 * - Zero Firebase writes during active sessions
 * - Automatic metric calculations (profit, revenue)
 * - Real-time viewer tracking
 * - Transaction linking
 * - Error handling and loading states
 * - Session lifecycle management (start → track → end → save)
 */

import { collection, doc, getFirestore, setDoc } from "firebase/firestore";
import { createContext, useCallback, useEffect, useState, type ReactNode } from "react";

import { useItems } from "@/contexts/items-context";
import { useTransactions } from "@/contexts/transaction-context";
import { liveSessionConverter } from "@/converters/live-session-converter";
import { useTempTransactions } from "@/stores/useTempTransactions";
import type { LiveSession, LiveSessionViewer } from "@/types/global";

/**
 * Live Session Context Value Interface
 * Defines all methods and state available to consumers of this context
 */
export interface LiveSessionContextValue {
  /** Current active session data (null if no active session) */
  currentSession: LiveSession | null;

  /** Whether a session is currently active (started but not ended) */
  isSessionActive: boolean;

  /** Array of product IDs selected for the current session */
  sessionProducts: string[];

  /** Start a new live session with specified products */
  startSession: (products: string[]) => Promise<LiveSession>;

  /** End the current session and save all data to Firebase */
  endSession: (additionalTransactionIds?: string[]) => Promise<void>;

  /** Cancel the current session without saving any data to Firebase */
  cancelSession: () => void;

  /** Update viewer count (local-only during session) */
  updateViewers: (count: number) => Promise<void>;

  /** Add a transaction ID to the session (local-only during session) */
  addTransaction: (transactionId: string) => Promise<void>;

  /** Add a product to the current session (local-only during session) */
  addProductToSession: (productId: string) => Promise<void>;

  /** Remove a product from the current session (local-only during session) */
  removeProductFromSession: (productId: string) => Promise<void>;

  /** Loading state for async operations */
  isLoading: boolean;

  /** Error state if any operation fails */
  error: Error | null;
}

/**
 * React Context for Live Session Management
 * Provides session state and methods to all child components
 */
export const LiveSessionContext = createContext<LiveSessionContextValue | null>(null);

/**
 * Props interface for the LiveSessionProvider component
 */
interface LiveSessionProviderProps {
  children: ReactNode;
}

/**
 * Live Session Provider Component
 *
 * Manages all live session state and provides session management functions.
 * Uses a local-first approach where all data is kept in memory during the session
 * and only saved to Firebase when the session ends.
 *
 * Session Lifecycle:
 * 1. startSession() - Creates local session with Firebase-compatible ID
 * 2. updateViewers() - Tracks viewer count locally
 * 3. addTransaction() - Links transactions locally
 * 4. endSession() - Saves complete session data to Firebase
 */
export function LiveSessionProvider({ children }: LiveSessionProviderProps) {
  // ==========================================
  // LOCAL STATE MANAGEMENT
  // ==========================================

  /** Current active session data - null when no session is active */
  const [currentSession, setCurrentSession] = useState<LiveSession | null>(null);

  /** Loading state for async operations (start/end session) */
  const [isLoading, setIsLoading] = useState<boolean>(false);

  /** Error state to track any failures in session operations */
  const [error, setError] = useState<Error | null>(null);

  // ==========================================
  // EXTERNAL DATA DEPENDENCIES
  // ==========================================

  /** All confirmed transactions from the transaction context */
  const { transactions } = useTransactions();

  /** All inventory items for profit calculations */
  const { items } = useItems();

  /** Temporary transactions from voice commands (pending confirmation) */
  const { tempTransactions } = useTempTransactions();

  // ==========================================
  // LOCAL SESSION METRIC UPDATES
  // ==========================================

  /**
   * Update Session Profit (Local Only)
   *
   * Updates the session's profit value in local state without Firebase writes.
   * Called automatically when transactions change to keep profit in sync.
   *
   * @param profit - New profit value to set
   */
  const updateSessionProfit = useCallback(
    async (profit: number) => {
      if (!currentSession?.id) return;

      try {
        // LOCAL ONLY - No Firebase writes during active session
        setCurrentSession((prev) => (prev ? { ...prev, profit } : null));
        console.log(`Local session profit updated to ${profit}`);
      } catch (err) {
        console.error("Failed to update session profit:", err);
      }
    },
    [currentSession?.id], // Only depend on session ID to prevent unnecessary re-renders
  );

  /**
   * Update Session Metrics (Local Only)
   *
   * Updates both profit and revenue values in local state without Firebase writes.
   * Called automatically when transactions or temporary transactions change.
   *
   * @param profit - New profit value (selling price - buying price)
   * @param revenue - New revenue value (total selling price)
   */
  const updateSessionMetrics = useCallback(
    async (profit: number, revenue: number) => {
      if (!currentSession?.id) return;

      try {
        // LOCAL ONLY - No Firebase writes during active session
        setCurrentSession((prev) => (prev ? { ...prev, profit, revenue } : null));
        console.log(`Local session metrics updated - Profit: ${profit}, Revenue: ${revenue}`);
      } catch (err) {
        console.error("Failed to update session metrics:", err);
      }
    },
    [currentSession?.id], // Only depend on session ID to prevent unnecessary re-renders
  );

  // ==========================================
  // AUTOMATIC METRIC CALCULATIONS
  // ==========================================

  /**
   * Automatic Profit Calculation Effect
   *
   * Monitors confirmed transactions and recalculates session profit automatically.
   * This effect runs whenever:
   * - Session changes
   * - Confirmed transactions change
   * - Inventory items change (for buying price lookup)
   *
   * Profit = (Selling Price - Buying Price) × Quantity for each item
   */
  useEffect(() => {
    if (!currentSession || !transactions?.length || !items?.length) return;

    // Filter transactions that belong to this session
    const sessionTransactions = transactions.filter((t) =>
      currentSession.transactions.includes(t.id || ""),
    );

    if (sessionTransactions.length === 0) return;

    // Calculate total profit from all session transactions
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

    // Update session profit with calculated value
    updateSessionProfit(totalProfit);

    // Note: updateSessionProfit is intentionally excluded from dependencies
    // to prevent circular re-renders since it depends on currentSession?.id
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSession?.id, currentSession?.transactions, transactions, items]);

  /**
   * Real-time Profit and Revenue Calculation Effect
   *
   * Calculates comprehensive metrics including both confirmed and temporary transactions.
   * This provides real-time feedback during live sessions by combining:
   * - Confirmed transactions (already processed)
   * - Temporary transactions (pending from voice commands)
   *
   * Revenue = Total selling price of all items
   * Profit = Total (selling price - buying price) of all items
   */
  useEffect(() => {
    if (!currentSession || !items?.length) return;

    // ========================================
    // CONFIRMED TRANSACTIONS CALCULATION
    // ========================================

    const sessionTransactions =
      transactions?.filter((t) => currentSession.transactions.includes(t.id || "")) || [];

    // Calculate profit from confirmed transactions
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

    // Calculate revenue from confirmed transactions
    const confirmedRevenue = sessionTransactions.reduce((total, t) => {
      return (
        total +
        t.items.reduce((itemTotal, item) => {
          const itemRevenue = item.sellingPrice * item.quantity;
          return itemTotal + itemRevenue;
        }, 0)
      );
    }, 0);

    // ========================================
    // TEMPORARY TRANSACTIONS CALCULATION
    // ========================================

    // Calculate profit from temporary (voice command) transactions
    const tempProfit = tempTransactions.reduce((total, tempTx) => {
      const item = items.find((i) => i.id === tempTx.productId);
      if (item) {
        const profit = (tempTx.price - item.buyingPrice) * tempTx.quantity;
        return total + profit;
      }
      return total;
    }, 0);

    // Calculate revenue from temporary transactions
    const tempRevenue = tempTransactions.reduce((total, tempTx) => {
      return total + tempTx.price * tempTx.quantity;
    }, 0);

    // ========================================
    // COMBINED METRICS CALCULATION
    // ========================================

    // Total metrics = confirmed transactions + temporary transactions
    const totalProfit = confirmedProfit + tempProfit;
    const totalRevenue = confirmedRevenue + tempRevenue;

    // Update session with real-time combined metrics
    updateSessionMetrics(totalProfit, totalRevenue);

    // Note: updateSessionMetrics is intentionally excluded from dependencies
    // to prevent circular re-renders since it depends on currentSession?.id
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSession?.id, currentSession?.transactions, transactions, tempTransactions, items]);

  // ==========================================
  // SESSION LIFECYCLE MANAGEMENT
  // ==========================================

  /**
   * Start Live Session
   *
   * Creates a new live session with local-first approach:
   * 1. Generates Firebase-compatible document ID
   * 2. Creates session object in local state
   * 3. Initializes with zero viewers and selected products
   * 4. Does NOT write to Firebase (deferred until session end)
   *
   * @param products - Array of product IDs to include in the session
   * @returns Promise<LiveSession> - The created session object
   */
  const startSession = useCallback(async (products: string[]) => {
    setIsLoading(true);
    setError(null);

    try {
      // Generate Firebase-compatible session ID but keep session local for now
      const db = getFirestore();
      const sessionRef = doc(collection(db, "live_sessions"));
      const sessionId = sessionRef.id; // Firebase generates a proper document ID

      const currentDate = new Date();

      // Create new session object with initial state
      const newSession: LiveSession = {
        id: sessionId,
        transactions: [], // Empty array - transactions will be added during session
        time_start: currentDate,
        time_end: null, // null indicates active session
        created_at: currentDate,
        viewers: [
          {
            count: 0, // Start with zero viewers
            timestamp: currentDate,
          },
        ],
        products: products, // Selected products for this session
        profit: 0, // Will be calculated automatically as transactions are added
        revenue: 0, // Will be calculated automatically as transactions are added
      };

      // Set session in local state - NO Firebase write at this point
      setCurrentSession(newSession);
      setIsLoading(false);

      console.log("Local session started with Firebase-compatible ID:", newSession);
      return newSession;
    } catch (err) {
      console.error("Failed to start live session:", err);
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      setIsLoading(false);
      throw error;
    }
  }, []); // No dependencies needed

  /**
   * End Live Session
   *
   * Completes the session and performs the ONLY Firebase write operation:
   * 1. Sets end timestamp in local state
   * 2. Ensures all pending transactions are included
   * 3. Saves complete session data to Firebase with converter
   * 4. Includes all viewer history, transactions, and calculated metrics
   *
   * This is where the deferred Firebase write happens - all session data
   * that was tracked locally gets persisted to the database.
   *
   * @param additionalTransactionIds - Optional array of transaction IDs to ensure are included
   */
  const endSession = useCallback(
    async (additionalTransactionIds?: string[]) => {
      if (!currentSession?.id) {
        console.warn("Cannot end session: No active session");
        return;
      }

      console.log("Starting endSession process. Current session:", currentSession);
      console.log("Additional transaction IDs to include:", additionalTransactionIds);

      setIsLoading(true);
      setError(null);

      try {
        const currentDate = new Date();

        // Ensure all transaction IDs are included (merge current + additional)
        const allTransactionIds = [
          ...(currentSession.transactions || []),
          ...(additionalTransactionIds || []),
        ];

        // Remove duplicates while preserving order
        const uniqueTransactionIds = Array.from(new Set(allTransactionIds));

        // Create final session object with end timestamp and all transactions
        const finalSession = {
          ...currentSession,
          time_end: currentDate,
          transactions: uniqueTransactionIds,
        };

        console.log("Final session data to be saved:", {
          id: finalSession.id,
          transactions: finalSession.transactions,
          transactionCount: finalSession.transactions?.length || 0,
          additionalTransactionsAdded: additionalTransactionIds?.length || 0,
          profit: finalSession.profit,
          revenue: finalSession.revenue,
          products: finalSession.products,
          viewers: finalSession.viewers?.length || 0,
          time_start: finalSession.time_start,
          time_end: finalSession.time_end,
        });

        // Update local state first to immediately reflect ended status
        setCurrentSession(finalSession);

        // NOW perform the single Firebase write with complete session data
        const db = getFirestore();
        const sessionRef = doc(db, "live_sessions", currentSession.id).withConverter(
          liveSessionConverter, // Use converter for proper data transformation
        );

        // Single Firebase write with all session data
        await setDoc(sessionRef, finalSession);

        setIsLoading(false);
        console.log("Session ended and saved to Firebase successfully:", {
          sessionId: finalSession.id,
          transactionsSaved: finalSession.transactions?.length || 0,
          uniqueTransactionIds: uniqueTransactionIds,
        });
      } catch (err) {
        console.error("Failed to end live session:", err);
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
        setIsLoading(false);
        throw error;
      }
    },
    [currentSession],
  ); // Depend on current session for access to session data

  /**
   * Cancel Session (Local Only)
   *
   * Cancels the current live session without saving any data to Firebase.
   * This simply clears the local session state, discarding all data.
   */
  const cancelSession = useCallback(() => {
    if (!currentSession?.id) {
      console.warn("Cannot cancel session: No active session");
      return;
    }

    console.log("Cancelling session without saving:", currentSession.id);

    // Simply clear the local session state without any Firebase operations
    setCurrentSession(null);
    setError(null);

    console.log("Session cancelled successfully without saving to Firebase");
  }, [currentSession]);

  // ==========================================
  // REAL-TIME SESSION UPDATES (LOCAL ONLY)
  // ==========================================

  /**
   * Update Viewer Count (Local Only)
   *
   * Adds a new viewer count entry to the session's viewer history.
   * This operates entirely in local state during active sessions.
   * The viewer history will be saved to Firebase when session ends.
   *
   * @param count - New viewer count to record
   */
  const updateViewers = useCallback(
    async (count: number) => {
      if (!currentSession?.id) return;

      try {
        const currentDate = new Date();

        // Create new viewer entry
        const newViewer: LiveSessionViewer = {
          count,
          timestamp: currentDate,
        };

        // Add new viewer entry to existing viewer history
        const updatedViewers = [...(currentSession.viewers || []), newViewer];

        // Update session in local state only - NO Firebase write
        setCurrentSession((prev) => (prev ? { ...prev, viewers: updatedViewers } : null));

        console.log("Updated viewers locally:", {
          count,
          totalViewerEntries: updatedViewers.length,
        });
      } catch (err) {
        console.error("Failed to update viewers:", err);
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
      }
    },
    [currentSession?.id, currentSession?.viewers], // Depend on session ID and current viewers
  );

  /**
   * Add Transaction to Session (Local Only)
   *
   * Links a transaction ID to the current session's transaction list.
   * This operates entirely in local state during active sessions.
   * The transaction list will be saved to Firebase when session ends.
   *
   * Note: The actual transaction record is saved separately by the
   * transaction service. This method only maintains the session's
   * reference list for analytics and session summary purposes.
   *
   * @param transactionId - ID of the transaction to link to this session
   */
  const addTransaction = useCallback(
    async (transactionId: string) => {
      if (!currentSession?.id) {
        console.warn("Cannot add transaction: No active session");
        return;
      }

      try {
        // Add transaction ID to session's transaction list (local state only)
        const updatedTransactions = [...(currentSession.transactions || []), transactionId];

        console.log("Adding transaction to session:", {
          sessionId: currentSession.id,
          transactionId,
          currentTransactions: currentSession.transactions || [],
          updatedTransactions,
        });

        // Update session in local state only - NO Firebase write
        setCurrentSession((prev) => {
          if (!prev) return null;
          const updated = { ...prev, transactions: updatedTransactions };
          console.log("Updated session state:", updated);
          return updated;
        });

        console.log("Added transaction locally:", {
          transactionId,
          totalSessionTransactions: updatedTransactions.length,
        });
      } catch (err) {
        console.error("Failed to add transaction:", err);
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
      }
    },
    [currentSession?.id, currentSession?.transactions], // Depend on session ID and current transactions
  );

  /**
   * Add Product to Session (Local Only)
   *
   * Adds a product ID to the session's product list without Firebase writes.
   * This allows products to be added dynamically during live sessions.
   *
   * @param productId - ID of the product to add to the session
   */
  const addProductToSession = useCallback(
    async (productId: string) => {
      if (!currentSession?.id) {
        console.warn("Cannot add product: No active session");
        return;
      }

      try {
        // Add product ID to session's product list (local state only)
        const currentProducts = currentSession.products || [];
        if (currentProducts.includes(productId)) {
          console.warn("Product already in session:", productId);
          return;
        }

        const updatedProducts = [...currentProducts, productId];

        console.log("Adding product to session:", {
          sessionId: currentSession.id,
          productId,
          currentProducts,
          updatedProducts,
        });

        // Update session in local state only - NO Firebase write
        setCurrentSession((prev) => {
          if (!prev) return null;
          const updated = { ...prev, products: updatedProducts };
          console.log("Updated session state with new product:", updated);
          return updated;
        });

        console.log("Added product locally:", {
          productId,
          totalSessionProducts: updatedProducts.length,
        });
      } catch (err) {
        console.error("Failed to add product:", err);
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
      }
    },
    [currentSession?.id, currentSession?.products], // Depend on session ID and current products
  );

  /**
   * Remove Product from Session (Local Only)
   *
   * Removes a product ID from the session's product list without Firebase writes.
   * This allows products to be removed dynamically during live sessions.
   *
   * @param productId - ID of the product to remove from the session
   */
  const removeProductFromSession = useCallback(
    async (productId: string) => {
      if (!currentSession?.id) {
        console.warn("Cannot remove product: No active session");
        return;
      }

      try {
        // Remove product ID from session's product list (local state only)
        const currentProducts = currentSession.products || [];
        const updatedProducts = currentProducts.filter((id) => id !== productId);

        console.log("Removing product from session:", {
          sessionId: currentSession.id,
          productId,
          currentProducts,
          updatedProducts,
        });

        // Update session in local state only - NO Firebase write
        setCurrentSession((prev) => {
          if (!prev) return null;
          const updated = { ...prev, products: updatedProducts };
          console.log("Updated session state with removed product:", updated);
          return updated;
        });

        console.log("Removed product locally:", {
          productId,
          totalSessionProducts: updatedProducts.length,
        });
      } catch (err) {
        console.error("Failed to remove product:", err);
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
      }
    },
    [currentSession?.id, currentSession?.products], // Depend on session ID and current products
  );

  // ==========================================
  // AUTOMATIC VIEWER INCREMENT EFFECT
  // ==========================================

  /**
   * Automatic Viewer Count Increment Effect
   *
   * Automatically increments viewer count every 10 seconds while session is active.
   * This simulates real viewer engagement during live sessions.
   *
   * Key behaviors:
   * - Only runs when session is active (has started but not ended)
   * - Increments from the previous highest count (never decreases)
   * - Adds 1-3 viewers randomly every 10 seconds
   * - Stops when session ends
   */
  useEffect(() => {
    // Check if session is active (exists and hasn't ended)
    const sessionActive = !!currentSession && currentSession.time_end === null;

    if (!sessionActive || !currentSession?.id) return;

    const incrementViewers = () => {
      if (!currentSession?.viewers?.length) {
        // First viewer entry if none exist
        updateViewers(1);
        return;
      }

      // Get the highest viewer count from the current session
      const sortedViewers = [...currentSession.viewers].sort((a, b) => {
        const dateA = a.timestamp instanceof Date ? a.timestamp.getTime() : 0;
        const dateB = b.timestamp instanceof Date ? b.timestamp.getTime() : 0;
        return dateB - dateA; // Latest first
      });

      const currentCount = sortedViewers[0]?.count || 0;

      // Increment by 1-3 viewers randomly (but always increment, never decrease)
      const increment = Math.floor(Math.random() * 3) + 1;
      const newCount = currentCount + increment;

      updateViewers(newCount);
      console.log(`Auto-incremented viewers: ${currentCount} → ${newCount}`);
    };

    // Initial increment after 5 seconds
    const initialTimer = setTimeout(incrementViewers, 5000);

    // Then increment every 10 seconds
    const interval = setInterval(incrementViewers, 10000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [currentSession, updateViewers]);

  // ==========================================
  // CONTEXT VALUE EXPORT
  // ==========================================

  /**
   * Context Value Object
   *
   * Provides all session state and methods to child components.
   * This is the public API that components will use to interact
   * with the live session system.
   */
  const value: LiveSessionContextValue = {
    /** Current session data (null if no active session) */
    currentSession,

    /** Whether a session is currently active (started but not ended) */
    isSessionActive: !!currentSession && currentSession.time_end === null,

    /** Products selected for the current session */
    sessionProducts: currentSession?.products || [],

    /** Session management functions */
    startSession,
    endSession,
    cancelSession,

    /** Real-time session updates (local-only) */
    updateViewers,
    addTransaction,
    addProductToSession,
    removeProductFromSession,

    /** State management */
    isLoading,
    error,
  };

  /**
   * Provider Component
   *
   * Wraps children with the LiveSessionContext provider, making all
   * session state and methods available to child components through
   * the useLiveSession hook.
   */
  return <LiveSessionContext.Provider value={value}>{children}</LiveSessionContext.Provider>;
}
