import { TrendingUp, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Item, Transaction } from "@/types/global";

interface LeftColumnCardProps {
  transactions: Transaction[];
  lowStockItems: Item[];
}

function LeftColumnCard({ transactions, lowStockItems }: LeftColumnCardProps) {
  // Calculate today's sales amount
  const todaysSalesAmount = transactions?.reduce((total, transaction) => {
    if (transaction.operation === "subtract") {
      return total + transaction.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    }
    return total;
  }, 0) || 0;

  // Calculate items sold today
  const itemsSoldToday = transactions?.reduce(
    (total, transaction) =>
      total +
      (transaction.operation === "subtract"
        ? transaction.items.reduce((sum, item) => sum + item.quantity, 0)
        : 0),
    0,
  ) || 0;

  // Calculate unique customers (simplified - using transaction count as proxy)
  const customersToday = transactions?.filter(t => t.operation === "subtract").length || 0;

  return (
    <div className="w-full space-y-2 sm:space-y-3 md:space-y-4">
      {/* Main Sales Summary Card */}
      <Card className="w-full border-purple-200 bg-purple-50 backdrop-blur-sm transition-colors duration-300 dark:border-purple-500/20 dark:bg-purple-500/10 lg:h-[400px] flex flex-col">
        <CardHeader className="pb-2 sm:pb-3 md:pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 sm:gap-2 md:gap-3">
              <TrendingUp className="h-4 w-4 md:h-5 md:w-5 text-purple-500 dark:text-purple-400" />
              <h2 className="text-sm sm:text-base md:text-lg font-semibold text-purple-900 dark:text-purple-100">
                Ngayong Araw
              </h2>
            </div>
            <div className="text-right">
              <div className="text-xs md:text-sm font-medium text-purple-800 dark:text-purple-200">
                {new Date().toLocaleDateString("fil-PH", {
                  month: "long",
                  day: "numeric",
                })}
              </div>
              <div className="text-xs text-purple-600 dark:text-purple-300">
                {new Date().toLocaleDateString("fil-PH", {
                  weekday: "long",
                })}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-2 sm:space-y-3 md:space-y-4 flex-1 flex flex-col justify-center pb-3 sm:pb-4 md:pb-6">
          {/* Large Amount Display */}
          <div className="rounded-lg md:rounded-2xl bg-green-500 p-3 sm:p-4 md:p-6 text-white">
            <p className="text-xs md:text-sm font-medium opacity-90 mb-0.5 md:mb-1">Kabuuang Kita</p>
            <p className="text-lg sm:text-xl md:text-4xl font-bold">₱{todaysSalesAmount.toFixed(2)}</p>
          </div>

          {/* Mini Statistics */}
          <div className="grid grid-cols-2 gap-1.5 sm:gap-2 md:gap-4">
            <div className="text-center">
              <div className="rounded-lg border-2 border-purple-200 bg-white/50 p-2 sm:p-3 md:p-4 dark:border-purple-500/30 dark:bg-slate-800/30">
                <div className="text-base sm:text-lg md:text-3xl font-bold text-purple-900 dark:text-purple-100">
                  {itemsSoldToday}
                </div>
                <div className="text-xs md:text-sm text-purple-600 dark:text-purple-300">
                  Items Nabenta
                </div>
              </div>
            </div>
            <div className="text-center">
              <div className="rounded-lg border-2 border-purple-200 bg-white/50 p-2 sm:p-3 md:p-4 dark:border-purple-500/30 dark:bg-slate-800/30">
                <div className="text-base sm:text-lg md:text-3xl font-bold text-purple-900 dark:text-purple-100">
                  {customersToday}
                </div>
                <div className="text-xs md:text-sm text-purple-600 dark:text-purple-300">
                  Customers
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Low Stock Alert Card */}
      {lowStockItems.length > 0 && (
        <Card className="w-full border-yellow-200 bg-yellow-100 backdrop-blur-sm transition-colors duration-300 dark:border-yellow-500/30 dark:bg-yellow-900/20">
          <CardContent className="p-3 sm:p-4 space-y-2 sm:space-y-3 md:space-y-4">
            <div className="flex items-center gap-1.5 sm:gap-2 text-yellow-800 dark:text-yellow-300">
              <AlertTriangle className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-500 dark:text-yellow-400" />
              <h3 className="text-sm sm:text-base font-semibold">Mauubos Na ang Stock!</h3>
            </div>
            <p className="text-xs sm:text-sm text-yellow-800 dark:text-yellow-300">
              {lowStockItems.length} items na mababa
            </p>
            
            <div className="space-y-1.5 sm:space-y-2">
              {lowStockItems.slice(0, 2).map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm font-medium text-yellow-800 dark:text-yellow-300 truncate mr-2">
                    {item.name}
                  </span>
                  <Badge 
                    variant="secondary" 
                    className="bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-500/50 text-xs flex-shrink-0"
                  >
                    {item.quantity} nalang
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default LeftColumnCard;
