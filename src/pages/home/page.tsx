import { orderBy } from "firebase/firestore";
import { AlertTriangle, Package, TrendingUp } from "lucide-react";

import Header from "@/components/Header";
import ActivityCard from "@/components/home/ActivityCard";
import type { StatisticCardProps } from "@/components/home/StatisticCard";
import StatisticCard from "@/components/home/StatisticCard";
import VoiceRecorder from "@/components/home/VoiceRecorder";
import { useLiveMode } from "@/contexts/live/hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import useRealtimeData from "@/hooks/useRealtimeData";
import type { Item, Transaction } from "@/types/voice-command";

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
      value: items?.filter((item) => item.quantity < 6 && item.quantity > 0).length,
    },
  ];

  return (
    <div className="relative flex min-h-screen flex-col bg-gray-50 text-gray-900 transition-colors duration-300 dark:bg-slate-950 dark:text-white">
      <Header />

      {/* Live Mode Banner Example */}
      <div className="pointer-events-none fixed top-0 left-0 z-50 flex w-full justify-center">
        <div
          className={
            isLive
              ? "pointer-events-auto mt-2 rounded-lg bg-green-600 px-4 py-2 font-semibold text-white shadow-lg"
              : "pointer-events-auto mt-2 rounded-lg bg-gray-300 px-4 py-2 font-semibold text-gray-700 shadow"
          }
        >
          Live Mode: {isLive ? "ON" : "OFF"}
          <button
            className="ml-4 rounded border border-white/30 bg-white/20 px-3 py-1 text-xs font-bold text-inherit transition hover:bg-white/40"
            onClick={() => setIsLive(!isLive)}
          >
            Toggle
          </button>
        </div>
      </div>

      {/* Main Content - Responsive Layout */}
      <main className="flex flex-1 items-center justify-center px-6 pb-32">
        <div className="w-full max-w-7xl">
          {/* Desktop Layout - 3 Columns */}
          {isLive && (
            <div className="mt-4 text-center text-lg font-bold text-green-600">You are LIVE!</div>
          )}
          <div className="grid gap-4 lg:grid-cols-3 lg:gap-8">
            {/* Left Column - Stats Cards */}
            <div className="order-2 space-y-6 lg:order-1">
              <div className="grid grid-cols-3 gap-4 lg:grid-cols-1">
                {statistics.map((stat) => (
                  <StatisticCard key={stat.title} {...stat} />
                ))}
              </div>
            </div>

            <VoiceRecorder />

            {/* Right Column - Date and Activities */}
            <div className="order-3 space-y-4">
              {/* Date Card */}
              <Card className="border border-gray-200 bg-white/70 backdrop-blur-sm transition-colors duration-300 dark:border-slate-600/30 dark:bg-slate-800/50">
                <CardContent className="p-4 text-center md:p-6">
                  <h3 className="mb-1 text-lg font-semibold md:mb-2">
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
              <Card className="border border-gray-200 bg-white/70 backdrop-blur-sm transition-colors duration-300 dark:border-slate-600/30 dark:bg-slate-800/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                    ⭐ Kamakailang Aktibidad
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="text-center text-gray-500 max-md:text-sm dark:text-slate-400">
                      Naglo-load ng mga aktibidad...
                    </div>
                  ) : error ? (
                    <div className="text-center text-red-500 max-md:text-sm dark:text-red-400">
                      {error.message}
                    </div>
                  ) : transactions?.length === 0 ? (
                    <div className="text-center text-gray-500 max-md:text-sm dark:text-slate-400">
                      Walang kamakailang aktibidad
                    </div>
                  ) : (
                    <div className="space-y-3 overflow-y-auto lg:max-h-[320px]">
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
      </main>
    </div>
  );
}

export default HomePage;
