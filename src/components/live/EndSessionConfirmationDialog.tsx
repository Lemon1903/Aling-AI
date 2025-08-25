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
import { Printer } from "lucide-react";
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

  /**
   * Generate and print a receipt for the live session
   */
  const handlePrintReceipt = () => {
    const currentDate = new Date();
    const dateString = currentDate.toLocaleDateString();
    const timeString = currentDate.toLocaleTimeString();

    // Create receipt content
    const receiptContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Live Session Receipt</title>
          <style>
            body {
              font-family: 'Courier New', monospace;
              margin: 0;
              padding: 20px;
              font-size: 12px;
              line-height: 1.4;
            }
            .receipt {
              max-width: 300px;
              margin: 0 auto;
            }
            .header {
              text-align: center;
              border-bottom: 2px solid #000;
              padding-bottom: 10px;
              margin-bottom: 15px;
            }
            .title {
              font-size: 16px;
              font-weight: bold;
              margin-bottom: 5px;
            }
            .date-time {
              font-size: 10px;
              margin-bottom: 5px;
            }
            .section {
              margin-bottom: 15px;
            }
            .section-title {
              font-weight: bold;
              border-bottom: 1px solid #000;
              padding-bottom: 2px;
              margin-bottom: 8px;
            }
            .item-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 3px;
              padding: 2px 0;
            }
            .item-name {
              flex: 1;
              margin-right: 10px;
            }
            .item-qty {
              margin-right: 10px;
              text-align: center;
              min-width: 30px;
            }
            .item-price {
              text-align: right;
              min-width: 60px;
            }
            .total-row {
              border-top: 1px solid #000;
              padding-top: 5px;
              margin-top: 10px;
              font-weight: bold;
            }
            .customer-section {
              border-top: 1px dashed #000;
              padding-top: 10px;
              margin-top: 15px;
            }
            .footer {
              text-align: center;
              border-top: 2px solid #000;
              padding-top: 10px;
              margin-top: 20px;
              font-size: 10px;
            }
            @media print {
              body { margin: 0; padding: 10px; }
            }
          </style>
        </head>
        <body>
          <div class="receipt">
            <!-- Header -->
            <div class="header">
              <div class="title">ALING AI STORE</div>
              <div class="date-time">Live Session Receipt</div>
              <div class="date-time">${dateString} ${timeString}</div>
            </div>

            <!-- Items Section -->
            <div class="section">
              <div class="section-title">ITEMS SOLD</div>
              ${tempTransactions
                .map((tx) => {
                  const revenue = tx.price * tx.quantity;
                  return `
                    <div class="item-row">
                      <div class="item-name">${tx.productName}</div>
                      <div class="item-qty">${tx.quantity}x</div>
                      <div class="item-price">₱${revenue.toFixed(2)}</div>
                    </div>
                    ${
                      tx.customerName && tx.customerName !== "Anonymous Customer"
                        ? `<div style="font-size: 10px; color: #666; margin-left: 10px; margin-bottom: 5px;">Customer: ${tx.customerName}</div>`
                        : ""
                    }
                  `;
                })
                .join("")}
            </div>

            <!-- Totals Section -->
            <div class="section">
              <div class="item-row">
                <div class="item-name">Total Items:</div>
                <div class="item-price">${totalItems}</div>
              </div>
              <div class="item-row">
                <div class="item-name">Total Transactions:</div>
                <div class="item-price">${pendingTransactions}</div>
              </div>
              <div class="item-row total-row">
                <div class="item-name">TOTAL AMOUNT:</div>
                <div class="item-price">₱${totalRevenue.toFixed(2)}</div>
              </div>
              <div class="item-row">
                <div class="item-name">Estimated Profit:</div>
                <div class="item-price">₱${totalProfit.toFixed(2)}</div>
              </div>
            </div>

            <!-- Customer Summary -->
            ${
              tempTransactions.some(
                (tx) => tx.customerName && tx.customerName !== "Anonymous Customer",
              )
                ? `
                  <div class="customer-section">
                    <div class="section-title">CUSTOMERS</div>
                    ${Array.from(
                      new Set(
                        tempTransactions
                          .map((tx) => tx.customerName)
                          .filter((name) => name && name !== "Anonymous Customer"),
                      ),
                    )
                      .map((customerName) => {
                        const customerTransactions = tempTransactions.filter(
                          (tx) => tx.customerName === customerName,
                        );
                        const customerTotal = customerTransactions.reduce(
                          (sum, tx) => sum + tx.price * tx.quantity,
                          0,
                        );
                        return `
                          <div class="item-row">
                            <div class="item-name">${customerName}</div>
                            <div class="item-price">₱${customerTotal.toFixed(2)}</div>
                          </div>
                        `;
                      })
                      .join("")}
                  </div>
                `
                : ""
            }

            <!-- Footer -->
            <div class="footer">
              <div>Thank you for your business!</div>
              <div>Generated by Aling AI System</div>
            </div>
          </div>
        </body>
      </html>
    `;

    // Create a new window for printing
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(receiptContent);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    }
  };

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
            <div className="flex items-center justify-between">
              <h3
                className={cn(
                  "text-base font-semibold",
                  theme === "dark" ? "text-white" : "text-gray-900",
                )}
              >
                Live Session Summary
              </h3>
              {/* Print Receipt Button */}
              <Button
                onClick={handlePrintReceipt}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <Printer className="h-4 w-4" />
                Print Receipt
              </Button>
            </div>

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
                    "custom-scrollbar max-h-40 overflow-y-auto rounded-md border",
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
