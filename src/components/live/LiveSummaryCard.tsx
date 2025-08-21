import { AlertTriangle, Brain, Eye, Package, TrendingUp, Users, Zap } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useItems } from "@/contexts/items-context";
import { useTransactions } from "@/contexts/transaction-context";
import { getLowStockItems, getProfit, getSales, getTotalItems, getTransactionsToday } from "@/lib/utils";

export interface LiveStats {
  totalMined?: number;
  totalAudience: number;
  totalViews: number;
  totalProfit?: number;
  todayProfit?: number;
  todaySales?: number;
  totalItems?: number;
  outOfStock?: number;
}

export function LiveSummaryCard() {
  const { transactions } = useTransactions();
  const { items } = useItems();

  const todayTransactions = getTransactionsToday(transactions);
  
  // AI Insights logic
  const aiInsights =
    (transactions?.length || 0) > 0 ? "Active sales pattern detected" : "Low activity period";

  // TODOL Calculate inventory data (I think temporary pa lang yung implementation nito)
  const minedItems = getLowStockItems(items);
  const unsoldItems = items?.filter((item) => item.quantity === 0);

  // Calculate live mode statistics
  const liveStats: LiveStats = {
    totalMined: minedItems?.length,
    totalAudience: Math.floor(Math.random() * 50) + 10,
    totalViews: Math.floor(Math.random() * 200) + 50,
    totalProfit: getProfit(transactions),
    todayProfit: getProfit(todayTransactions),
    todaySales: getSales(todayTransactions),
    totalItems: getTotalItems(items),
    outOfStock: unsoldItems?.length,
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-green-600 dark:text-green-400">
          <Zap className="h-5 w-5" />
          Live Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 flex-1 flex flex-col">
        {/* Live Performance Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-gradient-to-br from-blue-50 to-cyan-50 p-3 dark:from-blue-900/20 dark:to-cyan-900/20">
            <div className="flex items-center gap-2 mb-1">
              <div className="rounded-full bg-blue-100 p-1 dark:bg-blue-800/50">
                <Users className="h-3 w-3 text-blue-600 dark:text-blue-400" />
              </div>
              <span className="text-xs font-medium text-blue-700 dark:text-blue-300">Live Audience</span>
            </div>
            <div className="text-lg font-bold text-blue-800 dark:text-blue-200">{liveStats.totalAudience}</div>
          </div>
          
          <div className="rounded-lg bg-gradient-to-br from-purple-50 to-pink-50 p-3 dark:from-purple-900/20 dark:to-pink-900/20">
            <div className="flex items-center gap-2 mb-1">
              <div className="rounded-full bg-purple-100 p-1 dark:bg-purple-800/50">
                <Eye className="h-3 w-3 text-purple-600 dark:text-purple-400" />
              </div>
              <span className="text-xs font-medium text-purple-700 dark:text-purple-300">Total Views</span>
            </div>
            <div className="text-lg font-bold text-purple-800 dark:text-purple-200">{liveStats.totalViews}</div>
          </div>
        </div>

        {/* Inventory Status Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-gradient-to-br from-green-50 to-emerald-50 p-3 dark:from-green-900/20 dark:to-emerald-900/20">
            <div className="flex items-center gap-2 mb-1">
              <div className="rounded-full bg-green-100 p-1 dark:bg-green-800/50">
                <Package className="h-3 w-3 text-green-600 dark:text-green-400" />
              </div>
              <span className="text-xs font-medium text-green-700 dark:text-green-300">Total Stock</span>
            </div>
            <div className="text-lg font-bold text-green-800 dark:text-green-200">{liveStats.totalItems ?? "--"}</div>
          </div>
          
          <div className="rounded-lg bg-gradient-to-br from-red-50 to-orange-50 p-3 dark:from-red-900/20 dark:to-orange-900/20">
            <div className="flex items-center gap-2 mb-1">
              <div className="rounded-full bg-red-100 p-1 dark:bg-red-800/50">
                <AlertTriangle className="h-3 w-3 text-red-600 dark:text-red-400" />
              </div>
              <span className="text-xs font-medium text-red-700 dark:text-red-300">Out of Stock</span>
            </div>
            <div className="text-lg font-bold text-red-800 dark:text-red-200">{liveStats.outOfStock ?? "--"}</div>
          </div>
        </div>

        {/* Financial Performance */}
        <div className="rounded-lg bg-gradient-to-r from-slate-50 to-gray-50 p-4 dark:from-slate-800/50 dark:to-gray-800/50">
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Today's Performance
          </h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Sales</div>
              <div className="text-xl font-bold text-blue-600 dark:text-blue-400">
                {liveStats.todaySales ?? "--"}
              </div>
            </div>
            <div className="text-center border-l border-gray-200 dark:border-gray-600">
              <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Profit</div>
              <div className="text-xl font-bold text-green-600 dark:text-green-400">
                {liveStats.todayProfit ? `₱${liveStats.todayProfit.toFixed(2)}` : "--"}
              </div>
            </div>
          </div>
        </div>

        {/* AI Insights Section */}
        <div className="mt-auto">
          <div className="rounded-lg bg-gradient-to-r from-indigo-50 via-blue-50 to-cyan-50 p-4 dark:from-indigo-900/20 dark:via-blue-900/20 dark:to-cyan-900/20">
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-blue-100 p-2 dark:bg-blue-800/50">
                <Brain className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-blue-700 dark:text-blue-300 mb-1">AI Insights</p>
                <p className="text-sm text-blue-600 dark:text-blue-200">{aiInsights}</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
