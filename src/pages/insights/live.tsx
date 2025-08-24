"use client";

import { Brain, Radio, TrendingUp, Users, Zap, RefreshCw, AlertTriangle } from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import {
  getLiveSessionAnalytics,
  refreshLiveSessionAnalytics,
  type LiveSessionAnalytics,
} from "@/services/live-session-analytics-api";
import { useToast } from "@/hooks/use-toast";

function Live() {
  const [analytics, setAnalytics] = useState<LiveSessionAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  // Load analytics data on component mount
  const loadAnalytics = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getLiveSessionAnalytics();
      setAnalytics(data);
    } catch (err) {
      console.error("Error loading live session analytics:", err);
      setError(err instanceof Error ? err.message : "Failed to load analytics");
      toast({
        title: "Analytics Error",
        description: "Failed to load live session analytics. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const handleRefresh = async () => {
    try {
      setIsRefreshing(true);
      setError(null);
      const data = await refreshLiveSessionAnalytics();
      setAnalytics(data);
      toast({
        title: "Analytics Refreshed",
        description: "Live session analytics have been updated.",
        variant: "default",
      });
    } catch (err) {
      console.error("Error refreshing analytics:", err);
      setError(err instanceof Error ? err.message : "Failed to refresh analytics");
      toast({
        title: "Refresh Error",
        description: "Failed to refresh analytics. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsRefreshing(false);
    }
  };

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

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Live Session Analytics</h2>
          <Button onClick={handleRefresh} variant="outline" size="sm">
            <RefreshCw className="mr-2 h-4 w-4" />
            Retry
          </Button>
        </div>
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!analytics || analytics.totalSessions === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Live Session Analytics</h2>
          <Button onClick={handleRefresh} variant="outline" size="sm" disabled={isRefreshing}>
            <RefreshCw className={cn("mr-2 h-4 w-4", isRefreshing && "animate-spin")} />
            Refresh
          </Button>
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="py-8 text-center">
              <Radio className="mx-auto mb-4 h-12 w-12 text-gray-400" />
              <h3 className="mb-2 text-lg font-semibold">No Live Sessions Yet</h3>
              <p className="mb-4 text-gray-600">
                Start conducting live selling sessions to see analytics and insights here.
              </p>
              <Button onClick={() => (window.location.href = "/live")} variant="outline">
                Start Live Session
              </Button>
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
        <Button
          onClick={handleRefresh}
          variant="outline"
          size="sm"
          disabled={isRefreshing}
          className="flex items-center gap-2"
        >
          <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
          Refresh Analytics
        </Button>
      </div>

      {/* Key Performance Metrics */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Radio className="h-4 w-4 text-red-500" />
              Total Sessions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalSessions}</div>
            <p className="text-muted-foreground text-xs">
              Avg {formatDuration(analytics.averageSessionDuration)} each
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
            <div className="text-2xl font-bold">{analytics.totalViewers.toLocaleString()}</div>
            <p className="text-muted-foreground text-xs">
              Avg {analytics.averageViewersPerSession} per session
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
            <div className="text-2xl font-bold">{formatCurrency(analytics.totalRevenue)}</div>
            <p className="text-muted-foreground text-xs">
              {formatCurrency(analytics.averageRevenuePerSession)} per session
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Zap className="h-4 w-4 text-orange-500" />
              Conversion Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(analytics.conversionRate * 100).toFixed(1)}%</div>
            <p className="text-muted-foreground text-xs">
              {formatCurrency(analytics.revenuePerViewer)} per viewer
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Sessions */}
      {analytics.recentSessions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Radio className="h-5 w-5 text-red-500" />
              Recent Live Sessions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analytics.recentSessions.slice(0, 5).map((session) => (
                <div
                  key={session.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "h-3 w-3 rounded-full",
                        session.status === "active" ? "animate-pulse bg-red-500" : "bg-gray-400",
                      )}
                    />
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
                    <p className="font-semibold text-green-600">
                      {formatCurrency(session.revenue)}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {(session.conversionRate * 100).toFixed(1)}% conversion
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Insights */}
      {analytics.insights.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-purple-500" />
              AI-Powered Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {analytics.insights.map((insight, index) => (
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
                  {insight.metric && insight.value && (
                    <p className="mt-2 text-sm font-medium">
                      {insight.metric}: {insight.value}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      {analytics.recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-orange-500" />
              AI Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analytics.recommendations.map((rec, index) => (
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
      {analytics.viewerTrends.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-500" />
              Viewer Trends by Hour
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-6">
              {analytics.viewerTrends.map((trend, index) => (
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
    </div>
  );
}

export default Live;
