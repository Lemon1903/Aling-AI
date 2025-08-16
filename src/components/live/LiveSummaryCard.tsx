import {
  Brain,
  Eye,
  Users,
  Zap,
  TrendingUp,
  Package,
  DollarSign,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Item, Transaction } from "@/types/voice-command";

interface LiveStats {
  totalMined: number;
  totalAudience: number;
  totalViews: number;
  aiInsights: string;
  totalProfit: number;
  todaySales: number;
  totalStock: number;
  outOfStock: number;
}

interface LiveSummaryCardProps {
  liveStats: LiveStats;
  cardBaseStyles: string;
  minedItems: Item[];
  transactions: Transaction[];
}

export function LiveSummaryCard({
  liveStats,
  cardBaseStyles,
  minedItems,
  transactions,
}: LiveSummaryCardProps) {
  // Calculate today's profit from transactions
  const todayProfit =
    transactions
      ?.filter((transaction) => {
        const today = new Date();
        const transactionDate =
          transaction.createdAt instanceof Date
            ? transaction.createdAt
            : new Date(transaction.createdAt);
        return transactionDate.toDateString() === today.toDateString();
      })
      .reduce((total, transaction) => {
        if (transaction.operation === "subtract") {
          return (
            total + transaction.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
          );
        }
        return total;
      }, 0) || 0;

  return (
    <Card className={cardBaseStyles}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-green-600 dark:text-green-400">
          <Zap className="h-5 w-5" />
          Live Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Live Stats Row 1 */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Live Audience:</span>
            <span className="flex items-center gap-1 font-semibold text-gray-900 dark:text-white">
              <Users className="h-4 w-4" />
              {liveStats.totalAudience}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Total Views:</span>
            <span className="flex items-center gap-1 font-semibold text-gray-900 dark:text-white">
              <Eye className="h-4 w-4" />
              {liveStats.totalViews}
            </span>
          </div>
        </div>

        {/* Inventory Stats */}
        <div className="grid grid-cols-2 gap-4 border-t border-gray-200 pt-2 dark:border-slate-600">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Total Stock:</span>
            <span className="flex items-center gap-1 font-semibold text-green-600 dark:text-green-400">
              <Package className="h-4 w-4" />
              {liveStats.totalStock}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Out of Stock:</span>
            <span className="flex items-center gap-1 font-semibold text-red-600 dark:text-red-400">
              <AlertTriangle className="h-4 w-4" />
              {liveStats.outOfStock}
            </span>
          </div>
        </div>

        {/* Financial Stats */}
        <div className="grid grid-cols-2 gap-4 border-t border-gray-200 pt-2 dark:border-slate-600">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Today's Sales:</span>
            <span className="flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400">
              <TrendingUp className="h-4 w-4" />
              {liveStats.todaySales}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Today's Profit:</span>
            <span className="flex items-center gap-1 font-semibold text-green-600 dark:text-green-400">
              <DollarSign className="h-4 w-4" />₱{todayProfit.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Mined Items Section */}
        {minedItems.length > 0 && (
          <div className="border-t border-gray-200 pt-3 dark:border-slate-600">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
                Low Stock Items ({minedItems.length})
              </h4>
              <span className="text-xs font-medium text-red-600 dark:text-red-400">
                Mined Items
              </span>
            </div>
            <ScrollArea className="h-[120px] pr-2">
              <div className="space-y-2">
                {minedItems.slice(0, 5).map((item, index) => (
                  <div
                    key={item.name || index}
                    className="flex items-center justify-between text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-gray-900 dark:text-white">
                        {item.name}
                      </p>
                      <p className="text-gray-500 dark:text-gray-400">
                        ₱{item.price} • Qty: {item.quantity}
                      </p>
                    </div>
                    <div className="font-medium text-red-600 dark:text-red-400">Low</div>
                  </div>
                ))}
                {minedItems.length > 5 && (
                  <div className="pt-2 text-center text-xs text-gray-500 dark:text-gray-400">
                    +{minedItems.length - 5} more items
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        )}

        {/* AI Insights */}
        <div className="border-t pt-3 dark:border-slate-600">
          <div className="flex items-start gap-2">
            <Brain className="mt-0.5 h-4 w-4 text-blue-500 dark:text-blue-400" />
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">AI Insights:</p>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {liveStats.aiInsights}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
