import {
  Brain,
  Eye,
  Users,
  Zap,
  TrendingUp,
  Package,
  DollarSign,
  AlertTriangle,
  X,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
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
  onToggleLive?: () => void;
}

export function LiveSummaryCard({
  liveStats,
  cardBaseStyles,
  minedItems,
  transactions,
  onToggleLive,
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
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-green-600 dark:text-green-400">
            <Zap className="h-5 w-5" />
            Live Summary
          </CardTitle>
          {onToggleLive && (
            <Button
              onClick={onToggleLive}
              variant="outline"
              size="sm"
              className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-500/30 dark:text-red-400 dark:hover:bg-red-900/20 dark:hover:text-red-300"
            >
              <X className="h-4 w-4 mr-1" />
              Exit Live Mode
            </Button>
          )}
        </div>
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

      </CardContent>
    </Card>
  );
}
