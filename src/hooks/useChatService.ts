import { useCallback, useEffect, useRef, useState } from "react";

import { MIN_QUANTITY } from "@/lib/constants";
import {
  getLowStockItems,
  getNumberOfCustomers,
  getOutOfStockItems,
  getProfit,
  getRestockTransactions,
  getSales,
  getSalesTransactions,
  getSubtotal,
  getTotalStocks,
  getTransactionsToday,
} from "@/lib/utils";
import { getSessionId, sendChatMessage } from "@/services/chat-service-api";
import type { Item, Transaction } from "@/types/global";

interface ContextData {
  items?: Item[];
  transactions?: Transaction[];
}

interface ChatServiceConfig {
  sessionKey: string;
  systemPrompt: string;
  contextData?: ContextData;
  onSessionStart?: (sessionId: string) => void;
  onSessionEnd?: (sessionId: string) => void;
}

interface ChatService {
  sessionId: string;
  isActive: boolean;
  messageCount: number;
  startedAt: Date;
}

// Helper functions to build context data prompt
const buildInventoryContext = (items: Item[]): string => {
  let contextPrompt = "\n📦 COMPLETE INVENTORY:\n";

  const inventorySummary = items
    .map((item) => {
      let status = "";
      if (item.quantity < MIN_QUANTITY) {
        status = " (LOW STOCK)";
      } else if (item.quantity === 0) {
        status = " (OUT OF STOCK)";
      }
      return `- ${item.name}: ${item.quantity} units @ ₱${item.price}${status}`;
    })
    .join("\n");
  contextPrompt += inventorySummary;

  // Use utility functions for inventory insights
  const lowStockItems = getLowStockItems(items);
  const outOfStockItems = getOutOfStockItems(items);
  const totalItems = items.length;
  const totalStocks = getTotalStocks(items);
  const totalValue = getSubtotal(items);

  contextPrompt += `\n\n📊 INVENTORY SUMMARY:`;
  contextPrompt += `\n- Total Items: ${totalItems}`;
  contextPrompt += `\n- Total Stock Units: ${totalStocks}`;
  contextPrompt += `\n- Total Inventory Value: ₱${totalValue.toFixed(2)}`;

  if (lowStockItems && lowStockItems.length > 0) {
    contextPrompt += `\n- ⚠️ LOW STOCK: ${lowStockItems.length} items (${lowStockItems.map((i) => i.name).join(", ")})`;
  }

  if (outOfStockItems && outOfStockItems.length > 0) {
    contextPrompt += `\n- 🚫 OUT OF STOCK: ${outOfStockItems.length} items (${outOfStockItems.map((i) => i.name).join(", ")})`;
  }

  return contextPrompt;
};

const buildTransactionContext = (transactions: Transaction[]): string => {
  let contextPrompt = "\n\n💰 COMPLETE TRANSACTION HISTORY:\n";

  const transactionsSummary = transactions
    .map((transaction) => {
      const date = transaction.createdAt.toLocaleDateString();
      const time = transaction.createdAt.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
      const type = transaction.operation === "add" ? "RESTOCK" : "SALE";
      const totalValue = getSubtotal(transaction.items);
      const itemsList = transaction.items
        .map((item) => `${item.name}(${item.quantity})`)
        .join(", ");
      return `- ${date} ${time}: ${type} - ${itemsList} = ₱${totalValue.toFixed(2)}`;
    })
    .join("\n");
  contextPrompt += transactionsSummary;

  // Use utility functions for comprehensive transaction insights
  const totalTransactions = transactions.length;
  const salesTransactions = getSalesTransactions(transactions);
  const restockTransactions = getRestockTransactions(transactions);
  const totalRevenue = getProfit(transactions);
  const totalItemsSold = getSales(transactions);
  const totalCustomers = getNumberOfCustomers(transactions);

  // Today's data using utility functions
  const todaysTransactions = getTransactionsToday(transactions);
  const todaysSales = getSalesTransactions(todaysTransactions);
  const todaysRevenue = getProfit(todaysTransactions);

  contextPrompt += `\n\n📊 TRANSACTION ANALYTICS:`;
  contextPrompt += `\n- Total Transactions: ${totalTransactions}`;
  contextPrompt += `\n- Sales Transactions: ${salesTransactions?.length ?? 0}`;
  contextPrompt += `\n- Restock Transactions: ${restockTransactions?.length ?? 0}`;
  contextPrompt += `\n- Total Revenue (All Time): ₱${totalRevenue?.toFixed(2) ?? "0.00"}`;
  contextPrompt += `\n- Total Items Sold: ${totalItemsSold ?? 0}`;
  contextPrompt += `\n- Total Customers Served: ${totalCustomers ?? 0}`;

  if (todaysSales && todaysSales.length > 0) {
    contextPrompt += `\n- Today's Sales: ${todaysSales.length} transactions, ₱${todaysRevenue?.toFixed(2) ?? "0.00"}`;
  }

  return contextPrompt;
};

const buildContextPrompt = (contextData?: ContextData): string => {
  if (!contextData) return "";

  let contextPrompt = "\n\n=== CURRENT STORE DATA ===\n";

  // Add inventory context if available
  if (contextData.items && contextData.items.length > 0) {
    contextPrompt += buildInventoryContext(contextData.items);
  }

  // Add transaction context if available
  if (contextData.transactions && contextData.transactions.length > 0) {
    contextPrompt += buildTransactionContext(contextData.transactions);
  }

  contextPrompt += "\n\n=== END STORE DATA ===\n";
  contextPrompt +=
    "\nUse this current data to provide accurate, helpful responses about inventory levels, sales performance, and business insights.\n";

  return contextPrompt;
};

export function useChatService() {
  const [currentSession, setCurrentSession] = useState<ChatService | null>(null);
  const [isStartingSession, setIsStartingSession] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const configRef = useRef<ChatServiceConfig | null>(null);

  /**
   * Initialize a new voice conversation session with system prompt
   */
  const startSession = useCallback(
    async (config: ChatServiceConfig): Promise<string> => {
      try {
        setIsStartingSession(true);
        setError(null);

        // If there's already an active session, return it
        if (currentSession?.isActive) {
          return currentSession.sessionId;
        }

        // Get or create session ID
        const sessionId = await getSessionId(config.sessionKey);

        // Build the complete prompt with context data
        const contextPrompt = buildContextPrompt(config.contextData);
        const fullPrompt = config.systemPrompt + contextPrompt;

        // Send system prompt to initialize the conversation context
        await sendChatMessage(sessionId, fullPrompt);

        // Store session info
        const newSession: ChatService = {
          sessionId,
          isActive: true,
          messageCount: 1, // System prompt counts as first message
          startedAt: new Date(),
        };

        setCurrentSession(newSession);
        configRef.current = config;

        // Call session start callback if provided
        config.onSessionStart?.(sessionId);

        return sessionId;
      } catch (error) {
        console.error("Failed to start voice session:", error);
        const errorMessage = `Voice session initialization failed: ${error instanceof Error ? error.message : "Unknown error"}`;
        setError(errorMessage);
        throw new Error(errorMessage);
      } finally {
        setIsStartingSession(false);
      }
    },
    [currentSession],
  );

  /**
   * Send a message within the current session
   */
  const sendMessage = useCallback(
    async (message: string): Promise<string> => {
      if (!currentSession || !currentSession.isActive) {
        throw new Error("No active voice session. Please start a session first.");
      }

      try {
        setIsLoading(true);
        const response = await sendChatMessage(currentSession.sessionId, message);
        setCurrentSession((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            messageCount: prev.messageCount + 2, // User message + AI response
          };
        });
        return response;
      } catch (error) {
        console.error("Failed to send message in voice session:", error);
        setError("Failed to send voice message");
        throw new Error(
          `Failed to send voice message: ${error instanceof Error ? error.message : "Unknown error"}`,
        );
      } finally {
        setIsLoading(false);
      }
    },
    [currentSession],
  );

  /**
   * End the current session
   */
  const endSession = useCallback(() => {
    if (currentSession && configRef.current) {
      configRef.current.onSessionEnd?.(currentSession.sessionId);
      setCurrentSession((prev) => (prev ? { ...prev, isActive: false } : null));
      configRef.current = null;
    }
  }, [currentSession]);

  /**
   * Check if there's an active session
   */
  const hasActiveSession = currentSession?.isActive ?? false;

  /**
   * Get session duration in milliseconds
   */
  const getSessionDuration = useCallback((): number => {
    if (!currentSession) return 0;
    return Date.now() - currentSession.startedAt.getTime();
  }, [currentSession]);

  /**
   * Reset session manager (useful for cleanup)
   */
  const reset = useCallback(() => {
    if (currentSession) {
      endSession();
    }
    setCurrentSession(null);
    configRef.current = null;
  }, [currentSession, endSession]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (configRef.current && currentSession?.isActive) {
        configRef.current.onSessionEnd?.(currentSession.sessionId);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run on unmount

  return {
    currentSession,
    error,
    isStartingSession,
    isLoading,
    startSession,
    sendMessage,
    endSession,
    hasActiveSession,
    getSessionDuration,
    reset,
  };
}

// Export types for use in components
export type { ChatService, ChatServiceConfig, ContextData };

