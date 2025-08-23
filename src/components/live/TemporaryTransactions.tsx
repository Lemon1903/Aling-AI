import { ShoppingBag, Check, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTheme } from "@/contexts/theme-context";
import { useLiveSession } from "@/contexts/live-session-context";
import { useTransactions } from "@/contexts/transaction-context";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format";
import { nanoid } from "nanoid";
import { useTempTransactions, type TempTransaction } from "@/stores/useTempTransactions";
import { addTransaction, updateItem, getItemById } from "@/services/inventory-service";
import { addTransactionToSession } from "@/services/live-session-service";

export function TemporaryTransactions() {
  const { theme } = useTheme();
  const {
    currentSession,
    isSessionActive,
    addTransaction: addTransactionToLiveSession,
  } = useLiveSession();
  const { transactions } = useTransactions();

  // Use the zustand store for temp transactions
  const {
    transactions: tempTransactions,
    addTransaction: addTempTransaction,
    removeTransaction: removeTempTransaction,
    clearTransactions,
  } = useTempTransactions();

  // Function to confirm a transaction
  const confirmTransaction = async (transaction: TempTransaction) => {
    try {
      // Create transaction item from temporary transaction
      const transactionItem = {
        id: transaction.productId,
        name: transaction.productName,
        quantity: transaction.quantity,
        sellingPrice: transaction.price,
        buyingPrice: 0, // Default to 0 since we don't have this info from voice
        totalPrice: transaction.price * transaction.quantity,
      };

      // Create new transaction
      const newTransaction = {
        id: nanoid(),
        operation: "subtract" as const, // Using "subtract" for selling inventory items
        items: [transactionItem],
        subTotal: transaction.price * transaction.quantity,
        mode: "live" as const,
        createdAt: new Date(),
      };

      // Update inventory (reduce quantity)
      const currentItem = await getItemById(transaction.productId);
      if (currentItem) {
        const newQuantity = Math.max(0, currentItem.quantity - transaction.quantity);
        await updateItem(transaction.productId, { quantity: newQuantity });
      }

      // Add transaction to database
      await addTransaction(newTransaction);

      // Add transaction ID to live session
      if (currentSession?.id && newTransaction.id) {
        await addTransactionToSession(currentSession.id, newTransaction.id);
      }

      // Remove the temporary transaction
      removeTempTransaction(transaction.id);
    } catch (error) {
      console.error("Error confirming transaction:", error);
    }
  };

  // Calculate total for a transaction
  const calculateTotal = (transaction: TempTransaction) => {
    return transaction.price * transaction.quantity;
  };

  return (
    <Card
      className={cn(
        "w-full border",
        theme === "dark" ? "border-slate-600 bg-slate-800/50" : "border-gray-200",
      )}
    >
      <CardHeader className="px-4 py-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <ShoppingBag
            className={cn("h-5 w-5", theme === "dark" ? "text-green-400" : "text-green-600")}
          />
          Voice Transactions
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 py-3">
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
              className={cn("mt-1 text-xs", theme === "dark" ? "text-slate-400" : "text-gray-400")}
            >
              Use the voice recorder to add transactions
            </p>
          </div>
        ) : (
          <ScrollArea className="h-[250px] pr-2">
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
                  </div>

                  <div className="mt-2 flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeTempTransaction(transaction.id)}
                      className="h-8 w-8 p-0"
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>

                    <Button
                      onClick={() => confirmTransaction(transaction)}
                      size="sm"
                      className="h-8 bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600"
                    >
                      <Check className="mr-1 h-4 w-4" />
                      Confirm
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
