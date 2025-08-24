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
import { useTheme } from "@/contexts/theme-context";
import { useTempTransactions } from "@/stores/useTempTransactions";
import { useItems } from "@/contexts/items-context";
import { cn } from "@/lib/utils";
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
  pendingTransactions,
}: EndSessionConfirmationDialogProps) {
  const { theme } = useTheme();
  const { transactions: tempTransactions } = useTempTransactions();
  const { items } = useItems();
  const [isConfirming, setIsConfirming] = useState(false);

  // Handle async confirm action
  const handleConfirm = () => {
    console.log("EndSession confirm button clicked, isConfirming:", isConfirming);
    
    if (isConfirming) return; // Prevent double clicks
    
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
    <AlertDialog open={isOpen} onOpenChange={(open) => !isConfirming && !open && onClose()}>
      <AlertDialogContent className="max-w-lg">
        {/* Dialog Header */}
        <AlertDialogHeader>
          <AlertDialogTitle>End Live Session?</AlertDialogTitle>
          <AlertDialogDescription>
            You have {pendingTransactions} pending transaction{pendingTransactions !== 1 ? "s" : ""}{" "}
            that will be processed. Would you like to apply these changes to your inventory?
          </AlertDialogDescription>
        </AlertDialogHeader>

        {/* Session Summary - Only shown if there are pending transactions */}
        {pendingTransactions > 0 && (
          <div
            className={cn(
              "my-3 rounded-md border p-4",
              theme === "dark" ? "border-slate-700 bg-slate-800/50" : "border-gray-200 bg-gray-50",
            )}
          >
            {/* Summary Header */}
            <h3
              className={cn(
                "mb-2 font-semibold",
                theme === "dark" ? "text-white" : "text-gray-900",
              )}
            >
              Live Session Summary
            </h3>

            {/* Summary Statistics */}
            <div className="space-y-2 text-sm">
              {/* Total Transactions Count */}
              <div className="flex justify-between">
                <span className={theme === "dark" ? "text-slate-300" : "text-gray-600"}>
                  Total Transactions:
                </span>
                <span className="font-medium">{pendingTransactions}</span>
              </div>

              {/* Total Items Sold */}
              <div className="flex justify-between">
                <span className={theme === "dark" ? "text-slate-300" : "text-gray-600"}>
                  Total Items Sold:
                </span>
                <span className="font-medium">{totalItems}</span>
              </div>

              {/* Total Revenue */}
              <div className="flex justify-between">
                <span className={theme === "dark" ? "text-slate-300" : "text-gray-600"}>
                  Total Revenue:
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
                  Total Profit:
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
              <div className="mt-3">
                <h4
                  className={cn(
                    "mb-1 text-xs font-medium",
                    theme === "dark" ? "text-slate-400" : "text-gray-500",
                  )}
                >
                  Transactions:
                </h4>
                {/* Scrollable transaction list */}
                <div
                  className={cn(
                    "max-h-36 overflow-y-auto rounded border text-xs",
                    theme === "dark" ? "border-slate-700" : "border-gray-200",
                  )}
                >
                  {tempTransactions.map((tx, index) => {
                    // Calculate revenue and profit for this transaction
                    const inventoryItem = items?.find((item) => item.id === tx.productId);
                    const buyingPrice = inventoryItem?.buyingPrice || 0;
                    const revenue = tx.price * tx.quantity;
                    const profit = (tx.price - buyingPrice) * tx.quantity;

                    return (
                      /* Individual Transaction Row */
                      <div
                        key={tx.id}
                        className={cn(
                          "border-b p-2 text-xs",
                          theme === "dark"
                            ? "border-slate-700 text-slate-300"
                            : "border-gray-200 text-gray-700",
                          // Remove border from last item
                          index === tempTransactions.length - 1 ? "border-b-0" : "",
                        )}
                      >
                        {/* Transaction Item Description */}
                        <div className="flex items-center justify-between">
                          <div className="font-medium">
                            {tx.quantity}x {tx.productName}
                          </div>
                          <div className="text-right">
                            <div className="font-medium">₱{revenue.toFixed(2)}</div>
                            <div
                              className={cn(
                                "text-xs",
                                theme === "dark" ? "text-green-400" : "text-green-600",
                              )}
                            >
                              Profit: ₱{profit.toFixed(2)}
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
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose} disabled={isConfirming}>
            Cancel
          </AlertDialogCancel>
          <Button
            onClick={handleConfirm}
            disabled={isConfirming}
            className="bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
          >
            {isConfirming ? "Processing..." : "End Session & Apply Changes"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
