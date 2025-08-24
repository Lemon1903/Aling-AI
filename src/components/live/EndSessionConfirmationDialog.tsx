import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useTheme } from "@/contexts/theme-context";
import { useTempTransactions } from "@/stores/useTempTransactions";
import { cn } from "@/lib/utils";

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

  /**
   * Calculate total sales amount from all temporary transactions
   * @returns {number} Total sales amount in currency
   */
  const totalSalesAmount = tempTransactions.reduce((total, tx) => {
    return total + tx.price * tx.quantity;
  }, 0);

  /**
   * Calculate total number of items across all transactions
   * @returns {number} Total item count
   */
  const totalItems = tempTransactions.reduce((total, tx) => {
    return total + tx.quantity;
  }, 0);

  return (
    <AlertDialog open={isOpen}>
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

              {/* Total Sales Amount */}
              <div className="flex justify-between">
                <span className={theme === "dark" ? "text-slate-300" : "text-gray-600"}>
                  Total Sales Amount:
                </span>
                <span
                  className={cn(
                    "font-semibold",
                    theme === "dark" ? "text-green-400" : "text-green-600",
                  )}
                >
                  ₱{totalSalesAmount.toFixed(2)}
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
                  {tempTransactions.map((tx, index) => (
                    /* Individual Transaction Row */
                    <div
                      key={tx.id}
                      className={cn(
                        "flex items-center justify-between border-b p-2",
                        theme === "dark"
                          ? "border-slate-700 text-slate-300"
                          : "border-gray-200 text-gray-700",
                        // Remove border from last item
                        index === tempTransactions.length - 1 ? "border-b-0" : "",
                      )}
                    >
                      {/* Transaction Item Description */}
                      <div>
                        {tx.quantity}x {tx.productName}
                      </div>
                      {/* Transaction Amount */}
                      <div>₱{(tx.price * tx.quantity).toFixed(2)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Dialog Actions */}
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-green-600 text-white hover:bg-green-700"
          >
            End Session & Apply Changes
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
