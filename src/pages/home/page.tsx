import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { AlertTriangle, Package, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";

import Header from "@/components/Header";
import ActivityCard from "@/components/home/ActivityCard";
import type { StatisticCardProps } from "@/components/home/StatisticCard";
import StatisticCard from "@/components/home/StatisticCard";
import VoiceRecorder from "@/components/home/VoiceRecorder";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/lib/firebase";
import type { AIPromptResponse } from "@/types/voice-command";

function HomePage() {
  const [recentCommands, setRecentCommands] = useState<AIPromptResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [itemsCount, setItemsCount] = useState<number>();
  const [soldCount, setSoldCount] = useState<number>();
  const [lowAlertCount, setLowAlertCount] = useState<number>();

  const statistics: StatisticCardProps[] = [
    {
      title: "Kabuuang Items",
      value: itemsCount,
      Icon: Package,
      variant: "total",
    },
    {
      title: "Nabenta Ngayong Araw",
      value: soldCount,
      Icon: TrendingUp,
      variant: "salesToday",
    },
    {
      title: "Mauubos Na",
      value: lowAlertCount,
      Icon: AlertTriangle,
      variant: "alert",
    },
  ];

  useEffect(() => {
    const qTransaction = query(collection(db, "transactions"), orderBy("createdAt", "desc"));
    const unsubscribeTransactions = onSnapshot(qTransaction, (snapshot) => {
      setLoading(false);
      setRecentCommands(
        snapshot.docs.map((doc) => {
          return doc.data() as AIPromptResponse;
        }),
      );
      setSoldCount(
        snapshot.docs.reduce((total, transaction) => {
          const transactionData = transaction.data() as AIPromptResponse;
          return (
            total +
            (transactionData.operation === "subtract"
              ? transactionData.items.reduce((sum, item) => sum + item.quantity, 0)
              : 0)
          );
        }, 0),
      );
    });

    const qItems = query(collection(db, "items"));
    const unsubscribeItems = onSnapshot(qItems, (snapshot) => {
      setItemsCount(snapshot.docs.filter((doc) => doc.data().quantity).length);
      setLowAlertCount(
        snapshot.docs.filter((doc) => {
          const data = doc.data();
          return data.quantity < 6 && data.quantity > 0;
        }).length,
      );
    });

    return () => {
      unsubscribeTransactions();
      unsubscribeItems();
    };
  }, []);

  return (
    <div className="relative flex min-h-screen flex-col bg-gray-50 text-gray-900 transition-colors duration-300 dark:bg-slate-950 dark:text-white">
      <Header />

      {/* Main Content - Responsive Layout */}
      <main className="flex flex-1 items-center justify-center px-6 pb-32">
        <div className="w-full max-w-7xl">
          {/* Desktop Layout - 3 Columns */}
          <div className="grid gap-4 lg:grid-cols-3 lg:gap-8">
            {/* Left Column - Stats Cards */}
            <div className="order-2 space-y-6 lg:order-1">
              <div className="grid grid-cols-3 gap-4 lg:grid-cols-1">
                {statistics.map((stat) => (
                  <StatisticCard key={stat.title} {...stat} />
                ))}
              </div>
            </div>

            {/* Middle Column - Voice Visualizer */}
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
                  {loading ? (
                    <div className="text-center text-gray-500 max-md:text-sm dark:text-slate-400">
                      Naglo-load ng mga aktibidad...
                    </div>
                  ) : recentCommands.length === 0 ? (
                    <div className="text-center text-gray-500 max-md:text-sm dark:text-slate-400">
                      Walang kamakailang aktibidad
                    </div>
                  ) : (
                    <div className="space-y-3 overflow-y-auto lg:max-h-[320px]">
                      {recentCommands.slice(0, 3).map((command, index) => (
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
