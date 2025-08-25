"use client";

import {
  AlertTriangle,
  Brain,
  Clock,
  ShoppingCart,
  Target,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  getIndividualSessionInsights,
  getSessionInsightsFromSummary,
} from "@/services/live-session-analytics-api";
import { type IndividualSessionAnalytics, type LiveSessionSummary } from "@/types/live-analytics";

interface IndividualSessionInsightsProps {
  session: LiveSessionSummary | null;
  isOpen: boolean;
  onClose: () => void;
}

export function IndividualSessionInsights({
  session,
  isOpen,
  onClose,
}: IndividualSessionInsightsProps) {
  const { toast } = useToast();
  const [analytics, setAnalytics] = useState<IndividualSessionAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Direct approach using session summary
  const loadSessionInsightsDirect = useCallback(async () => {
    if (!session) return;

    try {
      setIsLoading(true);
      setError(null);

      const insights = await getSessionInsightsFromSummary(session);

      if (insights) {
        setAnalytics(insights);
      } else {
        setError("Could not generate insights");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load session insights");
      toast({
        title: "Error Loading Insights",
        description: "Failed to load session insights. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [session, toast]);

  // Load session insights when dialog opens
  const loadSessionInsights = useCallback(
    async (sessionId: string) => {
      try {
        setIsLoading(true);
        setError(null);

        // First try the main function
        let insights = await getIndividualSessionInsights(sessionId);

        // If that fails, try using the session summary directly
        if (!insights && session) {
          insights = await getSessionInsightsFromSummary(session);
        }

        if (insights) {
          setAnalytics(insights);
        } else {
          setError("Session not found or insights could not be generated");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load session insights");
        toast({
          title: "Error Loading Insights",
          description: "Failed to load session insights. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    },
    [toast, session],
  );

  useEffect(() => {
    if (isOpen && session) {
      // Use the direct approach without session ID lookup
      loadSessionInsightsDirect();
    }
  }, [isOpen, session, loadSessionInsightsDirect]);

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case "high":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
      case "medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
      case "low":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
      case "medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
      case "low":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  if (!session) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] w-full max-sm:p-4 sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-500" />
            Session Insights -{" "}
            {new Date(session.date).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-100px)]">
          <div className="space-y-6 p-1">
            {/* Session Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Target className="h-5 w-5 text-blue-500" />
                  Session Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  <div className="text-center">
                    <div className="mb-1 flex items-center justify-center gap-1">
                      <Clock className="h-4 w-4 text-blue-500" />
                      <span className="text-sm font-medium">Duration</span>
                    </div>
                    <p className="text-lg font-semibold">{formatDuration(session.duration)}</p>
                  </div>

                  <div className="text-center">
                    <div className="mb-1 flex items-center justify-center gap-1">
                      <Users className="h-4 w-4 text-purple-500" />
                      <span className="text-sm font-medium">Peak Viewers</span>
                    </div>
                    <p className="text-lg font-semibold">{session.maxViewers}</p>
                  </div>

                  <div className="text-center">
                    <div className="mb-1 flex items-center justify-center gap-1">
                      <TrendingUp className="h-4 w-4 text-green-500" />
                      <span className="text-sm font-medium">Revenue</span>
                    </div>
                    <p className="text-lg font-semibold text-green-600">
                      {formatCurrency(session.revenue)}
                    </p>
                  </div>

                  <div className="text-center">
                    <div className="mb-1 flex items-center justify-center gap-1">
                      <Zap className="h-4 w-4 text-orange-500" />
                      <span className="text-sm font-medium">Profit</span>
                    </div>
                    <p className="text-lg font-semibold text-orange-600">
                      {formatCurrency(session.profit)}
                    </p>
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  <div className="text-center">
                    <span className="text-muted-foreground text-sm">Conversion Rate</span>
                    <p className="text-sm font-medium">
                      {(session.conversionRate * 100).toFixed(1)}%
                    </p>
                  </div>
                  <div className="text-center">
                    <span className="text-muted-foreground text-sm">Profit Margin</span>
                    <p className="text-sm font-medium">{session.profitMargin.toFixed(1)}%</p>
                  </div>
                  <div className="text-center">
                    <span className="text-muted-foreground text-sm">Revenue/Viewer</span>
                    <p className="text-sm font-medium">
                      {formatCurrency(session.revenuePerViewer)}
                    </p>
                  </div>
                  <div className="text-center">
                    <span className="text-muted-foreground text-sm">Transactions</span>
                    <p className="text-sm font-medium">{session.transactions}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Loading State */}
            {isLoading ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <div className="mb-4 flex items-center justify-center gap-2">
                    <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-purple-500"></div>
                    <span className="text-lg font-semibold">Generating AI Insights...</span>
                  </div>
                  <p className="text-muted-foreground">
                    Our AI is analyzing your session data to provide personalized insights and
                    recommendations.
                  </p>
                </CardContent>
              </Card>
            ) : error ? (
              <Card className="border-red-200 bg-red-50 dark:bg-red-950/20">
                <CardContent className="p-6 text-center">
                  <AlertTriangle className="mx-auto mb-2 h-8 w-8 text-red-500" />
                  <h3 className="mb-2 text-lg font-semibold text-red-800 dark:text-red-400">
                    Failed to Load Insights
                  </h3>
                  <p className="mb-4 text-red-700 dark:text-red-300">{error}</p>
                  <Button
                    onClick={() => session.id && loadSessionInsights(session.id)}
                    variant="outline"
                    className="border-red-300 text-red-700 hover:bg-red-100"
                  >
                    Try Again
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Insights */}
                {analytics && analytics.insights.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Brain className="h-5 w-5 text-purple-500" />
                        AI-Powered Insights
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {analytics.insights.map((insight, index) => (
                          <div
                            key={index}
                            className={cn(
                              "rounded-lg border-l-4 p-4",
                              insight.impact === "high" &&
                                "border-l-red-500 bg-red-50 dark:bg-red-950/20",
                              insight.impact === "medium" &&
                                "border-l-yellow-500 bg-yellow-50 dark:bg-yellow-950/20",
                              insight.impact === "low" &&
                                "border-l-blue-500 bg-blue-50 dark:bg-blue-950/20",
                            )}
                          >
                            <div className="mb-2 flex items-start justify-between">
                              <h4 className="font-semibold">{insight.title}</h4>
                              <Badge className={getImpactColor(insight.impact)}>
                                {insight.impact} impact
                              </Badge>
                            </div>
                            <p className="text-muted-foreground mb-2 text-sm">
                              {insight.description}
                            </p>
                            {insight.metric && insight.value !== undefined && (
                              <div className="flex items-center gap-2 text-sm"></div>
                            )}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
                {/* Recommendations */}
                {analytics && analytics.recommendations.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Zap className="h-5 w-5 text-orange-500" />
                        Personalized Recommendations
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {analytics.recommendations.map((rec, index) => (
                          <div
                            key={index}
                            className={cn(
                              "rounded-lg border p-4",
                              rec.priority === "high" &&
                                "border-red-200 bg-red-50 dark:bg-red-950/20",
                              rec.priority === "medium" &&
                                "border-yellow-200 bg-yellow-50 dark:bg-yellow-950/20",
                              rec.priority === "low" &&
                                "border-blue-200 bg-blue-50 dark:bg-blue-950/20",
                            )}
                          >
                            <div className="mb-2 flex items-start justify-between">
                              <h4 className="font-semibold">{rec.title}</h4>
                              <Badge className={getPriorityColor(rec.priority)}>
                                {rec.priority} priority
                              </Badge>
                            </div>
                            <p className="text-muted-foreground mb-3 text-sm">{rec.description}</p>
                            <div className="mb-3">
                              <p className="mb-2 text-sm font-medium text-green-600">
                                Expected Impact: {rec.expectedImpact}
                              </p>
                              <div>
                                <p className="mb-2 text-sm font-medium">Action Steps:</p>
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
              </>
            )}

            {/* Detailed Metrics */}
            {analytics && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-green-500" />
                    Detailed Performance Metrics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {/* Viewer Engagement */}
                    <div>
                      <h4 className="mb-3 flex items-center gap-2 font-semibold">
                        <Users className="h-4 w-4" />
                        Viewer Engagement
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Peak Viewers:</span>
                          <span className="font-medium">
                            {analytics.detailedMetrics.viewerEngagement.peakViewers}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Drop-off Rate:</span>
                          <span className="font-medium">
                            {analytics.detailedMetrics.viewerEngagement.dropOffRate.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Sales Performance */}
                    <div>
                      <h4 className="mb-3 flex items-center gap-2 font-semibold">
                        <ShoppingCart className="h-4 w-4" />
                        Sales Performance
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Avg Order Value:</span>
                          <span className="font-medium">
                            {formatCurrency(
                              analytics.detailedMetrics.salesPerformance.averageOrderValue,
                            )}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Revenue/Minute:</span>
                          <span className="font-medium">
                            {formatCurrency(
                              analytics.detailedMetrics.salesPerformance.revenuePerMinute,
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
