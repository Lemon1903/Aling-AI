"use client";

import { AppSidebar } from "@/components/app-sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { db } from "@/lib/firebase";
import {
  analyzeSalesDataWithCustomTransactions,
  type Transaction,
} from "@/services/sales-analysis-api";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import {
  AlertTriangle,
  Loader2,
  ShoppingCart,
  Star,
  TrendingDown,
  TrendingUp
} from "lucide-react";
import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

// // Transaction data
// const transactions = [
//   {
//     items: [
//       { name: "milk", quantity: 1, price: 56.5 },
//       { name: "bread", quantity: 1, price: 45.0 },
//     ],
//     createdAt: new Date(),
//     operation: "subtract" as const,
//   },
//   {
//     items: [
//       { name: "milk", quantity: 2, price: 55.75 },
//       { name: "eggs", quantity: 1, price: 72.0 },
//     ],
//     createdAt: new Date(),
//     operation: "add" as const,
//   },
//   {
//     items: [{ name: "bread", quantity: 3, price: 44.0 }],
//     createdAt: new Date(),
//     operation: "subtract" as const,
//   },
//   {
//     items: [{ name: "milk", quantity: 1, price: 58.0 }],
//     createdAt: new Date(),
//     operation: "add" as const,
//   },
//   {
//     items: [
//       { name: "eggs", quantity: 2, price: 70.0 },
//       { name: "butter", quantity: 1, price: 112.5 },
//     ],
//     createdAt: new Date(),
//     operation: "subtract" as const, //if it is "subtract" meaning it is sell, if "add" it is restock
//   },
// ];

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

// const salesData = calculateSalesData();

export default function InsightsPage() {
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
    try {
      console.log("Sending transactions for analysis:", transactions);
      const analysis = await analyzeSalesDataWithCustomTransactions(transactions);
      console.log("Received analysis:", analysis);
      setAiAnalysis(analysis);
    } catch (error) {
      console.error("Failed to load AI analysis:", error);
      setAnalysisError(error instanceof Error ? error.message : "Failed to analyze sales data");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <div className="ml-0 min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 md:ml-44">
          <header className="border-b border-orange-100 bg-white/80 p-4 backdrop-blur-sm">
            <div className="flex items-center gap-4">
              <SidebarTrigger />
              <div>
                <h1 className="text-2xl font-bold text-orange-800">AI Insights</h1>
                <p className="text-sm text-orange-600">Mga Payo at Analytics</p>
              </div>
            </div>
          </header>

          <main className="space-y-6 p-4">
            {/* Loading State */}
            {isLoading && (
              <Card className="border-blue-200 bg-blue-50">
                <CardContent className="p-8 text-center">
                  <Loader2 className="mx-auto mb-4 h-8 w-8 animate-spin text-blue-500" />
                  <div className="mb-2 text-lg font-semibold text-blue-800">
                    Analyzing Your Sales Data...
                  </div>
                  <div className="text-sm text-blue-600">
                    AI is processing your transactions to provide insights
                  </div>
                </CardContent>
              </Card>
            )}

            {/* AI Analysis Section */}
            {analysisError && (
              <Card className="border-red-200 bg-red-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-red-800">
                    <AlertTriangle className="h-5 w-5" />
                    Analysis Error
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-3 text-red-700">{analysisError}</p>
                  {/* <Button
                    onClick={loadAiAnalysis}
                    disabled={isLoading}
                    className="bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      "Retry Analysis"
                    )}
                  </Button> */}
                </CardContent>
              </Card>
            )}

            {/* Sales Chart */}
            <Card className="border-orange-200 bg-white/70 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-orange-800">
                  <BarChart className="h-5 w-5" />
                  Pinaka-mabentang Produkto (Ngayong Linggo)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={salesData.products}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip
                        formatter={(value, name) => [
                          name === "sales" ? `${value} pcs` : `₱${value}`,
                          name === "sales" ? "Nabenta" : "Kita",
                        ]}
                      />
                      <Bar dataKey="sales" fill="#f97316" name="sales" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {aiAnalysis &&
              aiAnalysis.lowPerforming &&
              Array.isArray(aiAnalysis.lowPerforming) &&
              aiAnalysis.lowPerforming.length > 0 && (
                <Card className="border-orange-200 bg-gradient-to-r from-orange-100 to-red-100">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-orange-800">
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
                          className="rounded-lg border border-orange-200 bg-white p-4"
                        >
                          <div className="mb-3 flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-orange-800">
                              #{index + 1}: {product.product}
                            </h3>
                            <Badge className="bg-red-100 text-red-800">
                              {product.totalSales} units sold
                            </Badge>
                          </div>

                          <div className="space-y-3">
                            <div>
                              <h4 className="mb-1 font-medium text-gray-800">Market Insight</h4>
                              <p className="text-sm text-gray-700">{product.insight}</p>
                            </div>

                            <div>
                              <h4 className="mb-1 font-medium text-gray-800">Suggested Strategy</h4>
                              <p className="text-sm text-gray-700">{product.suggestedStrategy}</p>
                            </div>

                            <div>
                              <h4 className="mb-1 font-medium text-gray-800">Bundle Opportunity</h4>
                              <p className="rounded border border-blue-200 bg-blue-50 p-2 text-sm text-gray-700">
                                {product.possibleBundle}
                              </p>
                            </div>

                            <div>
                              <h4 className="mb-2 font-medium text-gray-800">
                                Marketing Action Plan
                              </h4>
                              <div className="max-h-32 space-y-2 overflow-y-auto">
                                {Array.isArray(product.howToMarket) ? (
                                  product.howToMarket.map((step: string, stepIndex: number) => (
                                    <div key={stepIndex} className="flex items-start gap-2">
                                      <div className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-orange-500 text-xs font-bold text-white">
                                        {stepIndex + 1}
                                      </div>
                                      <p className="text-sm text-gray-700">{step}</p>
                                    </div>
                                  ))
                                ) : (
                                  <p className="rounded bg-gray-50 p-2 text-sm text-gray-700">
                                    {product.howToMarket || "No marketing steps provided"}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="mt-4 border-t border-orange-200 pt-3">
                            <Button className="bg-orange-600 text-white hover:bg-orange-700">
                              Implement Strategy for {product.product}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

            {/* Top and Bottom Performers */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Card className="border-green-200 bg-green-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-green-800">
                    <TrendingUp className="h-5 w-5" />
                    Top Performers
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {salesData.products.slice(0, 3).map((item, index) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between rounded-lg bg-white p-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500 text-sm font-bold text-white">
                          {index + 1}
                        </div>
                        <span className="font-medium text-green-800">{item.name}</span>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-green-800">{item.sales} pcs</p>
                        <p className="text-sm text-green-600">₱{item.revenue}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="border-red-200 bg-red-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-red-800">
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
                        className="flex items-center justify-between rounded-lg bg-white p-3"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-sm font-bold text-white">
                            {index + 1}
                          </div>
                          <span className="font-medium text-red-800">{item.name}</span>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-red-800">{item.sales} pcs</p>
                          <p className="text-sm text-red-600">₱{item.revenue}</p>
                        </div>
                      </div>
                    ))}
                </CardContent>
              </Card>
            </div>

            {/* Inventory Turnover Analysis */}
            <Card className="border-indigo-200 bg-indigo-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-indigo-800">
                  <TrendingUp className="h-5 w-5" />
                  Inventory Turnover Analysis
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
                        <p className="mb-3 text-sm text-indigo-700">
                          Turnover ratio shows how much of restocked inventory was sold
                          (Sold/Restocked * 100%)
                        </p>
                        {turnoverData.map((item, index) => (
                          <div
                            key={item?.name}
                            className="flex items-center justify-between rounded-lg border border-indigo-100 bg-white p-3"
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
                                <span className="font-medium text-indigo-800">{item?.name}</span>
                                <div className="text-xs text-indigo-600">{item?.status}</div>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-indigo-800">
                                {item?.turnoverRatio}%
                              </p>
                              <p className="text-xs text-indigo-600">
                                {item?.sold} sold / {item?.restocked} restocked
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-4 text-center">
                        <p className="text-indigo-600">
                          No products with both sales and restock data found
                        </p>
                      </div>
                    );
                  })()}
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats Summary */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Card className="border-blue-200 bg-blue-50">
                <CardContent className="p-4 text-center">
                  <TrendingUp className="mx-auto mb-2 h-8 w-8 text-blue-500" />
                  <div className="text-2xl font-bold text-blue-800">
                    ₱{salesData.summary.totalRevenue.toFixed(2)}
                  </div>
                  <div className="text-sm text-blue-600">Total Sales Revenue</div>
                </CardContent>
              </Card>

              <Card className="border-green-200 bg-green-50">
                <CardContent className="p-4 text-center">
                  <ShoppingCart className="mx-auto mb-2 h-8 w-8 text-green-500" />
                  <div className="text-2xl font-bold text-green-800">
                    {salesData.summary.totalItems}
                  </div>
                  <div className="text-sm text-green-600">Total Items Sold</div>
                </CardContent>
              </Card>

              <Card className="border-yellow-200 bg-yellow-50">
                <CardContent className="p-4 text-center">
                  <Star className="mx-auto mb-2 h-8 w-8 text-yellow-500" />
                  <div className="text-2xl font-bold text-yellow-800">
                    {salesData.summary.salesTransactions}
                  </div>
                  <div className="text-sm text-yellow-600">Sales Transactions</div>
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
