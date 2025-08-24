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
  LiveSessionOverview,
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
  const { startSession, endSession, isSessionActive, currentSession } = useLiveSession();
  const { transactions: tempTransactions, clearTransactions } = useTempTransactions();
  const { toast } = useToast();

  // ==========================================
  // LOCAL STATE
  // ==========================================

  /** Whether the live session has been started */
  const [sessionStart, setSessionStart] = useState(false);

  /** Array of product IDs selected for the current session */
  const [sessionProducts, setSessionProducts] = useState<string[]>([]);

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
    if (sessionProducts.length > 0) {
      try {
        await startSession(sessionProducts);
        setSessionStart(true);
        setIsLive(true);
        toast({
          title: "Live Session Started",
          description: `Session started with ${sessionProducts.length} products`,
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
   * Finalizes the session ending process
   * Processes all temporary transactions and updates inventory
   */
  const finalizeEndSession = async () => {
    try {
      // If there are pending transactions, process them all
      if (tempTransactions.length > 0) {
        // Import the inventory service to update inventory and add transactions
        const { getItemById, updateItem, addTransaction } = await import(
          "@/services/inventory-service"
        );
        const { addTransactionToSession } = await import("@/services/live-session-service");

        // Process each transaction
        for (const transaction of tempTransactions) {
          // Get the current inventory item to fetch the buying price
          const currentItem = await getItemById(transaction.productId);
          if (!currentItem) {
            console.error(`Item not found: ${transaction.productId}`);
            continue;
          }

          // Create transaction item with correct buying price from inventory
          const transactionItem = {
            id: transaction.productId,
            name: transaction.productName,
            quantity: transaction.quantity,
            sellingPrice: transaction.price,
            buyingPrice: currentItem.buyingPrice, // ✅ Use actual buying price from inventory
            totalPrice: transaction.price * transaction.quantity,
          };

          // Create transaction with current date to ensure it's never null
          const newTransaction = {
            id: nanoid(),
            operation: "subtract" as const,
            items: [transactionItem],
            subTotal: transaction.price * transaction.quantity,
            mode: "live" as const,
            createdAt: ensureValidDate(new Date()), // Using helper to ensure valid date
          };

          // Update inventory quantity
          const newQuantity = Math.max(0, currentItem.quantity - transaction.quantity);
          await updateItem(transaction.productId, { quantity: newQuantity });

          // Add to transaction history
          await addTransaction(newTransaction);

          // Link transaction to live session - check that session and ID exist
          if (currentSession && currentSession.id) {
            await addTransactionToSession(currentSession.id, newTransaction.id);
          }
        }
      }

      // End the session
      await endSession();
      setSessionStart(false);
      // setIsLive(false);
      clearTransactions();
      setShowEndSessionDialog(false);

      toast({
        title: "Live Session Ended",
        description: `Session completed with ${tempTransactions.length} transactions processed`,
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
      setSessionStart(false);
      setIsLive(false);
      clearTransactions();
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
  const handleAddProduct = (productId: string) => {
    const product = items?.find((item) => item.id === productId);
    if (!sessionProducts.includes(productId)) {
      setSessionProducts([...sessionProducts, productId]);
      toast({
        title: "Product Added",
        description: `${product?.name || "Product"} added to session`,
        duration: 2000,
      });
    } else {
      toast({
        title: "Product Already Added",
        description: `${product?.name || "Product"} is already in the session`,
        variant: "destructive",
        duration: 2000,
      });
    }
    setShowItemSelector(false);
  };

  /**
   * Removes a product from the current session
   * @param {string} productId - The ID of the product to remove
   */
  const handleRemoveProduct = (productId: string) => {
    const product = items?.find((item) => item.id === productId);
    setSessionProducts(sessionProducts.filter((id) => id !== productId));
    toast({
      title: "Product Removed",
      description: `${product?.name || "Product"} removed from session`,
      duration: 2000,
    });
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
            {sessionStart && isSessionActive ? (
              <div className="flex w-full flex-col gap-6">
                <LiveVoiceRecorder disabled={!sessionStart || !isLive} />
              </div>
            ) : (
              <LiveVoiceRecorder disabled={!sessionStart || !isLive} />
            )}
          </div>

          {/* Broadcast Control Section */}
          <div className="w-full max-w-lg">
            <BroadcastControlCard
              isBroadcasting={sessionStart}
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
          {/* Session Overview - Only visible during active session */}
          {isSessionActive && (
            <div className="w-full">
              <LiveSessionOverview />
            </div>
          )}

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
        pendingTransactions={tempTransactions.length}
      />
    </div>
  );
}

export default Live;
