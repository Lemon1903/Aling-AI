import { orderBy } from "firebase/firestore";
import { AlertTriangle, Clock, Package, TrendingUp } from "lucide-react";

import ActivityCard from "@/components/home/ActivityCard";
import BulkActionDialog from "@/components/home/BulkActionDialog";
import StatisticCard, { type StatisticCardProps } from "@/components/home/StatisticCard";
import VoiceRecorder from "@/components/home/VoiceRecorder";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import BulkActionProvider from "@/contexts/bulk-action-context";
import { itemConverter } from "@/converters/item-converter";
import { transactionConverter } from "@/converters/transaction-converter";
import useRealtimeData from "@/hooks/useRealtimeData";
import { MIN_QUANTITY } from "@/lib/constants";
import { getSaledToday, getTransactionsToday } from "@/lib/utils";
import type { Item, Transaction } from "@/types/global";

function Main() {
  const {
    data: transactions,
    isLoading,
    error,
  } = useRealtimeData<Transaction>({
    collectionName: "transactions",
    converter: transactionConverter,
    queryConstraints: [orderBy("createdAt", "desc")],
  });

  const { data: items } = useRealtimeData<Item>({
    collectionName: "items",
    converter: itemConverter,
  });

  const transactionsToday = transactions ? getTransactionsToday(transactions) : undefined;

  // Calculate statistics for normal mode
  const statistics: StatisticCardProps[] = [
    {
      title: "Kabuuang Items",
      variant: "total",
      Icon: Package,
      value: items?.filter((item) => item.quantity > 0).length,
    },
    {
      title: "Nabenta Ngayong Araw",
      variant: "salesToday",
      Icon: TrendingUp,
      value: transactionsToday ? getSaledToday(transactionsToday) : undefined,
    },
    {
      title: "Mauubos Na",
      variant: "alert",
      Icon: AlertTriangle,
      value: items?.filter((item) => item.quantity < MIN_QUANTITY && item.quantity > 0).length,
    },
  ];

  return (
    <div className="grid gap-4 lg:min-h-[600px] lg:grid-cols-3 lg:items-stretch lg:gap-8">
      {/* Left Column - Stats Cards */}
      <div className="order-2 flex flex-col lg:order-1 lg:h-full">
        <div className="grid grid-cols-3 gap-4 lg:flex lg:flex-1 lg:grid-cols-1 lg:flex-col">
          {statistics.map((stat) => (
            <StatisticCard key={stat.title} {...stat} />
          ))}
        </div>
      </div>

      {/* Center Column - Voice Recorder */}
      <div className="order-1 flex flex-col items-center justify-center gap-4 max-lg:mb-4 lg:order-2">
        <VoiceRecorder />
        {/* temporary placement lang muna */}
        <BulkActionProvider>
          <BulkActionDialog />
        </BulkActionProvider>
      </div>

      {/* Right Column - Date and Activities */}
      <div className="order-3 flex flex-col space-y-4 lg:h-full">
        {/* Date Card */}
        <Card>
          <CardContent className="p-4 text-center md:p-6">
            <h3 className="mb-1 text-lg font-semibold text-gray-900 md:mb-2 dark:text-white">
              {new Date().toLocaleDateString("fil-PH", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </h3>
            <p className="text-sm text-gray-500 dark:text-slate-400">
              {new Date().toLocaleDateString("fil-PH", {
                weekday: "long",
              })}
            </p>
          </CardContent>
        </Card>

        {/* Activities Panel */}
        <Card className="flex-1 lg:flex lg:flex-col">
          <CardHeader className="lg:flex-shrink-0">
            <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
              <Clock className="h-5 w-5" />
              Kamakailang Aktibidad
            </CardTitle>
          </CardHeader>
          <CardContent className="lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
            {isLoading ? (
              <div className="text-center text-gray-500 max-md:text-sm lg:flex lg:flex-1 lg:items-center lg:justify-center dark:text-slate-400">
                Naglo-load ng mga aktibidad...
              </div>
            ) : error ? (
              <div className="text-center text-red-500 max-md:text-sm lg:flex lg:flex-1 lg:items-center lg:justify-center dark:text-red-400">
                {error.message}
              </div>
            ) : transactions?.length === 0 ? (
              <div className="text-center text-gray-500 max-md:text-sm lg:flex lg:flex-1 lg:items-center lg:justify-center dark:text-slate-400">
                Walang kamakailang aktibidad
              </div>
            ) : (
              <div className="space-y-3 overflow-y-auto lg:flex-1">
                {transactions?.slice(0, 3).map((transaction, index) => (
                  <ActivityCard key={index} transaction={transaction} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default Main;
