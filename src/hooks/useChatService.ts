import { useCallback, useRef, useState } from "react";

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
import type {
  ChatSession,
  ChatSessionMessageRole,
  ChatSessionType,
  Item,
  Transaction,
} from "@/types/global";

interface ContextData {
  items?: Item[];
  transactions?: Transaction[];
}

interface ChatServiceConfig {
  systemPrompt: string;
  contextData?: ContextData;
  onSessionStart?: (session: ChatSession) => void;
  onSessionPause?: (session: ChatSession) => void;
  onSessionEnd?: (session: ChatSession) => void;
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

      // Build comprehensive item information with all properties
      const itemDetails = [];

      // Core properties
      itemDetails.push(`Name: ${item.name}`);
      itemDetails.push(`Quantity: ${item.quantity} units`);
      itemDetails.push(`Buying Price: ₱${item.buyingPrice.toFixed(2)}`);
      itemDetails.push(`Selling Price: ₱${item.sellingPrice.toFixed(2)}`);

      // Optional properties
      if (item.id) itemDetails.push(`ID: ${item.id}`);
      if (item.brand) itemDetails.push(`Brand: ${item.brand}`);
      if (item.category) itemDetails.push(`Category: ${item.category}`);
      if (item.variant) itemDetails.push(`Variant: ${item.variant}`);
      if (item.size) itemDetails.push(`Size: ${item.size}`);

      // Timestamp properties
      itemDetails.push(`Created: ${item.createdAt.toLocaleDateString()}`);
      itemDetails.push(`Last Updated: ${item.lastUpdated.toLocaleDateString()}`);

      return `- ${itemDetails.join(" | ")}${status}`;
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

      // Build comprehensive transaction information with all properties
      const transactionDetails = [];

      // Core properties
      if (transaction.id) transactionDetails.push(`ID: ${transaction.id}`);
      transactionDetails.push(`Type: ${type}`);
      transactionDetails.push(`Mode: ${transaction.mode}`);
      transactionDetails.push(`Date: ${date} ${time}`);
      transactionDetails.push(`SubTotal: ₱${transaction.subTotal.toFixed(2)}`);

      // Items breakdown with all TransactionItem properties
      const itemsList = transaction.items
        .map((item) => {
          const itemInfo = [];
          itemInfo.push(`${item.name}(qty:${item.quantity})`);
          itemInfo.push(`₱${item.sellingPrice.toFixed(2)}`);
          itemInfo.push(`total:₱${item.totalPrice.toFixed(2)}`);
          if (item.brand) itemInfo.push(`brand:${item.brand}`);
          if (item.category) itemInfo.push(`category:${item.category}`);
          if (item.variant) itemInfo.push(`variant:${item.variant}`);
          if (item.size) itemInfo.push(`size:${item.size}`);
          return itemInfo.join("|");
        })
        .join(", ");

      transactionDetails.push(`Items: [${itemsList}]`);

      return `- ${transactionDetails.join(" | ")}`;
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
  const [isLoading, setIsLoading] = useState(false);
  const [hasActiveSession, setHasActiveSession] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const configRef = useRef<ChatServiceConfig | null>(null);
  const currentSession = useRef<ChatSession | null>(null);

  /**
   * Initialize a new voice conversation session with system prompt
   */
  const startSession = useCallback(
    async (config: ChatServiceConfig): Promise<string> => {
      try {
        setError(null);

        // If there's already an active session, return it
        if (currentSession.current?.isActive) {
          return currentSession.current.id;
        }

        // Get or create session ID
        const sessionId = await getSessionId();

        // Build the complete prompt with context data
        const contextPrompt = buildContextPrompt(config.contextData);
        const fullPrompt = config.systemPrompt + contextPrompt;

        // Send system prompt to initialize the conversation context
        await sendChatMessage(sessionId, fullPrompt);

        // Store session info
        const newSession: ChatSession = {
          id: sessionId,
          type: "query",
          isActive: true,
          messages: [],
          startedAt: new Date(),
          endedAt: null,
        };

        currentSession.current = newSession;
        configRef.current = config;

        // Call session start callback if provided
        config.onSessionStart?.(newSession);
        setHasActiveSession(true);

        return sessionId;
      } catch (error) {
        console.error("Failed to start voice session:", error);
        const errorMessage = `Chat Error: Voice session initialization failed: ${error instanceof Error ? error.message : "Unknown error"}`;
        setError(errorMessage);
        throw new Error(errorMessage);
      }
    },
    [currentSession],
  );

  /**
   * Send a message within the current session
   */
  const sendMessage = useCallback(
    async (message: string): Promise<string> => {
      if (!currentSession.current || !currentSession.current.isActive) {
        throw new Error("No active voice session. Please start a session first.");
      }

      try {
        setIsLoading(true);
        saveChatMessage(message, "user");
        const response = await sendChatMessage(currentSession.current.id, message);
        saveChatMessage(response, "assistant");
        return response;
      } catch (error) {
        const errorMessage =
          "Chat Error: " + (error instanceof Error ? error.message : "Unknown error");
        console.error("Failed to send message in voice session:", error);
        setError(errorMessage);
        throw new Error(`Failed to send voice message: ${errorMessage}`);
      } finally {
        setIsLoading(false);
      }
    },
    [currentSession],
  );

  /**
   * End the current session
   */
  const endSession = (type: ChatSessionType = "query") => {
    if (configRef.current && currentSession.current) {
      const updatedSession = {
        ...currentSession.current,
        type,
        isActive: false,
        endedAt: new Date(),
      };
      configRef.current.onSessionEnd?.(updatedSession);
      configRef.current = null;
      currentSession.current = null;
      setHasActiveSession(false);
    }
  };

  /**
   * Pause the current session
   */
  const pauseSession = useCallback(() => {
    if (configRef.current && currentSession.current) {
      const updatedSession = { ...currentSession.current, isActive: false };
      configRef.current.onSessionPause?.(updatedSession);
      currentSession.current = updatedSession;
      setHasActiveSession(false);
    }
  }, [currentSession]);

  /**
   * Get session duration in milliseconds
   */
  const getSessionDuration = useCallback((): number => {
    if (!currentSession.current) return 0;
    return Date.now() - currentSession.current.startedAt.getTime();
  }, [currentSession]);

  /**
   * Reset session manager (useful for cleanup)
   */
  const resetSession = useCallback(() => {
    configRef.current = null;
    currentSession.current = null;
    setHasActiveSession(false);
  }, [currentSession, endSession]);

  function saveChatMessage(content: string, role: ChatSessionMessageRole) {
    if (currentSession.current) {
      currentSession.current.messages.push({
        role,
        content,
        timestamp: new Date(),
      });
    }
  }

  return {
    currentSession: currentSession.current,
    error,
    isLoading,
    hasActiveSession,
    messagesLength: currentSession.current?.messages.length ?? 0,
    sendMessage,
    startSession,
    pauseSession,
    endSession,
    getSessionDuration,
    resetSession,
  };
}

// Export types for use in components
export type { ChatServiceConfig, ContextData };

