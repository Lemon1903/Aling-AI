import { orderBy } from "firebase/firestore";

import VoiceRecorder from "@/components/home/VoiceRecorder";
import { AIInsights, InventoryTabs, LiveIndicator, LiveSummaryCard } from "@/components/live";
import type { LiveStats } from "@/components/live/LiveSummaryCard";
import { itemConverter } from "@/converters/item-converter";
import { transactionConverter } from "@/converters/transaction-converter";
import useRealtimeData from "@/hooks/useRealtimeData";
import { getProfit, getSaledToday, getTransactionsToday } from "@/lib/utils";
import type { Item, Transaction } from "@/types/global";
import { useLiveMode } from "@/contexts/live/hooks";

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
  const { toggleLive} = useLiveMode();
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
      /* Live Mode Layout - 2 Column */
      <div className="w-full max-w-7xl">
      <div className="grid items-start gap-4 md:gap-8 lg:grid-cols-2">
        {/* Left Column - Voice Recorder & AI Insights */}
        <div className="flex flex-col items-center space-y-4 md:space-y-6">
          <div className="w-full max-w-lg flex items-center justify-center min-h-[300px] md:min-h-[400px]">
            <VoiceRecorder />
          </div>
          <div className="w-full max-w-lg">
            <AIInsights aiInsights={liveStats.aiInsights} />
          </div>
        </div>

        {/* Right Column - Live Summary & Inventory Tabs */}
        <div className="space-y-4 md:space-y-6">
          <LiveSummaryCard
            liveStats={liveStats}
            onToggleLive={toggleLive}
          />
          <InventoryTabs
            inStockItems={storedItems}
            lowStockItems={minedItems}
            outOfStockItems={unsoldItems}
          />
        </div>
      </div>
    </div>
  );
}

export default Live;
