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
import LeftColumnCard from "@/components/home/LeftColumnCard";
import RightColumnCard from "@/components/home/RightColumnCard";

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
  const minedItems = items?.filter((item) => item.quantity < 6 && item.quantity > 0) || [];
  return (
    <div className="grid gap-4 lg:min-h-[600px] lg:grid-cols-3 lg:items-stretch lg:gap-8">
      {/* Left Column - Daily Summary */}
      <div className="order-2 md:order-1 lg:order-1 lg:h-full">
        <LeftColumnCard
          transactions={transactions || []}
          lowStockItems={minedItems}
        />
      </div>

      {/* Center Column - Voice Recorder */}
      <div className="order-1 flex flex-col items-center justify-center gap-4 max-lg:mb-4 lg:order-2">
        <VoiceRecorder />
        {/* temporary placement lang muna */}

      </div>
      {/* Right Column - Activities and Features */}
      <div className="order-3 lg:h-full">
        <RightColumnCard
          transactions={transactions || []}
          isLoading={isLoading}
          error={error}
        />
      </div>
    </div>
  );
}

export default Main;
