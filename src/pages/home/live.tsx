import { orderBy } from "firebase/firestore";

import VoiceRecorder from "@/components/home/VoiceRecorder";
import { InventoryTabs, LiveIndicator, LiveSummaryCard } from "@/components/live";
import type { LiveStats } from "@/components/live/LiveSummaryCard";
import { itemConverter } from "@/converters/item-converter";
import { transactionConverter } from "@/converters/transaction-converter";
import useRealtimeData from "@/hooks/useRealtimeData";
import { getProfit, getSaledToday, getTransactionsToday } from "@/lib/utils";
import type { Item, Transaction } from "@/types/global";

function Live() {
  const { data: transactions } = useRealtimeData<Transaction>({
    collectionName: "transactions",
    converter: transactionConverter,
    queryConstraints: [orderBy("createdAt", "desc")],
  });

  const { data: items } = useRealtimeData<Item>({
    collectionName: "items",
    converter: itemConverter,
  });

  // Calculate inventory data
  const minedItems = items?.filter((item) => item.quantity < 6 && item.quantity > 0) || [];
  const unsoldItems = items?.filter((item) => item.quantity === 0) || [];
  const storedItems = items?.filter((item) => item.quantity >= 6) || [];
  const todayTransactions = transactions ? getTransactionsToday(transactions) : undefined; // wants to handle loading state kaya undefined,,

  // Calculate live mode statistics
  const liveStats: LiveStats = {
    totalMined: minedItems.length,
    totalAudience: Math.floor(Math.random() * 50) + 10,
    totalViews: Math.floor(Math.random() * 200) + 50,
    aiInsights:
      (transactions?.length || 0) > 0 ? "Active sales pattern detected" : "Low activity period",
    totalProfit: transactions ? getProfit(transactions) : 0,
    todayProfit: todayTransactions ? getProfit(todayTransactions) : 0,
    todaySales: todayTransactions ? getSaledToday(todayTransactions) : 0,
    totalStock: items?.filter((item) => item.quantity > 0).length || 0,
    outOfStock: unsoldItems.length,
  };

  return (
    <div className="grid items-start gap-16 lg:grid-cols-[1fr_auto_1fr]">
      {/* Left Column - Live Summary */}
      <div className="space-y-6">
        <LiveSummaryCard liveStats={liveStats} minedItems={minedItems} />
      </div>

      {/* Center Column - Voice Recorder & Live Indicator */}
      <div className="flex flex-col items-center space-y-6">
        <LiveIndicator />
        <div className="w-full max-w-sm">
          <VoiceRecorder />
        </div>
      </div>

      {/* Right Column - Inventory Tabs */}
      <div className="space-y-4">
        <InventoryTabs
          inStockItems={storedItems}
          lowStockItems={minedItems}
          outOfStockItems={unsoldItems}
        />
      </div>
    </div>
  );
}

export default Live;
