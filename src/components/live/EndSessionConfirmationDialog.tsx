import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useItems } from "@/contexts/items-context";
import { useTheme } from "@/contexts/theme-context";
import { cn } from "@/lib/utils";
import { useTempTransactions } from "@/stores/useTempTransactions";
import { useMemo, useState } from "react";

/**
 * Props interface for EndSessionConfirmationDialog component
 */
interface EndSessionConfirmationDialogProps {
  /** Whether the dialog is open/visible */
  isOpen: boolean;
  /** Function to close the dialog without confirming */
  onClose: () => void;
  /** Function to confirm and end the session */
  onConfirm: () => Promise<void>;
  /** Function to cancel the session and discard all transactions */
  onCancel: () => Promise<void>;
  /** Number of pending transactions to be processed */
  pendingTransactions: number;
}

/**
 * EndSessionConfirmationDialog Component
 *
 * Displays a confirmation dialog when user attempts to end a live session.
 * Features:
 * - Shows session summary with transaction count and totals
 * - Lists all pending transactions for review
 * - Calculates total sales amount and item count
 * - Provides cancel and confirm options
 * - Responsive design with theme support
 */
export function EndSessionConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  onCancel,
  pendingTransactions,
}: EndSessionConfirmationDialogProps) {
  const { theme } = useTheme();
  const { tempTransactions } = useTempTransactions();
  const { items } = useItems();
  const [isConfirming, setIsConfirming] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  // Handle async confirm action
  const handleConfirm = () => {
    console.log("EndSession confirm button clicked, isConfirming:", isConfirming);

    if (isConfirming || isCancelling) return; // Prevent double clicks

    setIsConfirming(true);
    onConfirm()
      .then(() => {
        console.log("Session ended successfully");
      })
      .catch((error) => {
        console.error("Error confirming session end:", error);
      })
      .finally(() => {
        setIsConfirming(false);
      });
  };

  // Handle async cancel action
  const handleCancel = () => {
    console.log("EndSession cancel button clicked, isCancelling:", isCancelling);

    if (isConfirming || isCancelling) return; // Prevent double clicks

    setIsCancelling(true);
    onCancel()
      .then(() => {
        console.log("Session cancelled successfully");
      })
      .catch((error) => {
        console.error("Error cancelling session:", error);
      })
      .finally(() => {
        setIsCancelling(false);
      });
  };

  /**
   * Calculate total revenue and profit from all temporary transactions
   * Revenue = sellingPrice * quantity
   * Profit = (sellingPrice - buyingPrice) * quantity
   */
  const { totalRevenue, totalProfit, totalItems } = useMemo(() => {
    return tempTransactions.reduce(
      (totals, tx) => {
        // Find the inventory item to get buying price
        const inventoryItem = items?.find((item) => item.id === tx.productId);
        const buyingPrice = inventoryItem?.buyingPrice || 0;
        const sellingPrice = tx.price;
        const quantity = tx.quantity;

        // Calculate revenue and profit for this transaction
        const transactionRevenue = sellingPrice * quantity;
        const transactionProfit = (sellingPrice - buyingPrice) * quantity;

        return {
          totalRevenue: totals.totalRevenue + transactionRevenue,
          totalProfit: totals.totalProfit + transactionProfit,
          totalItems: totals.totalItems + quantity,
        };
      },
      { totalRevenue: 0, totalProfit: 0, totalItems: 0 },
    );
  }, [tempTransactions, items]);

  return (
    <AlertDialog
      open={isOpen}
      onOpenChange={(open) => !(isConfirming || isCancelling) && !open && onClose()}
    >
      <AlertDialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        {/* Dialog Header */}
        <AlertDialogHeader>
          <AlertDialogTitle>End Live Session?</AlertDialogTitle>
          <AlertDialogDescription className="text-sm">
            You have {pendingTransactions} pending transaction{pendingTransactions !== 1 ? "s" : ""}
            . Choose how to proceed: Apply changes to save transactions, or discard all transactions
            and cancel the session.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {/* Session Summary - Only shown if there are pending transactions */}
        {pendingTransactions > 0 && (
          <div
            className={cn(
              "my-4 space-y-3 rounded-lg border p-4",
              theme === "dark" ? "border-slate-700 bg-slate-800/50" : "border-gray-200 bg-gray-50",
            )}
          >
            {/* Summary Header */}
            <h3
              className={cn(
                "text-base font-semibold",
                theme === "dark" ? "text-white" : "text-gray-900",
              )}
            >
              Live Session Summary
            </h3>

            {/* Summary Statistics */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              {/* Total Transactions Count */}
              <div className="flex justify-between">
                <span className={theme === "dark" ? "text-slate-300" : "text-gray-600"}>
                  Transactions:
                </span>
                <span className="font-medium">{pendingTransactions}</span>
              </div>

              {/* Total Items Sold */}
              <div className="flex justify-between">
                <span className={theme === "dark" ? "text-slate-300" : "text-gray-600"}>
                  Items Sold:
                </span>
                <span className="font-medium">{totalItems}</span>
              </div>

              {/* Total Revenue */}
              <div className="flex justify-between">
                <span className={theme === "dark" ? "text-slate-300" : "text-gray-600"}>
                  Revenue:
                </span>
                <span
                  className={cn(
                    "font-semibold",
                    theme === "dark" ? "text-blue-400" : "text-blue-600",
                  )}
                >
                  ₱{totalRevenue.toFixed(2)}
                </span>
              </div>

              {/* Total Profit */}
              <div className="flex justify-between">
                <span className={theme === "dark" ? "text-slate-300" : "text-gray-600"}>
                  Profit:
                </span>
                <span
                  className={cn(
                    "font-semibold",
                    theme === "dark" ? "text-green-400" : "text-green-600",
                  )}
                >
                  ₱{totalProfit.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Transaction List - Detailed breakdown */}
            {tempTransactions.length > 0 && (
              <div className="space-y-2">
                <h4
                  className={cn(
                    "text-sm font-medium",
                    theme === "dark" ? "text-slate-400" : "text-gray-500",
                  )}
                >
                  Transaction Details:
                </h4>
                {/* Scrollable transaction list */}
                <div
                  className={cn(
                    "max-h-40 overflow-y-auto rounded-md border",
                    theme === "dark" ? "border-slate-700" : "border-gray-200",
                  )}
                >
                  {tempTransactions.map((tx, index) => {
                    // Calculate revenue and profit for this transaction
                    const inventoryItem = items?.find((item) => item.id === tx.productId);
                    const buyingPrice = inventoryItem?.buyingPrice || 0;
                    const revenue = tx.price * tx.quantity;
                    const profit = (tx.price - buyingPrice) * tx.quantity;

                    // Debug logging to check calculations
                    console.log(`Transaction ${tx.id}:`, {
                      productName: tx.productName,
                      sellingPrice: tx.price,
                      buyingPrice,
                      quantity: tx.quantity,
                      revenue,
                      profit,
                    });

                    return (
                      /* Individual Transaction Row */
                      <div
                        key={tx.id}
                        className={cn(
                          "p-3 text-sm",
                          theme === "dark"
                            ? "border-slate-700 text-slate-300"
                            : "border-gray-200 text-gray-700",
                          // Add border to all except last item
                          index !== tempTransactions.length - 1 ? "border-b" : "",
                        )}
                      >
                        {/* Transaction Item Description */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="truncate font-medium">
                              {tx.quantity}x {tx.productName}
                            </div>
                            <div
                              className={cn(
                                "mt-1 text-xs",
                                theme === "dark" ? "text-slate-400" : "text-gray-500",
                              )}
                            >
                              Customer: {tx.customerName || "Anonymous"}
                            </div>
                          </div>
                          <div className="min-w-0 flex-shrink-0 text-right">
                            <div className="font-medium">₱{revenue.toFixed(2)}</div>
                            <div
                              className={cn(
                                "text-xs",
                                theme === "dark" ? "text-green-400" : "text-green-600",
                              )}
                            >
                              +₱{profit.toFixed(2)}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Dialog Actions */}
        <AlertDialogFooter className="flex-col gap-2 pt-4 sm:flex-row">
          <AlertDialogCancel
            onClick={onClose}
            disabled={isConfirming || isCancelling}
            className="w-full sm:w-auto"
          >
            Back
          </AlertDialogCancel>
          <Button
            onClick={handleCancel}
            disabled={isConfirming || isCancelling}
            variant="destructive"
            className="w-full bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 sm:w-auto"
          >
            {isCancelling ? "Cancelling..." : "Discard & Cancel"}
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={isConfirming || isCancelling}
            className="w-full bg-green-600 text-white hover:bg-green-700 disabled:opacity-50 sm:w-auto"
          >
            {isConfirming ? "Processing..." : "End Session & Apply"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
