/**
 * Live Selling Page Component
 *
 * This is the main component for managing live selling sessions.
 * It provides a comprehensive interface for:
 * - Starting and ending live selling sessions
 * - Managing session products
 * - Recording voice commands and transactions
 * - Tracking viewers and session statistics
 * - Handling temporary transactions
 *
 * The component uses a two-column layout:
 * - Left: Voice recorder and broadcast controls
 * - Right: Session overview and tabbed interface for products/transactions
 */

import { nanoid } from "nanoid";
import { useState } from "react";

// Component imports
import {
  BroadcastControlCard,
  EndSessionConfirmationDialog,
  LiveSessionTabs,
} from "@/components/live";

// Context and hook imports
import { useItems } from "@/contexts/items-context";
import { useLiveMode } from "@/contexts/live-mode-context";
import { useTheme } from "@/contexts/theme-context";
import { useToast } from "@/hooks/use-toast";
import { useLiveSession } from "@/hooks/useLiveSession";
import { useTempTransactions } from "@/stores/useTempTransactions";

// Utility imports
import LiveVoiceRecorder from "@/components/home/LiveVoiceRecorder";
import { ensureValidDate } from "@/lib/date-utils";
import type { TransactionItem } from "@/types/global";

/**
 * Live Component
 *
 * Main component that orchestrates the live selling session functionality.
 * Manages state for session products, UI visibility, and handles all
 * session lifecycle operations (start, end, product management).
 */
function Live() {
  // ==========================================
  // HOOKS AND CONTEXT
  // ==========================================

  const { theme } = useTheme();
  const { items } = useItems();
  const { isLive, setIsLive } = useLiveMode();
  const {
    startSession,
    endSession,
    cancelSession,
    isSessionActive,
    addTransaction: addTransactionToSession,
    addProductToSession,
    removeProductFromSession,
    sessionProducts: contextSessionProducts,
  } = useLiveSession();
  const { tempTransactions, clearTempTransactions } = useTempTransactions();
  const { toast } = useToast();

  // ==========================================
  // LOCAL STATE
  // ==========================================

  /** Array of product IDs selected for the current session (when not active) */
  const [localSessionProducts, setLocalSessionProducts] = useState<string[]>([]);

  // Use context products if session is active, otherwise use local state
  const sessionProducts = isSessionActive ? contextSessionProducts : localSessionProducts;

  /** Whether the item selector dropdown is visible */
  const [showItemSelector, setShowItemSelector] = useState(false);

  /** Whether the end session confirmation dialog is visible */
  const [showEndSessionDialog, setShowEndSessionDialog] = useState(false);

  /** Currently active tab in the interface (transactions/products) */
  const [activeTab, setActiveTab] = useState("transactions");

  // ==========================================
  // SESSION MANAGEMENT FUNCTIONS
  // ==========================================

  /**
   * Handles starting a new live session
   * Validates that products are selected and starts the session
   */
  const handleStartSession = async () => {
    const productsToStart =
      localSessionProducts.length > 0 ? localSessionProducts : sessionProducts;

    if (productsToStart.length > 0) {
      try {
        await startSession(productsToStart);
        setIsLive(true);
        toast({
          title: "Live Session Started",
          description: `Session started with ${productsToStart.length} products`,
          duration: 3000,
        });
      } catch (error) {
        console.error("Failed to start session:", error);
        toast({
          title: "Failed to Start Session",
          description: "Unable to start live session. Please try again.",
          variant: "destructive",
          duration: 4000,
        });
      }
    } else {
      toast({
        title: "No Products Selected",
        description: "Please add at least one product to start a live session",
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  /**
   * Handles ending the live session
   * Shows confirmation dialog if there are pending transactions
   */
  const handleEndSession = async () => {
    // Check if there are any pending transactions
    if (tempTransactions.length > 0) {
      // Show confirmation dialog
      setShowEndSessionDialog(true);
    } else {
      // No pending transactions, end session immediately
      await finalizeEndSession();
    }
  };

  /**
   * Cancels the live session without processing any transactions
   * Discards all temporary transactions and ends the session immediately
   */
  const handleCancelSession = async () => {
    try {
      // Clear all temporary transactions without processing them
      clearTempTransactions();

      // Cancel the session without saving any data to Firebase
      cancelSession();

      // Update UI state
      setIsLive(false);
      setShowEndSessionDialog(false);

      toast({
        title: "Live Session Cancelled",
        description: "Session was cancelled and all transactions were discarded",
        duration: 4000,
      });
    } catch (error) {
      console.error("Error cancelling session:", error);
      toast({
        title: "Session Cancel Error",
        description: "There was an issue cancelling the session",
        variant: "destructive",
        duration: 4000,
      });
      // Continue with UI state cleanup even if there's an error
      setIsLive(false);
      clearTempTransactions();
      setShowEndSessionDialog(false);
    }
  };

  /**
   * Finalizes the session ending process
   * Processes all temporary transactions locally and defers Firebase write until session end
   */
  const finalizeEndSession = async () => {
    console.log("finalizeEndSession called with", tempTransactions.length, "transactions");

    try {
      // If there are pending transactions, process them locally first
      if (tempTransactions.length > 0) {
        // Import the inventory service to update inventory and add transactions
        const { getItemById, updateItem, addTransaction } = await import(
          "@/services/inventory-service"
        );

        // Process each transaction - save locally but defer Firebase session save
        const processedTransactionIds: string[] = [];

        for (const transaction of tempTransactions) {
          // Get the current inventory item to fetch the buying price
          const currentItem = await getItemById(transaction.productId);
          if (!currentItem) {
            console.error(`Item not found: ${transaction.productId}`);
            continue;
          }

          // Create transaction item with correct buying price from inventory
          const transactionItem: TransactionItem = {
            id: transaction.productId,
            name: transaction.productName,
            quantity: transaction.quantity,
            sellingPrice: transaction.price,
            buyingPrice: currentItem.buyingPrice, // ✅ Use actual buying price from inventory
            totalPrice: transaction.price * transaction.quantity,
            // Include additional product details from both transaction and inventory
            brand: transaction.brand || currentItem.brand,
            category: transaction.category || currentItem.category,
            variant: transaction.variant || currentItem.variant,
          };

          // Create transaction with current date to ensure it's never null
          const transactionId = nanoid();
          const newTransaction = {
            operation: "subtract" as const,
            items: [transactionItem],
            subTotal: transaction.price * transaction.quantity,
            mode: "live" as const,
            createdAt: ensureValidDate(new Date()), // Using helper to ensure valid date
          };

          // Update inventory quantity while preserving all other product details
          const newQuantity = Math.max(0, currentItem.quantity - transaction.quantity);
          await updateItem(transaction.productId, {
            quantity: newQuantity,
            // Preserve all existing product details
            name: currentItem.name,
            brand: currentItem.brand,
            category: currentItem.category,
            variant: currentItem.variant,
            size: currentItem.size,
            buyingPrice: currentItem.buyingPrice,
            sellingPrice: currentItem.sellingPrice,
          });

          // Add to transaction history (this saves to Firebase for transaction itself)
          await addTransaction(newTransaction, transactionId);

          // Add to local session state (will be saved to Firebase when session ends)
          processedTransactionIds.push(transactionId);
        }

        // Add all transaction IDs to the local session sequentially and wait for each update
        for (const transactionId of processedTransactionIds) {
          console.log("Adding transaction to session:", transactionId);
          await addTransactionToSession(transactionId);
          // Add a small delay between each transaction addition to ensure state updates
          await new Promise((resolve) => setTimeout(resolve, 50));
        }

        // End the session with all transaction IDs to ensure they're included
        await endSession(processedTransactionIds);
      } else {
        // End the session without additional transactions
        await endSession();
      }
      clearTempTransactions();
      setShowEndSessionDialog(false);

      toast({
        title: "Live Session Ended",
        description: `Session completed with ${tempTransactions.length} transactions processed and saved to Firebase`,
        duration: 4000,
      });
    } catch (error) {
      console.error("Error finalizing session:", error);
      toast({
        title: "Session End Error",
        description: "There was an issue ending the session, but transactions were processed",
        variant: "destructive",
        duration: 4000,
      });
      // Continue with UI state cleanup even if database update fails
      setIsLive(false);
      clearTempTransactions();
      setShowEndSessionDialog(false);
    }
  };

  // ==========================================
  // PRODUCT MANAGEMENT FUNCTIONS
  // ==========================================

  /**
   * Adds a product to the current session
   * @param {string} productId - The ID of the product to add
   */
  const handleAddProduct = async (productId: string) => {
    if (!sessionProducts.includes(productId)) {
      if (isSessionActive) {
        // Session is active, update via context (will persist to Firebase when session ends)
        await addProductToSession(productId);
      } else {
        // Session not active, update local state
        setLocalSessionProducts([...localSessionProducts, productId]);
      }
    }
    setShowItemSelector(false);
  };

  /**
   * Removes a product from the current session
   * @param {string} productId - The ID of the product to remove
   */
  const handleRemoveProduct = async (productId: string) => {
    if (isSessionActive) {
      // Session is active, update via context (will persist to Firebase when session ends)
      await removeProductFromSession(productId);
    } else {
      // Session not active, update local state
      setLocalSessionProducts(localSessionProducts.filter((id) => id !== productId));
    }
  };

  // ==========================================
  // RENDER COMPONENT
  // ==========================================

  return (
    <div className="w-full max-w-7xl">
      {/* Main Layout - Two Column Grid */}
      <div className="grid items-start gap-4 md:gap-8 lg:grid-cols-2">
        {/* ==========================================
            LEFT COLUMN - Voice Recorder & Controls
            ========================================== */}
        <div className="flex flex-col items-center space-y-4 md:space-y-6">
          {/* Voice Recorder Section */}
          <div className="flex min-h-[300px] w-full max-w-lg items-center justify-center md:min-h-[400px]">
            {isSessionActive ? (
              <div className="flex w-full flex-col gap-6">
                <LiveVoiceRecorder disabled={!isSessionActive || !isLive} />
              </div>
            ) : (
              <LiveVoiceRecorder disabled={!isSessionActive || !isLive} />
            )}
          </div>

          {/* Broadcast Control Section */}
          <div className="w-full max-w-lg">
            <BroadcastControlCard
              isBroadcasting={isSessionActive}
              onStartBroadcast={handleStartSession}
              onStopBroadcast={handleEndSession}
              disabled={sessionProducts.length === 0}
            />
          </div>
        </div>

        {/* ==========================================
            RIGHT COLUMN - Session Overview & Tabs
            ========================================== */}
        <div className="flex h-full flex-col space-y-4">
          {/* Tabbed Interface for Session Management */}
          <LiveSessionTabs
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            sessionProducts={sessionProducts}
            items={items || []}
            theme={theme}
            showItemSelector={showItemSelector}
            setShowItemSelector={setShowItemSelector}
            handleAddProduct={handleAddProduct}
            handleRemoveProduct={handleRemoveProduct}
            tempTransactionsCount={tempTransactions.length}
          />
        </div>
      </div>

      {/* ==========================================
          MODALS AND DIALOGS
          ========================================== */}

      {/* End Session Confirmation Dialog */}
      <EndSessionConfirmationDialog
        isOpen={showEndSessionDialog}
        onClose={() => setShowEndSessionDialog(false)}
        onConfirm={finalizeEndSession}
        onCancel={handleCancelSession}
        pendingTransactions={tempTransactions.length}
      />
    </div>
  );
}

export default Live;
