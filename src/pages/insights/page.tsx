"use client";

import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { useEffect, useState } from "react";

import Header from "@/components/Header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTheme } from "@/contexts/theme-context";
import { useLiveMode } from "@/contexts/live/hooks";
import { db } from "@/lib/firebase";
import { cn } from "@/lib/utils";
import Live from "@/pages/insights/live";
import Main from "@/pages/insights/main";
import { type Transaction } from "@/services/sales-analysis-api";

// Calculate comprehensive sales data from transactions
const calculateSalesData = (transactions: Transaction[]) => {
  const salesMap: { [key: string]: { sales: number; revenue: number } } = {};
  const stockMap: { [key: string]: { restocked: number; cost: number } } = {};
  let totalRevenue = 0;
  let totalItems = 0;
  let salesTransactions = 0;
  let totalRestocked = 0;
  let totalRestockCost = 0;
  let restockTransactions = 0;

  transactions.forEach((transaction) => {
    if (transaction.operation === "subtract") {
      // Sales transactions
      salesTransactions++;
      transaction.items.forEach((item) => {
        if (!salesMap[item.name]) {
          salesMap[item.name] = { sales: 0, revenue: 0 };
        }
        salesMap[item.name].sales += item.quantity;
        salesMap[item.name].revenue += item.quantity * item.price;
        totalItems += item.quantity;
        totalRevenue += item.quantity * item.price;
      });
    } else {
      // Restock transactions
      restockTransactions++;
      transaction.items.forEach((item) => {
        if (!stockMap[item.name]) {
          stockMap[item.name] = { restocked: 0, cost: 0 };
        }
        stockMap[item.name].restocked += item.quantity;
        stockMap[item.name].cost += item.quantity * item.price;
        totalRestocked += item.quantity;
        totalRestockCost += item.quantity * item.price;
      });
    }
  });

  const productData = Object.entries(salesMap)
    .map(([name, data]) => ({
      name,
      sales: data.sales,
      revenue: Math.round(data.revenue * 100) / 100,
    }))
    .sort((a, b) => b.sales - a.sales);

  const stockData = Object.entries(stockMap)
    .map(([name, data]) => ({
      name,
      restocked: data.restocked,
      cost: Math.round(data.cost * 100) / 100,
    }))
    .sort((a, b) => b.restocked - a.restocked);

  return {
    products: productData,
    stock: stockData,
    summary: {
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalItems,
      salesTransactions,
      totalRestocked,
      totalRestockCost: Math.round(totalRestockCost * 100) / 100,
      restockTransactions,
    },
  };
};

function InsightsPage() {
  const { isLive, setIsLive } = useLiveMode();
  const { theme } = useTheme();
  const [aiAnalysis, setAiAnalysis] = useState<{
    lowPerforming: {
      product: string;
      totalSales: number;
      insight: string;
      suggestedStrategy: string;
      possibleBundle: string;
      howToMarket: string[] | string;
    }[];
  } | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const salesData = calculateSalesData(transactions);

  // Load AI analysis on component mount
  useEffect(() => {
    const q = query(collection(db, "transactions"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const transactions = snapshot.docs.map((doc) => doc.data() as Transaction);
      setTransactions(transactions);
      loadAiAnalysis(transactions);
    });
    return () => unsubscribe();
  }, []);

  const loadAiAnalysis = async (_transactions: Transaction[]) => {
    setIsLoading(true);
    setAnalysisError(null);
    // try {
    //   console.log("Sending transactions for analysis:", transactions);
    //   const analysis = await analyzeSalesDataWithCustomTransactions(transactions);
    //   console.log("Received analysis:", analysis);
    //   setAiAnalysis(analysis);
    // } catch (error) {
    //   console.error("Failed to load AI analysis:", error);
    //   setAnalysisError(error instanceof Error ? error.message : "Failed to analyze sales data");
    // } finally {
    //   setIsLoading(false);
    // }
  };

  const handleRetryAnalysis = () => {
    loadAiAnalysis(transactions);
  };

  return (
    <div
      className={`mb-36 min-h-screen ${
        theme === "dark" ? "bg-background" : "bg-gradient-to-br from-gray-50 to-white"
      }`}
    >
      <Header />

      {/* Live Mode Banner */}
      <div className="pointer-events-none fixed top-0 left-0 z-50 flex w-full justify-center">
        <div
          className={cn(
            "pointer-events-auto mt-2 rounded-lg bg-gray-300 px-4 py-2 font-semibold text-gray-700 shadow-lg transition-all duration-300",
            isLive && "bg-green-600 text-white",
          )}
        >
          Live Mode: {isLive ? "ON" : "OFF"}
          <button
            className="ml-4 rounded border border-white/30 px-3 py-1 text-xs font-bold text-inherit transition-all duration-200 hover:scale-105"
            onClick={() => setIsLive(!isLive)}
          >
            Toggle
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-4 pt-12 pb-8">
        <div className="space-y-6">
          <Tabs defaultValue="overall" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="overall">Overall Insights</TabsTrigger>
              <TabsTrigger
                value="live"
                className={isLive ? "bg-gradient-to-r from-red-500 to-orange-500 text-white" : ""}
              >
                Live Insights
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overall" className="mt-6">
              <Main
                theme={theme}
                salesData={salesData}
                isLoading={isLoading}
                analysisError={analysisError}
                aiAnalysis={aiAnalysis}
                onRetryAnalysis={handleRetryAnalysis}
              />
            </TabsContent>

            <TabsContent value="live" className="mt-6">
              <Live theme={theme} />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}

export default InsightsPage;
