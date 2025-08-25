import { Package, AlertCircle, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { MIN_QUANTITY } from "@/lib/constants";
import { useTempTransactions } from "@/stores/useTempTransactions";
import { useMemo } from "react";

/**
 * Interface for individual inventory items
 */
interface InventoryItem {
  id?: string;
  name: string;
  sellingPrice: number;
  quantity: number;
  category?: string;
  brand?: string;
  variant?: string;
}

/**
 * Props interface for SessionProductsList component
 */
interface SessionProductsListProps {
  /** Array of product IDs selected for the current live session */
  sessionProducts: string[];
  /** Array of all available inventory items */
  items: InventoryItem[];
  /** Current theme mode (light/dark) */
  theme: string;
  /** Whether the item selector dropdown is visible */
  showItemSelector: boolean;
  /** Function to toggle item selector visibility */
  setShowItemSelector: (show: boolean) => void;
  /** Function to add a product to the session */
  handleAddProduct: (id: string) => void;
  /** Function to remove a product from the session */
  handleRemoveProduct: (id: string) => void;
}

/**
 * SessionProductsList Component
 *
 * Displays and manages the list of products selected for a live selling session.
 * Features:
 * - Shows selected products with details (name, price, stock, category)
 * - Allows adding new products via dropdown selector
 * - Allows removing products from session
 * - Highlights low stock items
 * - Responsive grid layout
 */
export function SessionProductsList({
  sessionProducts,
  items,
  theme,
  showItemSelector,
  setShowItemSelector,
  handleAddProduct,
  handleRemoveProduct,
}: SessionProductsListProps) {
  const { tempTransactions } = useTempTransactions();

  /**
   * Calculate adjusted quantities based on temp transactions
   * This shows the real-time available quantity during live session
   */
  const adjustedQuantities = useMemo(() => {
    const adjustments: Record<string, number> = {};

    // Initialize with original quantities
    items?.forEach((item) => {
      if (item.id) {
        adjustments[item.id] = item.quantity;
      }
    });

    // Subtract quantities from temp transactions
    tempTransactions.forEach((tx) => {
      if (adjustments[tx.productId] !== undefined) {
        adjustments[tx.productId] = Math.max(0, adjustments[tx.productId] - tx.quantity);
      }
    });

    return adjustments;
  }, [items, tempTransactions]);
  return (
    <div className="flex h-full flex-col">
      <Card
        className={cn(
          "w-full flex-1 border",
          theme === "dark" ? "border-slate-600 bg-slate-800/50" : "border-gray-200",
        )}
      >
        {/* Card Header with title and add button */}
        <CardHeader className="px-3 py-2 sm:px-4 sm:py-3 md:pb-3">
          <CardTitle
            className={cn(
              "flex items-center justify-between gap-2 text-sm sm:text-base",
              theme === "dark" ? "text-white" : "text-gray-900",
            )}
          >
            <div className="flex items-center gap-2">
              <Package
                className={cn("h-5 w-5", theme === "dark" ? "text-blue-400" : "text-blue-600")}
              />
              Session Products
            </div>
            {/* Add Products Button */}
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
          {/* Products count display */}
          <p className={cn("text-sm", theme === "dark" ? "text-slate-400" : "text-gray-600")}>
            {sessionProducts.length === 0
              ? "No products selected for this session"
              : `${sessionProducts.length} products selected`}
          </p>
        </CardHeader>

        {/* Card Content - Product list or empty state */}
        <CardContent className="relative flex-1 p-2 sm:p-4">
          {sessionProducts.length === 0 ? (
            /* Empty State */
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
            /* Products Grid */
            <ScrollArea className="h-[300px] pr-4 md:h-[400px]">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:gap-3">
                {sessionProducts.map((productId) => {
                  const product = items?.find((item) => item.id === productId);
                  const adjustedQuantity = adjustedQuantities[productId] ?? product?.quantity ?? 0;
                  const isLowStock = adjustedQuantity < MIN_QUANTITY;

                  return (
                    /* Individual Product Card */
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
                        {/* Product Information */}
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
                              {/* Price and Stock Info */}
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
                                  Qty: {adjustedQuantity}
                                  {adjustedQuantity !== product.quantity && (
                                    <span
                                      className={cn(
                                        "ml-1 text-xs opacity-70",
                                        theme === "dark" ? "text-slate-400" : "text-gray-500",
                                      )}
                                    >
                                      (was {product.quantity})
                                    </span>
                                  )}
                                </span>
                              </div>
                              {/* Brand Information */}
                              {product.brand && (
                                <div
                                  className={cn(
                                    theme === "dark" ? "text-slate-400" : "text-gray-500",
                                  )}
                                >
                                  Brand: {product.brand}
                                </div>
                              )}
                              {/* Variant Information */}
                              {product.variant && (
                                <div
                                  className={cn(
                                    theme === "dark" ? "text-slate-400" : "text-gray-500",
                                  )}
                                >
                                  Variant: {product.variant}
                                </div>
                              )}
                              {/* Category Information */}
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
                        {/* Remove Product Button */}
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

          {/* Floating Item Selector Overlay */}
          {showItemSelector && (
            <div
              className={cn(
                "absolute inset-x-0 top-0 z-50 rounded-lg border shadow-lg backdrop-blur-sm",
                theme === "dark"
                  ? "border-slate-600 bg-slate-800/95"
                  : "border-gray-200 bg-white/95",
              )}
            >
              {/* Header with close button */}
              <div className="flex items-center justify-between border-b p-3">
                <h4
                  className={cn(
                    "text-sm font-medium",
                    theme === "dark" ? "text-white" : "text-gray-900",
                  )}
                >
                  Select Products to Add
                </h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowItemSelector(false)}
                  className="h-8 w-8 p-0"
                >
                  <Plus className="h-4 w-4 rotate-45" />
                </Button>
              </div>

              {/* Scrollable product list */}
              <div className="p-3">
                <ScrollArea className="h-[300px] pr-4">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {items
                      ?.filter((item) => item.id && !sessionProducts.includes(item.id))
                      .map((item) => {
                        const adjustedQuantity = adjustedQuantities[item.id!] ?? item.quantity;
                        const isLowStock = adjustedQuantity < MIN_QUANTITY;

                        return (
                          /* Available Product Item */
                          <div
                            key={item.id}
                            className={cn(
                              "flex cursor-pointer items-center justify-between rounded-md border p-2 transition-colors",
                              theme === "dark"
                                ? "border-slate-600 hover:bg-slate-700/50"
                                : "border-gray-200 hover:bg-gray-50",
                              // Disable if no stock available
                              adjustedQuantity === 0 && "cursor-not-allowed opacity-50",
                            )}
                            onClick={() => {
                              if (item.id && adjustedQuantity > 0) {
                                handleAddProduct(item.id);
                              }
                            }}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="truncate font-medium">{item.name}</div>
                              <div className="text-xs text-gray-500">
                                ₱{item.sellingPrice.toFixed(2)} • Qty:{" "}
                                <span
                                  className={cn(
                                    isLowStock
                                      ? "font-medium text-amber-500"
                                      : adjustedQuantity === 0
                                        ? "font-medium text-red-500"
                                        : "",
                                  )}
                                >
                                  {adjustedQuantity}
                                </span>
                                {adjustedQuantity !== item.quantity && (
                                  <span className="ml-1 opacity-70">(was {item.quantity})</span>
                                )}
                              </div>
                              {/* Brand, Variant, Category info in selector */}
                              <div className="mt-1 text-xs text-gray-400">
                                {[item.brand, item.variant, item.category]
                                  .filter(Boolean)
                                  .join(" • ")}
                              </div>
                            </div>
                            <Plus
                              className={cn(
                                "h-4 w-4 flex-shrink-0",
                                adjustedQuantity > 0 ? "text-blue-500" : "text-gray-400",
                              )}
                            />
                          </div>
                        );
                      })}
                  </div>
                </ScrollArea>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
