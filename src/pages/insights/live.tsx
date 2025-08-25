"use client";

import { AlertTriangle, Brain, Radio, RefreshCw, TrendingUp, Users, Zap } from "lucide-react";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { IndividualSessionInsights } from "@/components/live";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLiveSessions } from "@/hooks/useLiveSessions";
import { cn } from "@/lib/utils";
import { type LiveSessionSummary } from "@/types/live-analytics";
import { Link } from "react-router";

function Live() {
  const [selectedSession, setSelectedSession] = useState<LiveSessionSummary | null>(null);
  const [isInsightsDialogOpen, setIsInsightsDialogOpen] = useState(false);

  const {
    isLoading: isSessionsLoading,
    error: currentSessionError,
    analyticsData,
    isAnalyticsLoading,
    aiInsights,
    aiRecommendations,
    isAILoading,
    aiError,
    refreshAnalytics,
    refreshAIInsights,
  } = useLiveSessions();

  const isLoading = isSessionsLoading || isAnalyticsLoading;
  const sessionErrorMessage = currentSessionError?.message;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
    }).format(amount);
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const handleSessionClick = (session: LiveSessionSummary) => {
    setSelectedSession(session);
    setIsInsightsDialogOpen(true);
  };

  const handleCloseInsights = () => {
    setIsInsightsDialogOpen(false);
    setSelectedSession(null);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Live Session Analytics</h2>
          <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-orange-500"></div>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="space-y-2">
                <div className="h-4 w-3/4 rounded bg-gray-200"></div>
                <div className="h-6 w-1/2 rounded bg-gray-200"></div>
              </CardHeader>
              <CardContent>
                <div className="h-4 w-full rounded bg-gray-200"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (sessionErrorMessage) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Live Session Analytics</h2>
          <Button onClick={refreshAnalytics} variant="outline" size="sm">
            <RefreshCw className="mr-2 h-4 w-4" />
            Retry
          </Button>
        </div>
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{sessionErrorMessage}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!analyticsData || analyticsData.totalSessions === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Live Session Analytics</h2>
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="py-8 text-center">
              <Radio className="mx-auto mb-4 h-12 w-12 text-gray-400" />
              <h3 className="mb-2 text-lg font-semibold">No Live Sessions Yet</h3>
              <p className="mb-4 text-gray-600">
                Start conducting live selling sessions to see analytics and insights here.
              </p>
              <Link to="/">
                <Button variant="outline">Start Live Session</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Refresh Button */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Live Session Analytics</h2>
        {/* <Button
          onClick={refreshAnalytics}
          variant="outline"
          size="sm"
          disabled={isRefreshing}
          className="flex items-center gap-2"
        >
          <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
          Refresh Analytics
        </Button> */}
      </div>

      {/* Key Performance Metrics */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Radio className="h-4 w-4 text-red-500" />
              Total Sessions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.totalSessions}</div>
            <p className="text-muted-foreground text-xs">
              Avg {formatDuration(analyticsData.averageSessionDuration)} each
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Users className="h-4 w-4 text-blue-500" />
              Total Viewers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.totalViewers.toLocaleString()}</div>
            <p className="text-muted-foreground text-xs">
              Avg {analyticsData.averageViewersPerSession} per session
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <TrendingUp className="h-4 w-4 text-green-500" />
              Total Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(analyticsData.totalRevenue)}</div>
            <p className="text-muted-foreground text-xs">
              {formatCurrency(analyticsData.averageRevenuePerSession)} per session
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Zap className="h-4 w-4 text-orange-500" />
              Total Profit
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(analyticsData.totalProfit)}</div>
            <p className="text-muted-foreground text-xs">
              {analyticsData.averageProfitMargin.toFixed(1)}% margin
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Brain className="h-4 w-4 text-purple-500" />
              Total Capital
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(analyticsData.totalCapital)}</div>
            <p className="text-muted-foreground text-xs">
              {formatCurrency(analyticsData.averageCapitalPerSession)} per session
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <TrendingUp className="h-4 w-4 text-cyan-500" />
              Conversion Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(analyticsData.conversionRate * 100).toFixed(1)}%
            </div>
            <p className="text-muted-foreground text-xs">
              {formatCurrency(analyticsData.profitPerViewer)} profit/viewer
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Revenue Breakdown Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-500" />
              Revenue Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  dataKey="value"
                  data={[
                    { name: "Profit", value: analyticsData.totalProfit, fill: "#f97316" },
                    { name: "Capital", value: analyticsData.totalCapital, fill: "#8b5cf6" },
                  ]}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ name, value }) => `${name}: ${formatCurrency(value || 0)}`}
                >
                  <Cell fill="#f97316" />
                  <Cell fill="#8b5cf6" />
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Session Performance Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Radio className="h-5 w-5 text-blue-500" />
              Recent Session Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={analyticsData.recentSessions
                  .slice(0, 5)
                  .reverse()
                  .map((session, index) => ({
                    session: `Session ${index + 1}`,
                    revenue: session.revenue,
                    profit: session.profit,
                    capital: session.capital,
                    date: new Date(session.date).toLocaleDateString(),
                  }))}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="session" />
                <YAxis />
                <Tooltip
                  formatter={(value, name) => [formatCurrency(Number(value)), name]}
                  labelFormatter={(label, payload) =>
                    payload && payload[0] ? `${label} (${payload[0].payload.date})` : label
                  }
                />
                <Bar dataKey="revenue" fill="#10b981" name="Revenue" />
                <Bar dataKey="profit" fill="#f97316" name="Profit" />
                <Bar dataKey="capital" fill="#8b5cf6" name="Capital" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Viewer and Profit Trends Line Chart */}
      {analyticsData.recentSessions.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-purple-500" />
              Trends Over Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart
                data={analyticsData.recentSessions
                  .slice(0, 10)
                  .reverse()
                  .map((session, index) => ({
                    session: `S${index + 1}`,
                    viewers: session.maxViewers,
                    profit: session.profit,
                    profitMargin: session.profitMargin,
                    date: new Date(session.date).toLocaleDateString(),
                  }))}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="session" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip
                  formatter={(value, name) => {
                    if (name === "Profit") return [formatCurrency(Number(value)), name];
                    if (name === "Profit Margin") return [`${Number(value).toFixed(1)}%`, name];
                    return [value, name];
                  }}
                  labelFormatter={(label, payload) =>
                    payload && payload[0] ? `${label} (${payload[0].payload.date})` : label
                  }
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="viewers"
                  stroke="#3b82f6"
                  name="Max Viewers"
                  strokeWidth={2}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="profit"
                  stroke="#f97316"
                  name="Profit"
                  strokeWidth={2}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="profitMargin"
                  stroke="#8b5cf6"
                  name="Profit Margin"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Recent Sessions */}
      {analyticsData.recentSessions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Radio className="h-5 w-5 text-red-500" />
              Recent Live Sessions
              <span className="text-muted-foreground ml-2 text-xs font-normal">
                Click to view insights
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analyticsData.recentSessions.slice(0, 5).map((session) => (
                <div
                  key={session.id}
                  className="flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800"
                  onClick={() => handleSessionClick(session)}
                >
                  <div className="flex items-center gap-3">
                    <div>
                      <p className="font-medium">
                        {new Date(session.date).toLocaleDateString()} •{" "}
                        {formatDuration(session.duration)}
                      </p>
                      <p className="text-muted-foreground text-sm">
                        {session.maxViewers} viewers • {session.transactions} transactions
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="space-y-1">
                      <p className="font-semibold text-green-600">
                        {formatCurrency(session.revenue)}
                      </p>
                      <p className="text-sm font-medium text-orange-600">
                        {formatCurrency(session.profit)} profit
                      </p>
                      <p className="text-sm text-purple-600">
                        {formatCurrency(session.capital)} capital
                      </p>
                    </div>
                    <p className="text-muted-foreground text-xs">
                      {session.profitMargin.toFixed(1)}% margin
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Insights Section - with error handling like main.tsx */}
      {aiError && (
        <Card className="border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-800 dark:text-red-400">
              <AlertTriangle className="h-5 w-5" />
              AI Analysis Error
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-3 text-red-700 dark:text-red-300">{aiError}</p>
            <Button
              onClick={refreshAIInsights}
              disabled={isAILoading}
              className="bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 dark:bg-red-700 dark:hover:bg-red-600"
            >
              {isAILoading ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                "Retry AI Analysis"
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* AI Insights */}
      {aiInsights && aiInsights.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-purple-500" />
              AI-Powered Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-1">
              {aiInsights.map((insight, index) => (
                <div
                  key={index}
                  className={cn(
                    "rounded-lg border-l-4 p-4",
                    insight.impact === "high" && "border-l-red-500 bg-red-50 dark:bg-red-950/20",
                    insight.impact === "medium" &&
                      "border-l-yellow-500 bg-yellow-50 dark:bg-yellow-950/20",
                    insight.impact === "low" && "border-l-blue-500 bg-blue-50 dark:bg-blue-950/20",
                  )}
                >
                  <div className="mb-2 flex items-start justify-between">
                    <h4 className="font-semibold">{insight.title}</h4>
                    <span
                      className={cn(
                        "rounded-full px-2 py-1 text-xs font-medium",
                        insight.impact === "high" &&
                          "bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100",
                        insight.impact === "medium" &&
                          "bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100",
                        insight.impact === "low" &&
                          "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100",
                      )}
                    >
                      {insight.impact} impact
                    </span>
                  </div>
                  <p className="text-muted-foreground text-sm">{insight.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      {aiRecommendations && aiRecommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-orange-500" />
              AI Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {aiRecommendations.map((rec, index) => (
                <div
                  key={index}
                  className={cn(
                    "rounded-lg border p-4",
                    rec.priority === "high" && "border-red-200 bg-red-50 dark:bg-red-950/20",
                    rec.priority === "medium" &&
                      "border-yellow-200 bg-yellow-50 dark:bg-yellow-950/20",
                    rec.priority === "low" && "border-blue-200 bg-blue-50 dark:bg-blue-950/20",
                  )}
                >
                  <div className="mb-2 flex items-start justify-between">
                    <h4 className="font-semibold">{rec.title}</h4>
                    <span
                      className={cn(
                        "rounded-full px-2 py-1 text-xs font-medium",
                        rec.priority === "high" &&
                          "bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100",
                        rec.priority === "medium" &&
                          "bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100",
                        rec.priority === "low" &&
                          "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100",
                      )}
                    >
                      {rec.priority} priority
                    </span>
                  </div>
                  <p className="text-muted-foreground mb-3 text-sm">{rec.description}</p>
                  <div className="mb-3">
                    <p className="mb-2 text-sm font-medium text-green-600">
                      Expected Impact: {rec.expectedImpact}
                    </p>
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Action Steps:</p>
                      <ul className="text-muted-foreground space-y-1 text-sm">
                        {rec.actionSteps.map((step, stepIndex) => (
                          <li key={stepIndex} className="flex items-start gap-2">
                            <span className="mt-1 text-xs">•</span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Viewer Trends */}
      {analyticsData.viewerTrends.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-500" />
              Viewer Trends by Hour
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-6">
              {analyticsData.viewerTrends.map((trend, index) => (
                <div key={index} className="rounded-lg border p-3 text-center">
                  <p className="text-sm font-medium">{trend.timeSlot}</p>
                  <p className="text-lg font-bold text-blue-600">{trend.averageViewers}</p>
                  <p className="text-muted-foreground text-xs">{trend.totalSessions} sessions</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Session Insights Dialog */}
      <IndividualSessionInsights
        session={selectedSession}
        isOpen={isInsightsDialogOpen}
        onClose={handleCloseInsights}
      />
    </div>
  );
}

export default Live;
