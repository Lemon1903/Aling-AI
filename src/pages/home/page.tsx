import { orderBy } from "firebase/firestore";
import { AlertTriangle, Clock, Package, TrendingUp } from "lucide-react";

import Header from "@/components/Header";
import ActivityCard from "@/components/home/ActivityCard";
import type { StatisticCardProps } from "@/components/home/StatisticCard";
import StatisticCard from "@/components/home/StatisticCard";
import VoiceRecorder from "@/components/home/VoiceRecorder";
import { InventoryTabs, LiveIndicator, LiveSummaryCard } from "@/components/live";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLiveMode } from "@/contexts/live/hooks";
import useRealtimeData from "@/hooks/useRealtimeData";
import { MIN_QUANTITY } from "@/lib/constants";
import type { Item, Transaction } from "@/types/global";
// import type { Item, Transaction } from "@/types/voice-command";

function HomePage() {
  const { isLive, setIsLive } = useLiveMode();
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
      value: transactions?.reduce(
        (total, transaction) =>
          total +
          (transaction.operation === "subtract"
            ? transaction.items.reduce((sum, item) => sum + item.quantity, 0)
            : 0),
        0,
      ),
    },
    {
      title: "Mauubos Na",
      variant: "alert",
      Icon: AlertTriangle,
      value: items?.filter((item) => item.quantity < MIN_QUANTITY && item.quantity > 0).length,
    },
  ];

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

      {/* Live Mode Banner */}
      <div className="pointer-events-none fixed top-0 left-0 z-50 flex w-full justify-center">
        <div
          className="pointer-events-auto mt-2 rounded-lg px-4 py-2 font-semibold shadow-lg transition-all duration-300"
          style={{
            background: isLive ? "var(--color-green-600)" : "var(--color-gray-300)",
            color: isLive ? "var(--color-white)" : "var(--color-gray-700)",
          }}
        >
          Live Mode: {isLive ? "ON" : "OFF"}
          <button
            className="ml-4 rounded border px-3 py-1 text-xs font-bold text-inherit transition-all duration-200 hover:scale-105"
            style={{
              borderColor: "rgba(255,255,255,0.3)",
              background: "var(--color-white-20)",
            }}
            onMouseOver={(e) => (e.currentTarget.style.background = "var(--color-white-40)")}
            onMouseOut={(e) => (e.currentTarget.style.background = "var(--color-white-20)")}
            onClick={() => setIsLive(!isLive)}
          >
            Toggle
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex flex-1 items-center justify-center px-6 pb-32">
        {isLive ? (
          /* Live Mode Layout */
          <div className="w-full max-w-7xl">
            <div className="grid items-start gap-16 lg:grid-cols-[1fr_auto_1fr]">
              {/* Left Column - Live Summary */}
              <div className="space-y-6">
                <LiveSummaryCard
                  liveStats={liveStats}
                  cardBaseStyles={cardBaseStyles}
                  minedItems={minedItems}
                  transactions={transactions || []}
                />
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
          </div>
        ) : (
          /* Normal Mode Layout */
          <div className="w-full max-w-7xl">
            <div className="grid gap-4 lg:grid-cols-3 lg:gap-8 lg:items-stretch lg:min-h-[600px]">
              {/* Left Column - Stats Cards */}
              <div className="order-2 flex flex-col lg:order-1 lg:h-full">
                <div className="grid grid-cols-3 gap-1 lg:grid-cols-1 lg:flex lg:flex-col lg:flex-1 lg:space-y-4">
                  {statistics.map((stat) => (
                    <div key={stat.title} className="lg:flex-1">
                      <StatisticCard {...stat} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Center Column - Voice Recorder */}
              <VoiceRecorder />

              {/* Right Column - Date and Activities */}
              <div className="order-3 flex flex-col space-y-4 lg:h-full">
                {/* Date Card */}
                <Card className={cardBaseStyles}>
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
                <Card className={`${cardBaseStyles} flex-1 lg:flex lg:flex-col`}>
                  <CardHeader className="lg:flex-shrink-0">
                    <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                      <Clock className="h-5 w-5" />
                      Kamakailang Aktibidad
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="lg:flex-1 lg:flex lg:flex-col lg:min-h-0">
                    {isLoading ? (
                      <div className="text-center text-gray-500 max-md:text-sm dark:text-slate-400 lg:flex lg:items-center lg:justify-center lg:flex-1">
                        Naglo-load ng mga aktibidad...
                      </div>
                    ) : error ? (
                      <div className="text-center text-red-500 max-md:text-sm dark:text-red-400 lg:flex lg:items-center lg:justify-center lg:flex-1">
                        {error.message}
                      </div>
                    ) : transactions?.length === 0 ? (
                      <div className="text-center text-gray-500 max-md:text-sm dark:text-slate-400 lg:flex lg:items-center lg:justify-center lg:flex-1">
                        Walang kamakailang aktibidad
                      </div>
                    ) : (
                      <div className="space-y-3 overflow-y-auto lg:flex-1 lg:max-h-none">
                        {transactions?.slice(0, 3).map((command, index) => (
                          <ActivityCard key={index} command={command} />
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default HomePage;
