import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTheme } from "@/contexts/theme-context";
import { useLiveSession } from "@/hooks/useLiveSession";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useTempTransactions, type TempTransaction } from "@/stores/useTempTransactions";
import { ShoppingBag, Trash2 } from "lucide-react";
import { useEffect } from "react";

export function TemporaryTransactions() {
  const { theme } = useTheme();
  const { isSessionActive } = useLiveSession();

  // Use the zustand store for temp transactions
  const { tempTransactions, removeTempTransaction, clearTempTransactions } = useTempTransactions();

  // Clear temp transactions when session becomes inactive
  useEffect(() => {
    if (!isSessionActive && tempTransactions.length > 0) {
      console.log("Session is not active, clearing temporary transactions");
      clearTempTransactions();
    }
  }, [isSessionActive, tempTransactions.length, clearTempTransactions]);

  // Calculate total for a transaction
  const calculateTotal = (transaction: TempTransaction) => {
    return transaction.price * transaction.quantity;
  };

  return (
    <div className="flex h-full flex-col">
      <Card
        className={cn(
          "w-full flex-1 border",
          theme === "dark" ? "border-slate-600 bg-slate-800/50" : "border-gray-200",
        )}
      >
        {/* Card Header with title */}
        <CardHeader className="px-3 py-2 sm:px-4 sm:py-3 md:pb-3">
          <CardTitle
            className={cn(
              "flex items-center gap-2 text-sm sm:text-base",
              theme === "dark" ? "text-white" : "text-gray-900",
            )}
          >
            <div className="flex items-center gap-2">
              <ShoppingBag
                className={cn("h-5 w-5", theme === "dark" ? "text-green-400" : "text-green-600")}
              />
              Temporary Transactions
            </div>
          </CardTitle>
          {/* Transaction count display */}
          <p className={cn("text-sm", theme === "dark" ? "text-slate-400" : "text-gray-600")}>
            {tempTransactions.length === 0
              ? "No pending voice transactions"
              : `${tempTransactions.length} pending transactions`}
          </p>
        </CardHeader>

        {/* Card Content - Transaction list or empty state */}
        <CardContent className="flex-1 p-2 sm:p-4">
          {!isSessionActive ? (
            <div className="flex flex-col items-center justify-center p-6 text-center">
              <p className={cn("text-sm", theme === "dark" ? "text-slate-300" : "text-gray-500")}>
                Start a live session to record voice transactions
              </p>
            </div>
          ) : tempTransactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-6 text-center">
              <p className={cn("text-sm", theme === "dark" ? "text-slate-300" : "text-gray-500")}>
                No pending voice transactions
              </p>
              <p
                className={cn(
                  "mt-1 text-xs",
                  theme === "dark" ? "text-slate-400" : "text-gray-400",
                )}
              >
                Use the voice recorder to add transactions
              </p>
            </div>
          ) : (
            <ScrollArea className="h-[500px] pr-2">
              <div className="space-y-3">
                {tempTransactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className={cn(
                      "rounded-lg border p-3 transition-all",
                      theme === "dark"
                        ? "border-slate-600 bg-slate-700/30"
                        : "border-gray-200 bg-white/80",
                    )}
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <div className="font-medium">
                        {transaction.customerName || "Anonymous Customer"}
                      </div>
                      <div
                        className={cn(
                          "text-sm font-semibold",
                          theme === "dark" ? "text-green-400" : "text-green-600",
                        )}
                      >
                        {formatCurrency(calculateTotal(transaction))}
                      </div>
                    </div>

                    <div className="mb-3 space-y-1.5">
                      <div className="flex justify-between text-sm">
                        <div className={theme === "dark" ? "text-slate-300" : "text-gray-700"}>
                          {transaction.quantity}x {transaction.productName}
                        </div>
                        <div className={theme === "dark" ? "text-slate-400" : "text-gray-500"}>
                          {formatCurrency(transaction.price * transaction.quantity)}
                        </div>
                      </div>
                      {/* Display additional product details if available */}
                      {(transaction.brand || transaction.category || transaction.variant) && (
                        <div className="text-xs text-gray-400">
                          {[transaction.brand, transaction.category, transaction.variant]
                            .filter(Boolean)
                            .join(" • ")}
                        </div>
                      )}
                    </div>

                    <div className="mt-2 flex justify-end">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeTempTransaction(transaction.id)}
                        className="h-8 w-8 p-0"
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
