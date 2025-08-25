/**
 * Live Session Analytics API
 *
 * Provides comprehensive analytics for live selling sessions including:
 * - Session performance metrics
 * - Viewer engagement analysis
 * - Product performance insights
 * - Revenue and conversion tracking
 * - AI-powered recommendations for optimization
 */

import { db } from "@/lib/firebase";
import { INDIVIDUAL_SESSION_PROMPT, LIVE_ANALYSIS_PROMPT } from "@/lib/prompts";
import { getSessionId, sendChatMessage } from "@/services/chat-service-api";
import type { LiveSession } from "@/types/global";
import type {
  DetailedSessionData,
  IndividualSessionAnalytics,
  LiveProductPerformance,
  LiveSessionAnalytics,
  LiveSessionInsight,
  LiveSessionRecommendation,
  LiveSessionSummary,
  PeakTime,
  ViewerTrend,
} from "@/types/live-analytics";
import { collection, getDocs, query, where } from "firebase/firestore";

// ===========================================================================
// UTILITY FUNCTIONS
// ===========================================================================

/**
 * Calculate session duration in minutes
 */
function calculateSessionDuration(timeStart: Date | null, timeEnd: Date | null): number {
  if (!timeStart) return 0;
  const end = timeEnd || new Date();
  return Math.round((end.getTime() - timeStart.getTime()) / (1000 * 60));
}

/**
 * Calculate viewer statistics for a session
 */
function calculateViewerStats(viewers: { count: number; timestamp: Date }[]) {
  if (!viewers || viewers.length === 0) {
    return { max: 0, total: 0, average: 0 };
  }

  const counts = viewers.map((v) => v.count || 0);
  const max = Math.max(...counts);
  const total = counts.reduce((sum, count) => sum + count, 0);
  const average = Math.round(total / counts.length);

  return { max, total, average };
}

// ============================================================================
// MAIN ANALYTICS FUNCTIONS
// ============================================================================

/**
 * Process raw session data into analytics summary
 */
export function processLiveSessionData(
  sessions: LiveSession[],
): Omit<LiveSessionAnalytics, "insights" | "recommendations"> {
  if (sessions.length === 0) {
    return {
      totalSessions: 0,
      totalRevenue: 0,
      totalProfit: 0,
      totalCapital: 0,
      totalViewers: 0,
      totalDuration: 0,
      averageViewersPerSession: 0,
      averageSessionDuration: 0,
      averageRevenuePerSession: 0,
      averageProfitPerSession: 0,
      averageCapitalPerSession: 0,
      averageProfitMargin: 0,
      conversionRate: 0,
      revenuePerViewer: 0,
      profitPerViewer: 0,
      revenuePerMinute: 0,
      profitPerMinute: 0,
      sessions: [],
      topPerformingSessions: [],
      recentSessions: [],
      topLiveProducts: [],
      viewerTrends: [],
      peakViewingTimes: [],
    };
  }

  // Process each session - use stored profit and revenue from database
  const sessionSummaries: LiveSessionSummary[] = sessions.map((session) => {
    const duration = calculateSessionDuration(session.time_start, session.time_end);
    const viewerStats = calculateViewerStats(session.viewers);

    // Use stored revenue and profit from session data
    const revenue = session.revenue || 0;
    const profit = session.profit || 0;
    const capital = revenue - profit; // Cost/buying price
    const transactions = session.transactions?.length || 0;
    const profitMargin = revenue > 0 ? (profit / revenue) * 100 : 0;

    return {
      id: session.id || "",
      date: session.time_start || session.created_at,
      duration,
      maxViewers: viewerStats.max,
      totalViewers: viewerStats.total,
      averageViewers: viewerStats.average,
      transactions,
      revenue,
      profit,
      capital,
      profitMargin,
      products: session.products || [],
      conversionRate: viewerStats.max > 0 ? transactions / viewerStats.max : 0,
      revenuePerViewer: viewerStats.max > 0 ? revenue / viewerStats.max : 0,
      status: session.time_end ? "completed" : "active",
    };
  });

  // Calculate overall metrics
  const totalSessions = sessions.length;
  const totalRevenue = sessionSummaries.reduce((sum, s) => sum + s.revenue, 0);
  const totalProfit = sessionSummaries.reduce((sum, s) => sum + s.profit, 0);
  const totalCapital = sessionSummaries.reduce((sum, s) => sum + s.capital, 0);
  const totalViewers = sessionSummaries.reduce((sum, s) => sum + s.maxViewers, 0);
  const totalDuration = sessionSummaries.reduce((sum, s) => sum + s.duration, 0);
  const totalTransactions = sessionSummaries.reduce((sum, s) => sum + s.transactions, 0);

  // Calculate averages
  const averageViewersPerSession = totalSessions > 0 ? Math.round(totalViewers / totalSessions) : 0;
  const averageSessionDuration = totalSessions > 0 ? Math.round(totalDuration / totalSessions) : 0;
  const averageRevenuePerSession = totalSessions > 0 ? totalRevenue / totalSessions : 0;
  const averageProfitPerSession = totalSessions > 0 ? totalProfit / totalSessions : 0;
  const averageCapitalPerSession = totalSessions > 0 ? totalCapital / totalSessions : 0;
  const averageProfitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

  // Calculate performance metrics
  const conversionRate = totalViewers > 0 ? totalTransactions / totalViewers : 0;
  const revenuePerViewer = totalViewers > 0 ? totalRevenue / totalViewers : 0;
  const profitPerViewer = totalViewers > 0 ? totalProfit / totalViewers : 0;
  const revenuePerMinute = totalDuration > 0 ? totalRevenue / totalDuration : 0;
  const profitPerMinute = totalDuration > 0 ? totalProfit / totalDuration : 0;

  // Get top performing sessions
  const topPerformingSessions = [...sessionSummaries]
    .filter((s) => s.status === "completed")
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  // Get recent sessions
  const recentSessions = [...sessionSummaries]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10);

  // Analyze viewer trends by hour
  const hourlyTrends: {
    [hour: number]: { viewers: number[]; sessions: number; conversions: number[] };
  } = {};

  sessionSummaries.forEach((session) => {
    const hour = new Date(session.date).getHours();
    if (!hourlyTrends[hour]) {
      hourlyTrends[hour] = { viewers: [], sessions: 0, conversions: [] };
    }
    hourlyTrends[hour].viewers.push(session.averageViewers);
    hourlyTrends[hour].sessions++;
    hourlyTrends[hour].conversions.push(session.conversionRate);
  });

  const viewerTrends: ViewerTrend[] = Object.entries(hourlyTrends).map(([hour, data]) => ({
    timeSlot: `${hour}:00`,
    averageViewers: Math.round(data.viewers.reduce((sum, v) => sum + v, 0) / data.viewers.length),
    totalSessions: data.sessions,
    conversionRate: data.conversions.reduce((sum, c) => sum + c, 0) / data.conversions.length,
  }));

  // Calculate peak times
  const peakViewingTimes: PeakTime[] = Object.entries(hourlyTrends)
    .map(([hour, data]) => ({
      hour: parseInt(hour),
      dayOfWeek: 0, // We'd need more data to determine day patterns
      averageViewers: Math.round(data.viewers.reduce((sum, v) => sum + v, 0) / data.viewers.length),
      sessionCount: data.sessions,
      averageRevenue: 0, // Would need to calculate from session data
    }))
    .sort((a, b) => b.averageViewers - a.averageViewers)
    .slice(0, 5);

  // Analyze product performance (simplified - would need product names from inventory)
  const topLiveProducts: LiveProductPerformance[] = []; // Would need product data integration

  return {
    totalSessions,
    totalRevenue,
    totalProfit,
    totalCapital,
    totalViewers,
    totalDuration,
    averageViewersPerSession,
    averageSessionDuration,
    averageRevenuePerSession,
    averageProfitPerSession,
    averageCapitalPerSession,
    averageProfitMargin,
    conversionRate,
    revenuePerViewer,
    profitPerViewer,
    revenuePerMinute,
    profitPerMinute,
    sessions: sessionSummaries,
    topPerformingSessions,
    recentSessions,
    topLiveProducts,
    viewerTrends,
    peakViewingTimes,
  };
}

/**
 * Get AI-powered insights and recommendations
 */
export async function getAILiveSessionInsights(
  analyticsData: Omit<LiveSessionAnalytics, "insights" | "recommendations">,
): Promise<{ insights: LiveSessionInsight[]; recommendations: LiveSessionRecommendation[] }> {
  try {
    const analyticsJson = JSON.stringify(
      {
        totalSessions: analyticsData.totalSessions,
        totalRevenue: analyticsData.totalRevenue,
        totalProfit: analyticsData.totalProfit,
        averageViewers: analyticsData.averageViewersPerSession,
        averageDuration: analyticsData.averageSessionDuration,
        averageRevenuePerSession: analyticsData.averageRevenuePerSession,
        averageProfitPerSession: analyticsData.averageProfitPerSession,
        averageProfitMargin: analyticsData.averageProfitMargin,
        conversionRate: analyticsData.conversionRate,
        revenuePerViewer: analyticsData.revenuePerViewer,
        profitPerViewer: analyticsData.profitPerViewer,
        topSessions: analyticsData.topPerformingSessions.slice(0, 3),
        viewerTrends: analyticsData.viewerTrends,
        peakTimes: analyticsData.peakViewingTimes,
      },
      null,
      2,
    );

    const fullPrompt = `${LIVE_ANALYSIS_PROMPT}\nAnalyze this live session data:\n${analyticsJson}`;

    const sessionId = await getSessionId();
    const aiResponse = await sendChatMessage(sessionId, fullPrompt);

    try {
      const parsedContent = JSON.parse(aiResponse);
      if (parsedContent.insights && parsedContent.recommendations) {
        return {
          insights: parsedContent.insights,
          recommendations: parsedContent.recommendations,
        };
      }
    } catch {
      console.warn("Could not parse AI response as JSON, using fallback");
    }

    // If AI response parsing fails, throw error
    throw new Error("Failed to parse AI response for analytics insights");
  } catch (error) {
    console.error("Error getting AI insights:", error);
    throw new Error(`Failed to generate AI insights: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Get comprehensive live session analytics
 */
export async function getLiveSessionAnalytics(
  sessions: LiveSession[],
): Promise<LiveSessionAnalytics> {
  // Always get the processed data first - this should never fail
  const processedData = processLiveSessionData(sessions);
  
  // Try to get AI insights, but don't let it fail the entire analytics
  try {
    const aiInsights = await getAILiveSessionInsights(processedData);
    return {
      ...processedData,
      insights: aiInsights.insights,
      recommendations: aiInsights.recommendations,
    };
  } catch (error) {
    console.error("Error generating AI insights for live session analytics:", error);
    // Return analytics data without insights - let the UI handle the AI error separately
    return {
      ...processedData,
      insights: [],
      recommendations: [],
    };
  }
}

/**
 * Refresh analytics data (for manual refresh button)
 */
// export async function refreshLiveSessionAnalytics(): Promise<LiveSessionAnalytics> {
//   return getLiveSessionAnalytics();
// }

// ============================================================================
// INDIVIDUAL SESSION ANALYTICS FUNCTIONS
// ============================================================================

/**
 * Fetch detailed data for a specific live session
 */
export async function getDetailedSessionData(
  sessionId: string,
): Promise<DetailedSessionData | null> {
  try {
    const q = query(collection(db, "live_sessions"), where("id", "==", sessionId));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return null;
    }

    const sessionDoc = querySnapshot.docs[0];
    const sessionData = sessionDoc.data() as LiveSession;

    return await processSessionData(sessionData);
  } catch (error) {
    console.error("Error fetching detailed session data:", error);
    throw new Error("Failed to fetch detailed session data");
  }
}

async function processSessionData(sessionData: LiveSession): Promise<DetailedSessionData> {
  // Add computed metrics for detailed analysis
  const viewerStats = calculateViewerStats(sessionData.viewers);
  const duration = calculateSessionDuration(sessionData.time_start, sessionData.time_end);
  const revenue = sessionData.revenue || 0;
  const profit = sessionData.profit || 0;
  const transactions = sessionData.transactions?.length || 0;

  const computedMetrics = {
    viewerEngagement: viewerStats.max > 0 ? (viewerStats.average / viewerStats.max) * 100 : 0,
    salesVelocity: duration > 0 ? transactions / duration : 0,
    profitEfficiency: revenue > 0 ? (profit / revenue) * 100 : 0,
  };

  return {
    ...sessionData,
    computedMetrics,
  };
}

/**
 * Generate AI insights for an individual live session
 */
export async function getIndividualSessionInsights(
  sessionId: string,
): Promise<IndividualSessionAnalytics | null> {
  try {
    const sessionData = await getDetailedSessionData(sessionId);
    if (!sessionData) {
      return null;
    }

    // Convert to session summary format
    const duration = calculateSessionDuration(sessionData.time_start, sessionData.time_end);
    const viewerStats = calculateViewerStats(sessionData.viewers);
    const revenue = sessionData.revenue || 0;
    const profit = sessionData.profit || 0;
    const capital = revenue - profit;
    const transactions = sessionData.transactions?.length || 0;
    const profitMargin = revenue > 0 ? (profit / revenue) * 100 : 0;

    const sessionSummary: LiveSessionSummary = {
      id: sessionData.id || "",
      date: sessionData.time_start || sessionData.created_at,
      duration,
      maxViewers: viewerStats.max,
      totalViewers: viewerStats.total,
      averageViewers: viewerStats.average,
      transactions,
      revenue,
      profit,
      capital,
      profitMargin,
      products: sessionData.products || [],
      conversionRate: viewerStats.max > 0 ? transactions / viewerStats.max : 0,
      revenuePerViewer: viewerStats.max > 0 ? revenue / viewerStats.max : 0,
      status: sessionData.time_end ? "completed" : "active",
    };

    // Calculate detailed metrics
    const detailedMetrics = {
      viewerEngagement: {
        peakViewers: viewerStats.max,
        averageViewTime: duration, // Simplified - would need more detailed tracking
        dropOffRate:
          viewerStats.max > 0
            ? ((viewerStats.max - viewerStats.average) / viewerStats.max) * 100
            : 0,
      },
      salesPerformance: {
        conversionRate: sessionSummary.conversionRate,
        averageOrderValue: transactions > 0 ? revenue / transactions : 0,
        revenuePerMinute: duration > 0 ? revenue / duration : 0,
        profitMargin,
      },
      productPerformance: {
        topProducts: sessionData.products || [],
        productSalesCount: {}, // Would need transaction details to populate
      },
      timeAnalysis: {
        optimalDuration: duration,
        performanceByTimeSlot: new Date(sessionSummary.date).getHours().toString(),
      },
    };

    // Try to generate AI insights, but don't let it fail the entire session analytics
    try {
      const aiInsights = await getAIIndividualSessionInsights(sessionSummary, detailedMetrics);
      return {
        session: sessionSummary,
        insights: aiInsights.insights,
        recommendations: aiInsights.recommendations,
        detailedMetrics,
      };
    } catch (error) {
      console.error("Error generating AI insights for individual session:", error);
      // Return session data without AI insights - let the UI handle the AI error separately
      return {
        session: sessionSummary,
        insights: [],
        recommendations: [],
        detailedMetrics,
      };
    }
  } catch (error) {
    console.error("Error generating individual session insights:", error);
    throw new Error("Failed to generate session insights");
  }
}

/**
 * Get AI-powered insights for a specific session
 */
async function getAIIndividualSessionInsights(
  session: LiveSessionSummary,
  metrics: IndividualSessionAnalytics["detailedMetrics"],
): Promise<{ insights: LiveSessionInsight[]; recommendations: LiveSessionRecommendation[] }> {
  try {
    const sessionJson = JSON.stringify(
      {
        sessionId: session.id,
        date: session.date,
        duration: session.duration,
        viewerMetrics: {
          maxViewers: session.maxViewers,
          averageViewers: session.averageViewers,
          totalViewers: session.totalViewers,
        },
        salesMetrics: {
          transactions: session.revenue,
          revenue: session.revenue,
          profit: session.profit,
          profitMargin: session.profitMargin,
          conversionRate: session.conversionRate,
          revenuePerViewer: session.revenuePerViewer,
        },
        productInfo: {
          products: session.products,
          productCount: session.products.length,
        },
        engagementMetrics: metrics.viewerEngagement,
        performanceMetrics: metrics.salesPerformance,
        timeAnalysis: metrics.timeAnalysis,
      },
      null,
      2,
    );

    const fullPrompt = `${INDIVIDUAL_SESSION_PROMPT}\n${sessionJson}`;

    const sessionId = await getSessionId();
    const aiResponse = await sendChatMessage(sessionId, fullPrompt);

    try {
      const parsedContent = JSON.parse(aiResponse);
      if (parsedContent.insights && parsedContent.recommendations) {
        return {
          insights: parsedContent.insights,
          recommendations: parsedContent.recommendations,
        };
      }
    } catch {
      console.warn("Could not parse AI response as JSON, using fallback");
    }

    // If AI response parsing fails, throw error
    throw new Error("Failed to parse AI response for individual session insights");
  } catch (error) {
    console.error("Error getting individual session AI insights:", error);
    throw new Error(`Failed to generate individual session insights: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Simple fallback function to get session insights without complex database queries
 * Uses the session data that's already available from the analytics
 */
export async function getSessionInsightsFromSummary(
  sessionSummary: LiveSessionSummary,
): Promise<IndividualSessionAnalytics> {
  // Calculate detailed metrics from summary data
  const detailedMetrics = {
    viewerEngagement: {
      peakViewers: sessionSummary.maxViewers,
      averageViewTime: sessionSummary.duration, // Simplified
      dropOffRate:
        sessionSummary.maxViewers > 0
          ? ((sessionSummary.maxViewers - sessionSummary.averageViewers) /
              sessionSummary.maxViewers) *
            100
          : 0,
    },
    salesPerformance: {
      conversionRate: sessionSummary.conversionRate,
      averageOrderValue:
        sessionSummary.transactions > 0 ? sessionSummary.revenue / sessionSummary.transactions : 0,
      revenuePerMinute:
        sessionSummary.duration > 0 ? sessionSummary.revenue / sessionSummary.duration : 0,
      profitMargin: sessionSummary.profitMargin,
    },
    productPerformance: {
      topProducts: sessionSummary.products,
      productSalesCount: {}, // Would need more detailed data
    },
    timeAnalysis: {
      optimalDuration: sessionSummary.duration,
      performanceByTimeSlot: new Date(sessionSummary.date).getHours().toString(),
    },
  };

  // Try to generate AI insights, but don't let it fail the entire session summary
  try {
    const aiInsights = await getAIIndividualSessionInsights(sessionSummary, detailedMetrics);
    return {
      session: sessionSummary,
      insights: aiInsights.insights,
      recommendations: aiInsights.recommendations,
      detailedMetrics,
    };
  } catch (error) {
    console.error("Error generating AI insights for session summary:", error);
    // Return session data without AI insights
    return {
      session: sessionSummary,
      insights: [],
      recommendations: [],
      detailedMetrics,
    };
  }
}

/**
 * Get AI insights separately for UI error handling
 * This allows the UI to handle AI insights errors independently from the main analytics data
 */
export async function getLiveSessionAIInsights(
  sessions: LiveSession[],
): Promise<{ insights: LiveSessionInsight[]; recommendations: LiveSessionRecommendation[] }> {
  const processedData = processLiveSessionData(sessions);
  return await getAILiveSessionInsights(processedData);
}
