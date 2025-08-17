import { orderBy } from "firebase/firestore";

import Header from "@/components/Header";
import LeftColumnCard from "@/components/home/LeftColumnCard";
import RightColumnCard from "@/components/home/RightColumnCard";
import VoiceRecorder from "@/components/home/VoiceRecorder";
import { useLiveMode } from "@/contexts/live/hooks";
import { LiveSummaryCard, InventoryTabs, AIInsights } from "@/components/live";
import useRealtimeData from "@/hooks/useRealtimeData";
import type { Item, Transaction } from "@/types/voice-command";

function HomePage() {
  const { isLive, toggleLive } = useLiveMode();
  const {
    data: transactions,
    isLoading,
    error,
  } = useRealtimeData<Transaction>({
    collectionName: "transactions",
    queryConstraints: [orderBy("createdAt", "desc")],
  });

  const { data: items } = useRealtimeData<Item>({
    collectionName: "items",
  });

  // Calculate inventory data
  const minedItems = items?.filter((item) => item.quantity < 6 && item.quantity > 0) || [];
  const unsoldItems = items?.filter((item) => item.quantity === 0) || [];
  const storedItems = items?.filter((item) => item.quantity >= 6) || [];



  // Calculate live mode statistics
  const liveStats = {
    totalMined: minedItems.length,
    totalAudience: Math.floor(Math.random() * 50) + 10,
    totalViews: Math.floor(Math.random() * 200) + 50,
    aiInsights:
      (transactions?.length || 0) > 0 ? "Active sales pattern detected" : "Low activity period",
    totalProfit:
      transactions?.reduce((total, transaction) => {
        if (transaction.operation === "subtract") {
          return (
            total + transaction.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
          );
        }
        return total;
      }, 0) || 0,
    todaySales:
      transactions?.reduce(
        (total, transaction) =>
          total +
          (transaction.operation === "subtract"
            ? transaction.items.reduce((sum, item) => sum + item.quantity, 0)
            : 0),
        0,
      ) || 0,
    totalStock: items?.filter((item) => item.quantity > 0).length || 0,
    outOfStock: unsoldItems.length,
  };

  // Common card styling for consistency
  const cardBaseStyles =
    "border border-gray-200 bg-white/70 backdrop-blur-sm transition-colors duration-300 dark:border-slate-600/30 dark:bg-slate-800/50";

  return (
    <div className="relative flex min-h-screen flex-col bg-gray-50 text-gray-900 transition-colors duration-300 dark:bg-slate-950 dark:text-white">
      <Header />



      {/* Main Content */}
      <main className="flex flex-1 px-3 py-4 md:items-center md:justify-center md:px-6 md:pb-32">
        {isLive ? (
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
                  cardBaseStyles={cardBaseStyles}
                  minedItems={minedItems}
                  transactions={transactions || []}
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
        ) : (
          /* Normal Mode Layout */
          <div className="w-full max-w-7xl">
            <div className="flex flex-col space-y-3 md:grid md:gap-6 md:space-y-0 lg:grid-cols-3 lg:gap-8 lg:items-stretch">
              {/* Voice Recorder - First on Mobile */}
              <div className="order-1 md:order-2 lg:order-2 flex items-center justify-center min-h-[400px] md:min-h-[500px]">
                <VoiceRecorder />
              </div>

              {/* Left Column - Daily Summary */}
              <div className="order-2 md:order-1 lg:order-1 lg:h-full">
                <LeftColumnCard 
                  transactions={transactions || []}
                  lowStockItems={minedItems}
                />
              </div>

              {/* Right Column - Activities and Features */}
              <div className="order-3 lg:h-full">
                <RightColumnCard
                  transactions={transactions || []}
                  isLoading={isLoading}
                  error={error}
                  cardBaseStyles={cardBaseStyles}
                />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default HomePage;
