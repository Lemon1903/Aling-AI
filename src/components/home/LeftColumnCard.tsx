import { AlertTriangle, TrendingUp } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useItems } from "@/contexts/items-context";
import { useTransactions } from "@/contexts/transaction-context";
import { getLowStockItems, getNumberOfCustomers, getProfit, getSales } from "@/lib/utils";

function LeftColumnCard() {
  const { transactions } = useTransactions();
  const { items } = useItems();

  const miniStatistics = [
    {
      title: "Items Nabenta",
      value: getSales(transactions),
    },
    {
      title: "Customers",
      value: getNumberOfCustomers(transactions),
    },
  ];

  const todaysSalesAmount = getProfit(transactions);
  const lowStockItems = getLowStockItems(items);

  return (
    <div className="w-full space-y-2 sm:space-y-3 md:space-y-4">
      {/* Main Sales Summary Card */}
      <Card className="flex w-full flex-col border-purple-200 bg-purple-50 backdrop-blur-sm transition-colors duration-300 lg:h-[400px] dark:border-purple-500/20 dark:bg-purple-500/10">
        <CardHeader className="pb-2 sm:pb-3 md:pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 sm:gap-2 md:gap-3">
              <TrendingUp className="h-4 w-4 text-purple-500 md:h-5 md:w-5 dark:text-purple-400" />
              <h2 className="text-sm font-semibold text-purple-900 sm:text-base md:text-lg dark:text-purple-100">
                Ngayong Araw
              </h2>
            </div>
            <div className="text-right">
              <div className="text-xs font-medium text-purple-800 md:text-sm dark:text-purple-200">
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
        <CardContent className="flex flex-1 flex-col justify-center space-y-2 pb-3 sm:space-y-3 sm:pb-4 md:space-y-4 md:pb-6">
          {/* Large Amount Display */}
          <div className="rounded-lg bg-green-500 p-3 text-white sm:p-4 md:rounded-2xl md:p-6">
            <p className="mb-0.5 text-xs font-medium opacity-90 md:mb-1 md:text-sm">
              Kabuuang Kita
            </p>
            <p className="text-lg font-bold sm:text-xl md:text-4xl">
              {todaysSalesAmount ? "₱" + todaysSalesAmount.toFixed(2) : "0.00"}
            </p>
          </div>

          {/* Mini Statistics */}
          <div className="grid grid-cols-2 gap-1.5 sm:gap-2 md:gap-4">
            {miniStatistics.map((stat) => (
              <div key={stat.title} className="h-full text-center">
                <div className="h-full rounded-lg border-2 border-purple-200 bg-white/50 p-2 sm:p-3 md:p-4 dark:border-purple-500/30 dark:bg-slate-800/30">
                  <div className="text-base font-bold text-purple-900 sm:text-lg md:text-3xl dark:text-purple-100">
                    {stat.value ?? "--"}
                  </div>
                  <div className="text-xs text-purple-600 md:text-sm dark:text-purple-300">
                    {stat.title}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Low Stock Alert Card */}
      {lowStockItems && lowStockItems.length > 0 && (
        <Card className="w-full border-yellow-200 bg-yellow-100 backdrop-blur-sm transition-colors duration-300 dark:border-yellow-500/30 dark:bg-yellow-900/20">
          <CardContent className="space-y-2 p-3 sm:space-y-3 sm:p-4 md:space-y-4">
            <div className="flex items-center gap-1.5 text-yellow-800 sm:gap-2 dark:text-yellow-300">
              <AlertTriangle className="h-4 w-4 text-yellow-500 sm:h-5 sm:w-5 dark:text-yellow-400" />
              <h3 className="text-sm font-semibold sm:text-base">Mauubos Na ang Stock!</h3>
            </div>
            <p className="text-xs text-yellow-800 sm:text-sm dark:text-yellow-300">
              {lowStockItems.length} items na mababa
            </p>

            <div className="space-y-1.5 sm:space-y-2">
              {lowStockItems.slice(0, 2).map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="mr-2 truncate text-xs font-medium text-yellow-800 sm:text-sm dark:text-yellow-300">
                    {item.name}
                  </span>
                  <Badge
                    variant="secondary"
                    className="flex-shrink-0 border-yellow-200 bg-yellow-100 text-xs text-yellow-800 dark:border-yellow-500/50 dark:bg-yellow-900/30 dark:text-yellow-300"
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
