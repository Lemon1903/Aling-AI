"use client";

import {
  AlertTriangle,
  BarChart,
  Loader2,
  ShoppingCart,
  Star,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  CartesianGrid,
  BarChart as RechartsBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTheme } from "@/contexts/theme-context";
import { useTransactions } from "@/contexts/transaction-context";
import { analyzeSalesData, calculateSalesData } from "@/services/sales-analysis-api";
import type { Transaction } from "@/types/global";
import type { SalesAnalysisResponse } from "@/types/store-analytics";
import { useEffect, useState } from "react";

function Main() {
  const { theme } = useTheme();
  const [aiAnalysis, setAiAnalysis] = useState<SalesAnalysisResponse | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [isAnalysisLoading, setIsAnalysisLoading] = useState(true);

  const { transactions, isLoading: isTransactionsLoading, error } = useTransactions();

  const isLoading = isTransactionsLoading || isAnalysisLoading;
  const errorMessage = error?.message || analysisError;

  const loadAnalysis = async (transactions: Transaction[]) => {
    try {
      setAnalysisError(null);
      setIsAnalysisLoading(true);
      const analysis = await analyzeSalesData(transactions);
      setAiAnalysis(analysis);
    } catch (error) {
      console.error("Failed to load AI analysis:", error);
      setAnalysisError(error instanceof Error ? error.message : "Failed to analyze sales data");
    } finally {
      setIsAnalysisLoading(false);
    }
  };

  useEffect(() => {
    if (transactions) {
      loadAnalysis(transactions);
    }
  }, [transactions]);

  if (isTransactionsLoading || !transactions) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Loader2 className="mx-auto mb-4 h-8 w-8 animate-spin text-purple-500 dark:text-cyan-400" />
          <div className="mb-2 text-lg font-semibold text-gray-800 dark:text-white">
            Loading Your Transactions...
          </div>
          <div className="text-sm text-gray-600 dark:text-slate-400">
            Fetching data to provide insights
          </div>
        </CardContent>
      </Card>
    );
  }

  if (errorMessage) {
    return (
      <Card className="border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-800 dark:text-red-400">
            <AlertTriangle className="h-5 w-5" />
            Error Loading Transactions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-3 text-red-700 dark:text-red-300">{errorMessage}</p>
          <Button
            onClick={() => loadAnalysis(transactions)}
            disabled={isLoading}
            className="bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 dark:bg-red-700 dark:hover:bg-red-600"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading...
              </>
            ) : (
              "Retry"
            )}
          </Button>
        </CardContent>
      </Card>
    );
  }

  const salesData = calculateSalesData(transactions);

  return (
    <div className="space-y-6">
      {/* Quick Stats Summary */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-800">
          <CardContent className="p-4 text-center">
            <TrendingUp className="mx-auto mb-2 h-8 w-8 text-blue-600 dark:text-blue-400" />
            <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">
              ₱{salesData.summary.totalRevenue.toFixed(2)}
            </div>
            <div className="text-sm text-blue-600 dark:text-blue-400">Kabuuang Kita</div>
          </CardContent>
        </Card>

        <Card className="border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-800">
          <CardContent className="p-4 text-center">
            <ShoppingCart className="mx-auto mb-2 h-8 w-8 text-green-600 dark:text-green-400" />
            <div className="text-2xl font-bold text-green-700 dark:text-green-300">
              {salesData.summary.totalItems}
            </div>
            <div className="text-sm text-green-600 dark:text-green-400">Kabuuang Nakita</div>
          </CardContent>
        </Card>

        <Card className="border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-800">
          <CardContent className="p-4 text-center">
            <Star className="mx-auto mb-2 h-8 w-8 text-yellow-600 dark:text-yellow-400" />
            <div className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">
              {salesData.summary.salesTransactions}
            </div>
            <div className="text-sm text-yellow-600 dark:text-yellow-400">Mga Benta Ngayon</div>
          </CardContent>
        </Card>
      </div>

      {/* Sales Chart */}
      <Card className="border border-gray-200 bg-white/70 backdrop-blur-sm dark:border-slate-700 dark:bg-slate-800/70">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-gray-800 dark:text-white">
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
                <Bar dataKey="sales" fill={theme === "dark" ? "#06b6d4" : "#8b5cf6"} name="sales" />
              </RechartsBarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Loading State */}
      {isLoading && (
        <Card className="border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-800/50">
          <CardContent className="p-8 text-center">
            <Loader2 className="mx-auto mb-4 h-8 w-8 animate-spin text-purple-500 dark:text-cyan-400" />
            <div className="mb-2 text-lg font-semibold text-gray-800 dark:text-white">
              Analyzing Your Sales Data...
            </div>
            <div className="text-sm text-gray-600 dark:text-slate-400">
              AI is processing your transactions to provide insights
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Analysis Section */}
      {analysisError && (
        <Card className="border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-800 dark:text-red-400">
              <AlertTriangle className="h-5 w-5" />
              Analysis Error
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-3 text-red-700 dark:text-red-300">{analysisError}</p>
            <Button
              onClick={() => loadAnalysis(transactions)}
              disabled={isLoading}
              className="bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 dark:bg-red-700 dark:hover:bg-red-600"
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
          <Card className="border border-gray-200 bg-gradient-to-r from-gray-50 to-white dark:border-slate-700 dark:bg-gradient-to-r dark:from-slate-800 dark:to-slate-900">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-gray-800 dark:text-white">
                <AlertTriangle className="h-5 w-5" />
                AI Strategic Analysis: Low-Performing Products ({aiAnalysis.lowPerforming.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="custom-scrollbar max-h-96 space-y-4 overflow-y-auto pr-2">
                {aiAnalysis.lowPerforming.map((product, index: number) => (
                  <div
                    key={index}
                    className="rounded-lg border border-gray-200 bg-white p-4 dark:border-slate-600 dark:bg-slate-700"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                        #{index + 1}: {product.product}
                      </h3>
                      <Badge className="bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300">
                        {product.totalSales} units sold
                      </Badge>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <h4 className="mb-1 font-medium text-gray-800 dark:text-gray-300">
                          Market Insight
                        </h4>
                        <p className="text-sm text-gray-700 dark:text-gray-400">
                          {product.insight}
                        </p>
                      </div>

                      <div>
                        <h4 className="mb-1 font-medium text-gray-800 dark:text-gray-300">
                          Suggested Strategy
                        </h4>
                        <p className="text-sm text-gray-700 dark:text-gray-400">
                          {product.suggestedStrategy}
                        </p>
                      </div>

                      <div>
                        <h4 className="mb-1 font-medium text-gray-800 dark:text-gray-300">
                          Bundle Opportunity
                        </h4>
                        <p className="rounded border border-blue-200 bg-blue-50 p-2 text-sm text-gray-700 dark:border-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                          {product.possibleBundle}
                        </p>
                      </div>

                      <div>
                        <h4 className="mb-2 font-medium text-gray-800 dark:text-gray-300">
                          Marketing Action Plan
                        </h4>
                        <div className="max-h-36 space-y-2">
                          {Array.isArray(product.howToMarket) ? (
                            product.howToMarket.map((step: string, stepIndex: number) => (
                              <div key={stepIndex} className="flex items-start gap-2">
                                <div className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-purple-500 text-xs font-bold text-white dark:bg-cyan-500">
                                  {stepIndex + 1}
                                </div>
                                <p className="text-sm text-gray-700 dark:text-gray-400">{step}</p>
                              </div>
                            ))
                          ) : (
                            <p className="rounded bg-gray-50 p-2 text-sm text-gray-700 dark:bg-slate-800 dark:text-gray-400">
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
        <Card className="border border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800 dark:text-green-400">
              <TrendingUp className="h-5 w-5" />
              Patok na Paninda
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {salesData.products.slice(0, 3).map((item, index) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-lg bg-white p-3 dark:bg-slate-700"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500 text-sm font-bold text-white">
                    {index + 1}
                  </div>
                  <span className="font-medium text-green-800 dark:text-green-300">
                    {item.name}
                  </span>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-green-800 dark:text-green-300">
                    {item.sales} pcs
                  </p>
                  <p className="text-sm text-green-600 dark:text-green-500">₱{item.revenue}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-800 dark:text-red-400">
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
                  className="flex items-center justify-between rounded-lg bg-white p-3 dark:bg-slate-700"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-sm font-bold text-white">
                      {index + 1}
                    </div>
                    <span className="font-medium text-red-800 dark:text-red-300">{item.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-red-800 dark:text-red-300">{item.sales} pcs</p>
                    <p className="text-sm text-red-600 dark:text-red-500">₱{item.revenue}</p>
                  </div>
                </div>
              ))}
          </CardContent>
        </Card>
      </div>

      {/* Inventory Turnover Analysis */}
      <Card className="border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-indigo-600 dark:text-indigo-300">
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
                  const stockItem = salesData.stock.find((stock) => stock.name === product.name);
                  if (stockItem) {
                    const turnoverRatio =
                      stockItem.restocked > 0 ? (product.sales / stockItem.restocked) * 100 : 0;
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
                  <p className="mb-3 text-sm text-indigo-600 dark:text-indigo-400">
                    Turnover ratio shows how much of restocked inventory was sold (Sold/Restocked *
                    100%)
                  </p>
                  {turnoverData.map((item, index) => (
                    <div
                      key={item?.name}
                      className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-slate-600 dark:bg-slate-700"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={
                            item?.status === "High Turnover"
                              ? "flex h-6 w-6 items-center justify-center rounded-full bg-green-500 text-xs font-bold text-white"
                              : item?.status === "Medium Turnover"
                                ? "flex h-6 w-6 items-center justify-center rounded-full bg-yellow-500 text-xs font-bold text-white"
                                : "flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white"
                          }
                        >
                          {index + 1}
                        </div>
                        <div>
                          <span className="font-medium text-indigo-600 dark:text-indigo-300">
                            {item?.name}
                          </span>
                          <div className="text-xs text-indigo-500 dark:text-indigo-400">
                            {item?.status}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-indigo-600 dark:text-indigo-300">
                          {item?.turnoverRatio}%
                        </p>
                        <p className="text-xs text-indigo-500 dark:text-indigo-400">
                          {item?.sold} sold / {item?.restocked} restocked
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-4 text-center">
                  <p className="text-indigo-500 dark:text-indigo-400">
                    No products with both sales and restock data found
                  </p>
                </div>
              );
            })()}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default Main;
