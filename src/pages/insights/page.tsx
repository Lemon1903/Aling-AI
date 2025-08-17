"use client";

import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import {
  AlertTriangle,
  Loader2,
  ShoppingCart,
  Star,
  TrendingDown,
  TrendingUp,
  BarChart,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import Header from "@/components/Header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTheme } from "@/contexts/theme-context";
import { useLiveMode } from "@/contexts/live/hooks";
import { db } from "@/lib/firebase";
import { LiveInsightsContent } from "../../components/insights/LiveInsightsContent";
import {
  // analyzeSalesDataWithCustomTransactions,
  type Transaction,
} from "@/services/sales-analysis-api";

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

export default function InsightsPage() {
  const { isLive, setIsLive } = useLiveMode();
  const { theme } = useTheme();
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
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

  const loadAiAnalysis = async (transactions: Transaction[]) => {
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

            <TabsContent value="overall" className="mt-6 space-y-6">
              {/* Quick Stats Summary */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Card
                  className={`${
                    theme === "dark" ? "border-slate-700 bg-slate-800" : "border-gray-200 bg-white"
                  }`}
                >
                  <CardContent className="p-4 text-center">
                    <TrendingUp
                      className={`h-8 w-8 ${
                        theme === "dark" ? "text-blue-400" : "text-blue-600"
                      } mx-auto mb-2`}
                    />
                    <div
                      className={`text-2xl font-bold ${
                        theme === "dark" ? "text-blue-300" : "text-blue-700"
                      }`}
                    >
                      ₱{salesData.summary.totalRevenue.toFixed(2)}
                    </div>
                    <div
                      className={`text-sm ${theme === "dark" ? "text-blue-400" : "text-blue-600"}`}
                    >
                      Kabuuang Kita
                    </div>
                  </CardContent>
                </Card>

                <Card
                  className={`${
                    theme === "dark" ? "border-slate-700 bg-slate-800" : "border-gray-200 bg-white"
                  }`}
                >
                  <CardContent className="p-4 text-center">
                    <ShoppingCart
                      className={`h-8 w-8 ${
                        theme === "dark" ? "text-green-400" : "text-green-600"
                      } mx-auto mb-2`}
                    />
                    <div
                      className={`text-2xl font-bold ${
                        theme === "dark" ? "text-green-300" : "text-green-700"
                      }`}
                    >
                      {salesData.summary.totalItems}
                    </div>
                    <div
                      className={`text-sm ${theme === "dark" ? "text-green-400" : "text-green-600"}`}
                    >
                      Kabuuang Nakita
                    </div>
                  </CardContent>
                </Card>

                <Card
                  className={`${
                    theme === "dark" ? "border-slate-700 bg-slate-800" : "border-gray-200 bg-white"
                  }`}
                >
                  <CardContent className="p-4 text-center">
                    <Star
                      className={`h-8 w-8 ${
                        theme === "dark" ? "text-yellow-400" : "text-yellow-600"
                      } mx-auto mb-2`}
                    />
                    <div
                      className={`text-2xl font-bold ${
                        theme === "dark" ? "text-yellow-300" : "text-yellow-700"
                      }`}
                    >
                      {salesData.summary.salesTransactions}
                    </div>
                    <div
                      className={`text-sm ${theme === "dark" ? "text-yellow-400" : "text-yellow-600"}`}
                    >
                      Mga Benta Ngayon
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sales Chart */}
              <Card
                className={`border backdrop-blur-sm ${
                  theme === "dark"
                    ? "border-slate-700 bg-slate-800/70"
                    : "border-gray-200 bg-white/70"
                }`}
              >
                <CardHeader>
                  <CardTitle
                    className={`flex items-center gap-2 ${
                      theme === "dark" ? "text-white" : "text-gray-800"
                    }`}
                  >
                    <BarChart className="h-5 w-5" />
                    Pinaka-mabentang Produkto (Ngayong Linggo)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsBarChart data={salesData.products}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip
                          formatter={(value, name) => [
                            name === "sales" ? `${value} pcs` : `₱${value}`,
                            name === "sales" ? "Nabenta" : "Kita",
                          ]}
                        />
                        <Bar
                          dataKey="sales"
                          fill={theme === "dark" ? "#06b6d4" : "#8b5cf6"}
                          name="sales"
                        />
                      </RechartsBarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Loading State */}
              {isLoading && (
                <Card
                  className={`border ${
                    theme === "dark"
                      ? "border-slate-700 bg-slate-800/50"
                      : "border-gray-200 bg-white"
                  }`}
                >
                  <CardContent className="p-8 text-center">
                    <Loader2
                      className={`mx-auto mb-4 h-8 w-8 animate-spin ${
                        theme === "dark" ? "text-cyan-400" : "text-purple-500"
                      }`}
                    />
                    <div
                      className={`mb-2 text-lg font-semibold ${
                        theme === "dark" ? "text-white" : "text-gray-800"
                      }`}
                    >
                      Analyzing Your Sales Data...
                    </div>
                    <div
                      className={`text-sm ${theme === "dark" ? "text-slate-400" : "text-gray-600"}`}
                    >
                      AI is processing your transactions to provide insights
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* AI Analysis Section */}
              {analysisError && (
                <Card
                  className={`border ${
                    theme === "dark" ? "border-red-800 bg-red-900/20" : "border-red-200 bg-red-50"
                  }`}
                >
                  <CardHeader>
                    <CardTitle
                      className={`flex items-center gap-2 ${
                        theme === "dark" ? "text-red-400" : "text-red-800"
                      }`}
                    >
                      <AlertTriangle className="h-5 w-5" />
                      Analysis Error
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className={`mb-3 ${theme === "dark" ? "text-red-300" : "text-red-700"}`}>
                      {analysisError}
                    </p>
                    <Button
                      onClick={() => loadAiAnalysis(transactions)}
                      disabled={isLoading}
                      className={`text-white disabled:opacity-50 ${
                        theme === "dark"
                          ? "bg-red-700 hover:bg-red-600"
                          : "bg-red-600 hover:bg-red-700"
                      }`}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Analyzing...
                        </>
                      ) : (
                        "Retry Analysis"
                      )}
                    </Button>
                  </CardContent>
                </Card>
              )}

              {aiAnalysis &&
                aiAnalysis.lowPerforming &&
                Array.isArray(aiAnalysis.lowPerforming) &&
                aiAnalysis.lowPerforming.length > 0 && (
                  <Card
                    className={`border ${
                      theme === "dark"
                        ? "border-slate-700 bg-gradient-to-r from-slate-800 to-slate-900"
                        : "border-gray-200 bg-gradient-to-r from-gray-50 to-white"
                    }`}
                  >
                    <CardHeader>
                      <CardTitle
                        className={`flex items-center gap-2 ${
                          theme === "dark" ? "text-white" : "text-gray-800"
                        }`}
                      >
                        <AlertTriangle className="h-5 w-5" />
                        AI Strategic Analysis: Low-Performing Products (
                        {aiAnalysis.lowPerforming.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="max-h-96 space-y-4 overflow-y-auto pr-2">
                        {aiAnalysis.lowPerforming.map((product: any, index: number) => (
                          <div
                            key={index}
                            className={`rounded-lg border p-4 ${
                              theme === "dark"
                                ? "border-slate-600 bg-slate-700"
                                : "border-gray-200 bg-white"
                            }`}
                          >
                            <div className="mb-3 flex items-center justify-between">
                              <h3
                                className={`text-lg font-semibold ${
                                  theme === "dark" ? "text-white" : "text-gray-800"
                                }`}
                              >
                                #{index + 1}: {product.product}
                              </h3>
                              <Badge
                                className={`${
                                  theme === "dark"
                                    ? "bg-red-900/50 text-red-300"
                                    : "bg-red-100 text-red-800"
                                }`}
                              >
                                {product.totalSales} units sold
                              </Badge>
                            </div>

                            <div className="space-y-3">
                              <div>
                                <h4
                                  className={`mb-1 font-medium ${
                                    theme === "dark" ? "text-gray-300" : "text-gray-800"
                                  }`}
                                >
                                  Market Insight
                                </h4>
                                <p
                                  className={`text-sm ${
                                    theme === "dark" ? "text-gray-400" : "text-gray-700"
                                  }`}
                                >
                                  {product.insight}
                                </p>
                              </div>

                              <div>
                                <h4
                                  className={`mb-1 font-medium ${
                                    theme === "dark" ? "text-gray-300" : "text-gray-800"
                                  }`}
                                >
                                  Suggested Strategy
                                </h4>
                                <p
                                  className={`text-sm ${
                                    theme === "dark" ? "text-gray-400" : "text-gray-700"
                                  }`}
                                >
                                  {product.suggestedStrategy}
                                </p>
                              </div>

                              <div>
                                <h4
                                  className={`mb-1 font-medium ${
                                    theme === "dark" ? "text-gray-300" : "text-gray-800"
                                  }`}
                                >
                                  Bundle Opportunity
                                </h4>
                                <p
                                  className={`rounded border p-2 text-sm ${
                                    theme === "dark"
                                      ? "border-blue-800 bg-blue-900/30 text-blue-300"
                                      : "border-blue-200 bg-blue-50 text-gray-700"
                                  }`}
                                >
                                  {product.possibleBundle}
                                </p>
                              </div>

                              <div>
                                <h4
                                  className={`mb-2 font-medium ${
                                    theme === "dark" ? "text-gray-300" : "text-gray-800"
                                  }`}
                                >
                                  Marketing Action Plan
                                </h4>
                                <div className="max-h-36 space-y-2">
                                  {Array.isArray(product.howToMarket) ? (
                                    product.howToMarket.map((step: string, stepIndex: number) => (
                                      <div key={stepIndex} className="flex items-start gap-2">
                                        <div
                                          className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
                                            theme === "dark" ? "bg-cyan-500" : "bg-purple-500"
                                          }`}
                                        >
                                          {stepIndex + 1}
                                        </div>
                                        <p
                                          className={`text-sm ${
                                            theme === "dark" ? "text-gray-400" : "text-gray-700"
                                          }`}
                                        >
                                          {step}
                                        </p>
                                      </div>
                                    ))
                                  ) : (
                                    <p
                                      className={`rounded p-2 text-sm ${
                                        theme === "dark"
                                          ? "bg-slate-800 text-gray-400"
                                          : "bg-gray-50 text-gray-700"
                                      }`}
                                    >
                                      {product.howToMarket || "No marketing steps provided"}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

              {/* Top and Bottom Performers */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Card
                  className={`border ${
                    theme === "dark"
                      ? "border-green-800 bg-green-900/20"
                      : "border-green-200 bg-green-50"
                  }`}
                >
                  <CardHeader>
                    <CardTitle
                      className={`flex items-center gap-2 ${
                        theme === "dark" ? "text-green-400" : "text-green-800"
                      }`}
                    >
                      <TrendingUp className="h-5 w-5" />
                      Patok na Paninda
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {salesData.products.slice(0, 3).map((item, index) => (
                      <div
                        key={item.name}
                        className={`flex items-center justify-between rounded-lg p-3 ${
                          theme === "dark" ? "bg-slate-700" : "bg-white"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500 text-sm font-bold text-white">
                            {index + 1}
                          </div>
                          <span
                            className={`font-medium ${
                              theme === "dark" ? "text-green-300" : "text-green-800"
                            }`}
                          >
                            {item.name}
                          </span>
                        </div>
                        <div className="text-right">
                          <p
                            className={`font-semibold ${
                              theme === "dark" ? "text-green-300" : "text-green-800"
                            }`}
                          >
                            {item.sales} pcs
                          </p>
                          <p
                            className={`text-sm ${
                              theme === "dark" ? "text-green-500" : "text-green-600"
                            }`}
                          >
                            ₱{item.revenue}
                          </p>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card
                  className={`border ${
                    theme === "dark" ? "border-red-800 bg-red-900/20" : "border-red-200 bg-red-50"
                  }`}
                >
                  <CardHeader>
                    <CardTitle
                      className={`flex items-center gap-2 ${
                        theme === "dark" ? "text-red-400" : "text-red-800"
                      }`}
                    >
                      <TrendingDown className="h-5 w-5" />
                      Mabagal na Benta
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {salesData.products
                      .slice(-3)
                      .reverse()
                      .map((item, index) => (
                        <div
                          key={item.name}
                          className={`flex items-center justify-between rounded-lg p-3 ${
                            theme === "dark" ? "bg-slate-700" : "bg-white"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-sm font-bold text-white">
                              {index + 1}
                            </div>
                            <span
                              className={`font-medium ${
                                theme === "dark" ? "text-red-300" : "text-red-800"
                              }`}
                            >
                              {item.name}
                            </span>
                          </div>
                          <div className="text-right">
                            <p
                              className={`font-semibold ${
                                theme === "dark" ? "text-red-300" : "text-red-800"
                              }`}
                            >
                              {item.sales} pcs
                            </p>
                            <p
                              className={`text-sm ${theme === "dark" ? "text-red-500" : "text-red-600"}`}
                            >
                              ₱{item.revenue}
                            </p>
                          </div>
                        </div>
                      ))}
                  </CardContent>
                </Card>
              </div>

              {/* Inventory Turnover Analysis */}
              <Card
                className={`${
                  theme === "dark" ? "border-slate-700 bg-slate-800" : "border-gray-200 bg-white"
                }`}
              >
                <CardHeader>
                  <CardTitle
                    className={`${
                      theme === "dark" ? "text-indigo-300" : "text-indigo-600"
                    } flex items-center gap-2`}
                  >
                    <TrendingUp className="h-5 w-5" />
                    Galaw ng Paninda
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {(() => {
                      // Calculate inventory turnover for products that have both sales and stock data
                      const turnoverData = salesData.products
                        .map((product) => {
                          const stockItem = salesData.stock.find(
                            (stock) => stock.name === product.name,
                          );
                          if (stockItem) {
                            const turnoverRatio =
                              stockItem.restocked > 0
                                ? (product.sales / stockItem.restocked) * 100
                                : 0;
                            return {
                              name: product.name,
                              sold: product.sales,
                              restocked: stockItem.restocked,
                              turnoverRatio: Math.round(turnoverRatio * 100) / 100,
                              status:
                                turnoverRatio > 80
                                  ? "High Turnover"
                                  : turnoverRatio > 50
                                    ? "Medium Turnover"
                                    : "Low Turnover",
                            };
                          }
                          return null;
                        })
                        .filter(Boolean)
                        .sort((a, b) => (b?.turnoverRatio || 0) - (a?.turnoverRatio || 0));

                      return turnoverData.length > 0 ? (
                        <div className="space-y-3">
                          <p
                            className={`${
                              theme === "dark" ? "text-indigo-400" : "text-indigo-600"
                            } mb-3 text-sm`}
                          >
                            Turnover ratio shows how much of restocked inventory was sold
                            (Sold/Restocked * 100%)
                          </p>
                          {turnoverData.map((item, index) => (
                            <div
                              key={item?.name}
                              className={`flex items-center justify-between p-3 ${
                                theme === "dark"
                                  ? "border-slate-600 bg-slate-700"
                                  : "border-gray-200 bg-gray-50"
                              } rounded-lg border`}
                            >
                              <div className="flex items-center gap-3">
                                <div
                                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white ${
                                    item?.status === "High Turnover"
                                      ? "bg-green-500"
                                      : item?.status === "Medium Turnover"
                                        ? "bg-yellow-500"
                                        : "bg-red-500"
                                  }`}
                                >
                                  {index + 1}
                                </div>
                                <div>
                                  <span
                                    className={`font-medium ${
                                      theme === "dark" ? "text-indigo-300" : "text-indigo-600"
                                    }`}
                                  >
                                    {item?.name}
                                  </span>
                                  <div
                                    className={`text-xs ${
                                      theme === "dark" ? "text-indigo-400" : "text-indigo-500"
                                    }`}
                                  >
                                    {item?.status}
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                <p
                                  className={`font-semibold ${
                                    theme === "dark" ? "text-indigo-300" : "text-indigo-600"
                                  }`}
                                >
                                  {item?.turnoverRatio}%
                                </p>
                                <p
                                  className={`text-xs ${
                                    theme === "dark" ? "text-indigo-400" : "text-indigo-500"
                                  }`}
                                >
                                  {item?.sold} sold / {item?.restocked} restocked
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="py-4 text-center">
                          <p
                            className={`${theme === "dark" ? "text-indigo-400" : "text-indigo-500"}`}
                          >
                            No products with both sales and restock data found
                          </p>
                        </div>
                      );
                    })()}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="live" className="mt-6 space-y-6">
              <LiveInsightsContent theme={theme} />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
