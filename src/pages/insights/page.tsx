"use client";

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { TrendingUp, TrendingDown, Lightbulb, ShoppingCart, Star, AlertTriangle, Loader2 } from 'lucide-react'
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { useTheme } from "@/contexts/theme-context"
import { analyzeSalesDataWithCustomTransactions } from "@/services/sales-analysis-api"
import { MiniThemeToggle } from "@/components/mini-theme-toggle"
import { type Transaction } from '@/services/sales-analysis-api';
import { db } from "@/lib/firebase";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";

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
  const { theme } = useTheme()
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
        <div className={`min-h-screen mb-36 ${
          theme === 'dark'
            ? 'bg-gradient-to-br from-slate-900 to-slate-800'
            : 'bg-gradient-to-br from-gray-50 to-white'
        }`}>
          <header className={`backdrop-blur-sm border-b p-4 ${
            theme === 'dark'
              ? 'bg-slate-800/80 border-slate-700'
              : 'bg-white/80 border-gray-200'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <SidebarTrigger />
                <div>
                  <h1 className={`text-2xl font-bold ${
                    theme === 'dark' ? 'text-white' : 'text-gray-800'
                  }`}>AI Insights</h1>
                  <p className={`text-sm ${
                    theme === 'dark' ? 'text-slate-400' : 'text-gray-600'
                  }`}>Mga Payo at Analytics</p>
                </div>
              </div>
              <div className={`ml-2 pl-2 border-l border-opacity-30 ${
            theme === 'dark' ? 'border-cyan-400' : 'border-purple-400'
          }`}>
            <MiniThemeToggle />
          </div>
            </div>
          </header>

          <main className="space-y-6 p-4">
            {/* Loading State */}
            {isLoading && (
              <Card className={`border ${
                theme === 'dark'
                  ? 'bg-slate-800/50 border-slate-700'
                  : 'bg-white border-gray-200'
              }`}>
                <CardContent className="p-8 text-center">
                  <Loader2 className={`h-8 w-8 mx-auto mb-4 animate-spin ${
                    theme === 'dark' ? 'text-cyan-400' : 'text-purple-500'
                  }`} />
                  <div className={`text-lg font-semibold mb-2 ${
                    theme === 'dark' ? 'text-white' : 'text-gray-800'
                  }`}>
                    Analyzing Your Sales Data...
                  </div>
                  <div className={`text-sm ${
                    theme === 'dark' ? 'text-slate-400' : 'text-gray-600'
                  }`}>
                    AI is processing your transactions to provide insights
                  </div>
                </CardContent>
              </Card>
            )}

            {/* AI Analysis Section */}
            {analysisError && (
              <Card className={`border ${
                theme === 'dark'
                  ? 'bg-red-900/20 border-red-800'
                  : 'bg-red-50 border-red-200'
              }`}>
                <CardHeader>
                  <CardTitle className={`flex items-center gap-2 ${
                    theme === 'dark' ? 'text-red-400' : 'text-red-800'
                  }`}>
                    <AlertTriangle className="h-5 w-5" />
                    Analysis Error
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className={`mb-3 ${
                    theme === 'dark' ? 'text-red-300' : 'text-red-700'
                  }`}>{analysisError}</p>
                  <Button 
                    onClick={loadAiAnalysis}
                    disabled={isLoading}
                    className={`text-white disabled:opacity-50 ${
                      theme === 'dark'
                        ? 'bg-red-700 hover:bg-red-600'
                        : 'bg-red-600 hover:bg-red-700'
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

            {/* Sales Chart */}
            <Card className={`backdrop-blur-sm border ${
              theme === 'dark'
                ? 'bg-slate-800/70 border-slate-700'
                : 'bg-white/70 border-gray-200'
            }`}>
              <CardHeader>
                <CardTitle className={`flex items-center gap-2 ${
                  theme === 'dark' ? 'text-white' : 'text-gray-800'
                }`}>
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
                      <Bar dataKey="sales" fill={theme === 'dark' ? '#06b6d4' : '#8b5cf6'} name="sales" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {aiAnalysis && aiAnalysis.lowPerforming && Array.isArray(aiAnalysis.lowPerforming) && aiAnalysis.lowPerforming.length > 0 && (
              <Card className={`border ${
                theme === 'dark'
                  ? 'bg-gradient-to-r from-slate-800 to-slate-900 border-slate-700'
                  : 'bg-gradient-to-r from-gray-50 to-white border-gray-200'
              }`}>
                <CardHeader>
                  <CardTitle className={`flex items-center gap-2 ${
                    theme === 'dark' ? 'text-white' : 'text-gray-800'
                  }`}>
                    <AlertTriangle className="h-5 w-5" />
                    AI Strategic Analysis: Low-Performing Products ({aiAnalysis.lowPerforming.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="max-h-96 overflow-y-auto space-y-4 pr-2">
                    {aiAnalysis.lowPerforming.map((product: any, index: number) => (
                      <div key={index} className={`p-4 rounded-lg border ${
                        theme === 'dark'
                          ? 'bg-slate-700 border-slate-600'
                          : 'bg-white border-gray-200'
                      }`}>
                        <div className="flex items-center justify-between mb-3">
                          <h3 className={`text-lg font-semibold ${
                            theme === 'dark' ? 'text-white' : 'text-gray-800'
                          }`}>
                            #{index + 1}: {product.product}
                          </h3>
                          <Badge className={`${
                            theme === 'dark'
                              ? 'bg-red-900/50 text-red-300'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {product.totalSales} units sold
                          </Badge>
                        </div>
                        
                        <div className="space-y-3">
                          <div>
                            <h4 className={`font-medium mb-1 ${
                              theme === 'dark' ? 'text-gray-300' : 'text-gray-800'
                            }`}>Market Insight</h4>
                            <p className={`text-sm ${
                              theme === 'dark' ? 'text-gray-400' : 'text-gray-700'
                            }`}>{product.insight}</p>
                          </div>
                          
                          <div>
                            <h4 className={`font-medium mb-1 ${
                              theme === 'dark' ? 'text-gray-300' : 'text-gray-800'
                            }`}>Suggested Strategy</h4>
                            <p className={`text-sm ${
                              theme === 'dark' ? 'text-gray-400' : 'text-gray-700'
                            }`}>{product.suggestedStrategy}</p>
                          </div>
                          
                          <div>
                            <h4 className={`font-medium mb-1 ${
                              theme === 'dark' ? 'text-gray-300' : 'text-gray-800'
                            }`}>Bundle Opportunity</h4>
                            <p className={`text-sm p-2 rounded border ${
                              theme === 'dark'
                                ? 'bg-blue-900/30 text-blue-300 border-blue-800'
                                : 'bg-blue-50 text-gray-700 border-blue-200'
                            }`}>
                              {product.possibleBundle}
                            </p>
                          </div>
                          
                          <div>
                            <h4 className={`font-medium mb-2 ${
                              theme === 'dark' ? 'text-gray-300' : 'text-gray-800'
                            }`}>Marketing Action Plan</h4>
                            <div className="space-y-2 max-h-36">
                              {Array.isArray(product.howToMarket) ? (
                                product.howToMarket.map((step: string, stepIndex: number) => (
                                  <div key={stepIndex} className="flex items-start gap-2">
                                    <div className={`rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold mt-0.5 flex-shrink-0 text-white ${
                                      theme === 'dark' ? 'bg-cyan-500' : 'bg-purple-500'
                                    }`}>
                                      {stepIndex + 1}
                                    </div>
                                    <p className={`text-sm ${
                                      theme === 'dark' ? 'text-gray-400' : 'text-gray-700'
                                    }`}>{step}</p>
                                  </div>
                                ))
                              ) : (
                                <p className={`text-sm p-2 rounded ${
                                  theme === 'dark'
                                    ? 'text-gray-400 bg-slate-800'
                                    : 'text-gray-700 bg-gray-50'
                                }`}>
                                  {product.howToMarket || 'No marketing steps provided'}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        <div className={`mt-4 pt-3 border-t ${
                          theme === 'dark' ? 'border-slate-600' : 'border-gray-200'
                        }`}>
                          <Button className={`text-white ${
                            theme === 'dark'
                              ? 'bg-cyan-600 hover:bg-cyan-700'
                              : 'bg-purple-600 hover:bg-purple-700'
                          }`}>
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className={`border ${
                theme === 'dark'
                  ? 'bg-green-900/20 border-green-800'
                  : 'bg-green-50 border-green-200'
              }`}>
                <CardHeader>
                  <CardTitle className={`flex items-center gap-2 ${
                    theme === 'dark' ? 'text-green-400' : 'text-green-800'
                  }`}>
                    <TrendingUp className="h-5 w-5" />
                    Top Performers
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {salesData.products.slice(0, 3).map((item, index) => (
                    <div key={item.name} className={`flex items-center justify-between p-3 rounded-lg ${
                      theme === 'dark' ? 'bg-slate-700' : 'bg-white'
                    }`}>
                      <div className="flex items-center gap-3">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500 text-sm font-bold text-white">
                          {index + 1}
                        </div>
                        <span className={`font-medium ${
                          theme === 'dark' ? 'text-green-300' : 'text-green-800'
                        }`}>{item.name}</span>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold ${
                          theme === 'dark' ? 'text-green-300' : 'text-green-800'
                        }`}>{item.sales} pcs</p>
                        <p className={`text-sm ${
                          theme === 'dark' ? 'text-green-500' : 'text-green-600'
                        }`}>₱{item.revenue}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className={`border ${
                theme === 'dark'
                  ? 'bg-red-900/20 border-red-800'
                  : 'bg-red-50 border-red-200'
              }`}>
                <CardHeader>
                  <CardTitle className={`flex items-center gap-2 ${
                    theme === 'dark' ? 'text-red-400' : 'text-red-800'
                  }`}>
                    <TrendingDown className="h-5 w-5" />
                    Mabagal na Benta
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {salesData.products.slice(-3).reverse().map((item, index) => (
                    <div key={item.name} className={`flex items-center justify-between p-3 rounded-lg ${
                      theme === 'dark' ? 'bg-slate-700' : 'bg-white'
                    }`}>
                      <div className="flex items-center gap-3">
                        <div className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">
                          {index + 1}
                        </div>
                        <span className={`font-medium ${
                          theme === 'dark' ? 'text-red-300' : 'text-red-800'
                        }`}>{item.name}</span>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold ${
                          theme === 'dark' ? 'text-red-300' : 'text-red-800'
                        }`}>{item.sales} pcs</p>
                        <p className={`text-sm ${
                          theme === 'dark' ? 'text-red-500' : 'text-red-600'
                        }`}>₱{item.revenue}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* Inventory Turnover Analysis */}
            <Card className={`${
              theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'
            }`}>
              <CardHeader>
                <CardTitle className={`${
                  theme === 'dark' ? 'text-indigo-300' : 'text-indigo-600'
                } flex items-center gap-2`}>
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
                        <p className={`${
                          theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'
                        } text-sm mb-3`}>
                          Turnover ratio shows how much of restocked inventory was sold (Sold/Restocked * 100%)
                        </p>
                        {turnoverData.map((item, index) => (
                          <div key={item?.name} className={`flex items-center justify-between p-3 ${
                            theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-gray-50 border-gray-200'
                          } rounded-lg border`}>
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
                                <span className={`font-medium ${
                                  theme === 'dark' ? 'text-indigo-300' : 'text-indigo-600'
                                }`}>{item?.name}</span>
                                <div className={`text-xs ${
                                  theme === 'dark' ? 'text-indigo-400' : 'text-indigo-500'
                                }`}>{item?.status}</div>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className={`font-semibold ${
                                theme === 'dark' ? 'text-indigo-300' : 'text-indigo-600'
                              }`}>{item?.turnoverRatio}%</p>
                              <p className={`text-xs ${
                                theme === 'dark' ? 'text-indigo-400' : 'text-indigo-500'
                              }`}>{item?.sold} sold / {item?.restocked} restocked</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-4">
                        <p className={`${
                          theme === 'dark' ? 'text-indigo-400' : 'text-indigo-500'
                        }`}>No products with both sales and restock data found</p>
                      </div>
                    );
                  })()}
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className={`${
                theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'
              }`}>
                <CardContent className="p-4 text-center">
                  <TrendingUp className={`h-8 w-8 ${
                    theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                  } mx-auto mb-2`} />
                  <div className={`text-2xl font-bold ${
                    theme === 'dark' ? 'text-blue-300' : 'text-blue-700'
                  }`}>
                    ₱{salesData.summary.totalRevenue.toFixed(2)}
                  </div>
                  <div className={`text-sm ${
                    theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                  }`}>Total Sales Revenue</div>
                </CardContent>
              </Card>
              
              <Card className={`${
                theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'
              }`}>
                <CardContent className="p-4 text-center">
                  <ShoppingCart className={`h-8 w-8 ${
                    theme === 'dark' ? 'text-green-400' : 'text-green-600'
                  } mx-auto mb-2`} />
                  <div className={`text-2xl font-bold ${
                    theme === 'dark' ? 'text-green-300' : 'text-green-700'
                  }`}>
                    {salesData.summary.totalItems}
                  </div>
                  <div className={`text-sm ${
                    theme === 'dark' ? 'text-green-400' : 'text-green-600'
                  }`}>Total Items Sold</div>
                </CardContent>
              </Card>
              
              <Card className={`${
                theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'
              }`}>
                <CardContent className="p-4 text-center">
                  <Star className={`h-8 w-8 ${
                    theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'
                  } mx-auto mb-2`} />
                  <div className={`text-2xl font-bold ${
                    theme === 'dark' ? 'text-yellow-300' : 'text-yellow-700'
                  }`}>
                    {salesData.summary.salesTransactions}
                  </div>
                  <div className={`text-sm ${
                    theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'
                  }`}>Sales Transactions</div>
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
