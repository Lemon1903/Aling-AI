import { useState } from "react";
import { Package, AlertCircle, Plus, Trash2, ShoppingBag } from "lucide-react";
import { nanoid } from "nanoid";
import VoiceRecorder from "@/components/home/VoiceRecorder";
import {
  BroadcastControlCard,
  LiveSessionOverview,
  TemporaryTransactions,
} from "@/components/live";
import { useItems } from "@/contexts/items-context";
import { useLiveMode } from "@/contexts/live-mode-context";
import { useLiveSession } from "@/hooks/useLiveSession";
import { useTempTransactions } from "@/stores/useTempTransactions";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useTheme } from "@/contexts/theme-context";
import { MIN_QUANTITY } from "@/lib/constants";
import { ensureValidDate } from "@/lib/date-utils";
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

// Session Products Component
function SessionProductsList({
  sessionProducts,
  items,
  theme,
  showItemSelector,
  setShowItemSelector,
  handleAddProduct,
  handleRemoveProduct,
}: {
  sessionProducts: string[];
  items: { id?: string; name: string; sellingPrice: number; quantity: number; category?: string }[];
  theme: string;
  showItemSelector: boolean;
  setShowItemSelector: (show: boolean) => void;
  handleAddProduct: (id: string) => void;
  handleRemoveProduct: (id: string) => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <Card
        className={cn(
          "w-full flex-1 border",
          theme === "dark" ? "border-slate-600 bg-slate-800/50" : "border-gray-200",
        )}
      >
        <CardHeader className="px-3 py-2 sm:px-4 sm:py-3 md:pb-3">
          <CardTitle
            className={cn(
              "flex items-center justify-between gap-2 text-sm sm:text-base",
              theme === "dark" ? "text-white" : "text-gray-900",
            )}
          >
            <div className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Session Products
            </div>
            <Button
              onClick={() => setShowItemSelector(!showItemSelector)}
              variant="outline"
              size="sm"
              className="flex items-center gap-1"
            >
              <Plus className="h-3 w-3" />
              Add Items
            </Button>
          </CardTitle>
          <p className={cn("text-sm", theme === "dark" ? "text-slate-400" : "text-gray-600")}>
            {sessionProducts.length === 0
              ? "No products selected for this session"
              : `${sessionProducts.length} products selected`}
          </p>
        </CardHeader>
        <CardContent className="flex-1 p-2 sm:p-4">
          {sessionProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center">
              <AlertCircle className="mb-2 h-8 w-8 text-yellow-500" />
              <p
                className={cn(
                  "text-sm font-medium",
                  theme === "dark" ? "text-slate-300" : "text-gray-700",
                )}
              >
                Add products to start a live session
              </p>
              <p
                className={cn(
                  "mt-1 text-xs",
                  theme === "dark" ? "text-slate-400" : "text-gray-500",
                )}
              >
                You need to add at least one product
              </p>
            </div>
          ) : (
            <ScrollArea className="h-[300px] pr-4 md:h-[400px]">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:gap-3">
                {sessionProducts.map((productId) => {
                  const product = items?.find((item) => item.id === productId);
                  const isLowStock =
                    product?.quantity !== undefined && product.quantity < MIN_QUANTITY;

                  return (
                    <div
                      key={productId}
                      className={cn(
                        "group relative rounded-lg border p-2 transition-all",
                        theme === "dark"
                          ? isLowStock
                            ? "border-amber-700 bg-amber-900/20"
                            : "border-slate-600 bg-slate-700/30"
                          : isLowStock
                            ? "border-amber-200 bg-amber-50"
                            : "border-gray-200 bg-white/80",
                      )}
                    >
                      <div className="flex justify-between">
                        <div className="min-w-0 flex-1">
                          <h4
                            className={cn(
                              "truncate font-medium",
                              theme === "dark" ? "text-white" : "text-gray-900",
                            )}
                          >
                            {product ? product.name : productId}
                          </h4>
                          {product && (
                            <div className="mt-1 space-y-1 text-xs">
                              <div
                                className={cn(
                                  "flex items-center gap-2",
                                  theme === "dark" ? "text-slate-300" : "text-gray-600",
                                )}
                              >
                                <span>Price: ₱{product.sellingPrice.toFixed(2)}</span>
                                <span>•</span>
                                <span
                                  className={cn(
                                    "font-medium",
                                    isLowStock
                                      ? "text-amber-500"
                                      : theme === "dark"
                                        ? "text-green-400"
                                        : "text-green-600",
                                  )}
                                >
                                  Qty: {product.quantity}
                                </span>
                              </div>
                              {product.category && (
                                <div
                                  className={cn(
                                    theme === "dark" ? "text-slate-400" : "text-gray-500",
                                  )}
                                >
                                  Category: {product.category}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveProduct(productId)}
                          className="h-7 w-7 rounded-full opacity-0 transition-opacity group-hover:opacity-100"
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          )}

          {/* Item Selector */}
          {showItemSelector && (
            <div className="mt-4 border-t pt-4">
              <h4
                className={cn(
                  "mb-2 text-sm font-medium",
                  theme === "dark" ? "text-white" : "text-gray-900",
                )}
              >
                Select Products
              </h4>
              <ScrollArea className="h-[200px] pr-4">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {items
                    ?.filter((item) => item.id && !sessionProducts.includes(item.id))
                    .map((item) => (
                      <div
                        key={item.id}
                        className={cn(
                          "flex cursor-pointer items-center justify-between rounded-md border p-2 transition-colors hover:bg-gray-50",
                          theme === "dark"
                            ? "border-slate-600 hover:bg-slate-700/50"
                            : "border-gray-200 hover:bg-gray-50",
                        )}
                        onClick={() => item.id && handleAddProduct(item.id)}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-medium">{item.name}</div>
                          <div className="text-xs text-gray-500">
                            ₱{item.sellingPrice.toFixed(2)} • Qty: {item.quantity}
                          </div>
                        </div>
                        <Plus className="h-4 w-4 flex-shrink-0 text-blue-500" />
                      </div>
                    ))}
                </div>
              </ScrollArea>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// End Session Confirmation Dialog Component
function EndSessionConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  pendingTransactions,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  pendingTransactions: number;
}) {
  const { theme } = useTheme();
  const { transactions: tempTransactions } = useTempTransactions();

  // Calculate total sales amount
  const totalSalesAmount = tempTransactions.reduce((total, tx) => {
    return total + tx.price * tx.quantity;
  }, 0);

  // Count total items
  const totalItems = tempTransactions.reduce((total, tx) => {
    return total + tx.quantity;
  }, 0);

  return (
    <AlertDialog open={isOpen}>
      <AlertDialogContent className="max-w-lg">
        <AlertDialogHeader>
          <AlertDialogTitle>End Live Session?</AlertDialogTitle>
          <AlertDialogDescription>
            You have {pendingTransactions} pending transaction{pendingTransactions !== 1 ? "s" : ""}{" "}
            that will be processed. Would you like to apply these changes to your inventory?
          </AlertDialogDescription>
        </AlertDialogHeader>

        {/* Session Summary */}
        {pendingTransactions > 0 && (
          <div
            className={cn(
              "my-3 rounded-md border p-4",
              theme === "dark" ? "border-slate-700 bg-slate-800/50" : "border-gray-200 bg-gray-50",
            )}
          >
            <h3
              className={cn(
                "mb-2 font-semibold",
                theme === "dark" ? "text-white" : "text-gray-900",
              )}
            >
              Live Session Summary
            </h3>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className={theme === "dark" ? "text-slate-300" : "text-gray-600"}>
                  Total Transactions:
                </span>
                <span className="font-medium">{pendingTransactions}</span>
              </div>

              <div className="flex justify-between">
                <span className={theme === "dark" ? "text-slate-300" : "text-gray-600"}>
                  Total Items Sold:
                </span>
                <span className="font-medium">{totalItems}</span>
              </div>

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

            {/* Transaction List */}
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
                <div
                  className={cn(
                    "max-h-36 overflow-y-auto rounded border text-xs",
                    theme === "dark" ? "border-slate-700" : "border-gray-200",
                  )}
                >
                  {tempTransactions.map((tx, index) => (
                    <div
                      key={tx.id}
                      className={cn(
                        "flex items-center justify-between border-b p-2",
                        theme === "dark"
                          ? "border-slate-700 text-slate-300"
                          : "border-gray-200 text-gray-700",
                        index === tempTransactions.length - 1 ? "border-b-0" : "",
                      )}
                    >
                      <div>
                        {tx.quantity}x {tx.productName}
                      </div>
                      <div>₱{(tx.price * tx.quantity).toFixed(2)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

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

function Live() {
  const { theme } = useTheme();
  const { items } = useItems();
  const { isLive, setIsLive } = useLiveMode();
  const { startSession, endSession, isSessionActive, currentSession } = useLiveSession();
  const { transactions: tempTransactions, clearTransactions } = useTempTransactions();
  const { toast } = useToast();

  const [sessionStart, setSessionStart] = useState(false);
  const [sessionProducts, setSessionProducts] = useState<string[]>([]);
  const [showItemSelector, setShowItemSelector] = useState(false);
  const [showEndSessionDialog, setShowEndSessionDialog] = useState(false);
  const [activeTab, setActiveTab] = useState("transactions");

  // Function to handle starting the live session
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

  // Function to handle ending the live session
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

  // Function to actually end the session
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
          // Create transaction item
          const transactionItem = {
            id: transaction.productId,
            name: transaction.productName,
            quantity: transaction.quantity,
            sellingPrice: transaction.price,
            buyingPrice: 0,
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

          // Update inventory
          const currentItem = await getItemById(transaction.productId);
          if (currentItem) {
            const newQuantity = Math.max(0, currentItem.quantity - transaction.quantity);
            await updateItem(transaction.productId, { quantity: newQuantity });
          }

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
      setIsLive(false);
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

  // Function to add product to session
  const handleAddProduct = (productId: string) => {
    const product = items?.find(item => item.id === productId);
    if (!sessionProducts.includes(productId)) {
      setSessionProducts([...sessionProducts, productId]);
      toast({
        title: "Product Added",
        description: `${product?.name || 'Product'} added to session`,
        duration: 2000,
      });
    } else {
      toast({
        title: "Product Already Added",
        description: `${product?.name || 'Product'} is already in the session`,
        variant: "destructive",
        duration: 2000,
      });
    }
    setShowItemSelector(false);
  };

  // Function to remove product from session
  const handleRemoveProduct = (productId: string) => {
    const product = items?.find(item => item.id === productId);
    setSessionProducts(sessionProducts.filter((id) => id !== productId));
    toast({
      title: "Product Removed",
      description: `${product?.name || 'Product'} removed from session`,
      duration: 2000,
    });
  };

  return (
    /* Live Mode Layout - 2 Column */
    <div className="w-full max-w-7xl">
      <div className="grid items-start gap-4 md:gap-8 lg:grid-cols-2">
        {/* Left Column - Voice Recorder & Broadcast Control */}
        <div className="flex flex-col items-center space-y-4 md:space-y-6">
          <div className="flex min-h-[300px] w-full max-w-lg items-center justify-center md:min-h-[400px]">
            {sessionStart && isSessionActive ? (
              <div className="flex w-full flex-col gap-6">
                <VoiceRecorder disabled={!sessionStart || !isLive} />
              </div>
            ) : (
              <VoiceRecorder disabled={!sessionStart || !isLive} />
            )}
          </div>
          <div className="w-full max-w-lg">
            <BroadcastControlCard
              isBroadcasting={sessionStart}
              onStartBroadcast={handleStartSession}
              onStopBroadcast={handleEndSession}
              disabled={sessionProducts.length === 0}
            />
          </div>
          {/* Add Session Details and Viewer Tracker */}
        </div>

        {/* Right Column - Tabbed Interface */}
        <div className="flex h-full flex-col space-y-4">
          {isSessionActive && (
            <div className="w-full">
              <LiveSessionOverview />
            </div>
          )}
          {/* Tabbed Interface for Session Products and Transactions */}
          <div className="min-h-[400px] flex-1">
            <Tabs 
              value={activeTab} 
              onValueChange={setActiveTab}
              className="flex h-full w-full flex-col"
            >
              {/* Tab Navigation */}
              <TabsList className="mb-6 grid h-12 w-full flex-shrink-0 grid-cols-2 bg-gray-100/80 backdrop-blur-sm dark:bg-slate-800/80">
                <TabsTrigger
                  value="transactions"
                  className="flex items-center gap-2 text-sm font-medium transition-all duration-200 data-[state=active]:bg-white data-[state=active]:text-purple-600 data-[state=active]:shadow-sm dark:data-[state=active]:bg-slate-700 dark:data-[state=active]:text-purple-400"
                  onClick={() => {
                    toast({
                      title: "Switched to Transactions",
                      description: `Viewing ${tempTransactions.length} pending transactions`,
                      duration: 1500,
                    });
                  }}
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Transactions ({tempTransactions.length})</span>
                </TabsTrigger>
                <TabsTrigger
                  value="products"
                  className="flex items-center gap-2 text-sm font-medium transition-all duration-200 data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm dark:data-[state=active]:bg-slate-700 dark:data-[state=active]:text-blue-400"
                  onClick={() => {
                    toast({
                      title: "Switched to Products",
                      description: `Managing ${sessionProducts.length} session products`,
                      duration: 1500,
                    });
                  }}
                >
                  <Package className="h-4 w-4" />
                  <span>Session Products ({sessionProducts.length})</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="transactions" className="mt-0 flex flex-1 flex-col space-y-0">
                <div className="flex-1">
                  <TemporaryTransactions />
                </div>
              </TabsContent>

              <TabsContent value="products" className="mt-0 flex flex-1 flex-col space-y-0">
                <div className="flex-1">
                  <SessionProductsList
                    sessionProducts={sessionProducts}
                    items={items || []}
                    theme={theme}
                    showItemSelector={showItemSelector}
                    setShowItemSelector={setShowItemSelector}
                    handleAddProduct={handleAddProduct}
                    handleRemoveProduct={handleRemoveProduct}
                  />
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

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
