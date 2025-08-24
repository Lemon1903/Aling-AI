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

import { collection, getDocs, getFirestore, orderBy, query, where } from "firebase/firestore";
import { liveSessionConverter } from "@/converters/live-session-converter";
import type { LiveSession } from "@/types/global";

// ============================================================================
// INTERFACES AND TYPES
// ============================================================================

export interface LiveSessionAnalytics {
  // Overall metrics
  totalSessions: number;
  totalRevenue: number;
  totalProfit: number;
  totalCapital: number; // Total capital/cost (revenue - profit)
  totalViewers: number;
  totalDuration: number; // in minutes
  averageViewersPerSession: number;
  averageSessionDuration: number; // in minutes
  averageRevenuePerSession: number;
  averageProfitPerSession: number;
  averageCapitalPerSession: number; // Average capital per session
  averageProfitMargin: number;

  // Performance metrics
  conversionRate: number; // transactions per viewer
  revenuePerViewer: number;
  profitPerViewer: number;
  revenuePerMinute: number;
  profitPerMinute: number;

  // Session data
  sessions: LiveSessionSummary[];
  topPerformingSessions: LiveSessionSummary[];
  recentSessions: LiveSessionSummary[];

  // Product insights
  topLiveProducts: LiveProductPerformance[];

  // Viewer insights
  viewerTrends: ViewerTrend[];
  peakViewingTimes: PeakTime[];

  // AI insights
  insights: LiveSessionInsight[];
  recommendations: LiveSessionRecommendation[];
}

export interface LiveSessionSummary {
  id: string;
  date: Date;
  duration: number; // in minutes
  maxViewers: number;
  totalViewers: number; // sum of all viewer counts
  averageViewers: number;
  transactions: number;
  revenue: number;
  profit: number;
  capital: number; // Cost/buying price (revenue - profit)
  products: string[];
  conversionRate: number;
  revenuePerViewer: number;
  profitMargin: number;
  status: "completed" | "active";
}

export interface LiveProductPerformance {
  productId: string;
  productName: string;
  appearancesInSessions: number;
  totalRevenue: number;
  averageRevenuePerSession: number;
  conversionImpact: number; // how much it improves session conversion
}

export interface ViewerTrend {
  timeSlot: string; // hour of day or day of week
  averageViewers: number;
  totalSessions: number;
  conversionRate: number;
}

export interface PeakTime {
  hour: number;
  dayOfWeek: number;
  averageViewers: number;
  sessionCount: number;
  averageRevenue: number;
}

export interface LiveSessionInsight {
  type: "performance" | "timing" | "product" | "viewer";
  title: string;
  description: string;
  impact: "high" | "medium" | "low";
  metric?: string;
  value?: number;
}

export interface LiveSessionRecommendation {
  category: "timing" | "duration" | "products" | "engagement";
  title: string;
  description: string;
  expectedImpact: string;
  actionSteps: string[];
  priority: "high" | "medium" | "low";
}

// ============================================================================
// API CONFIGURATION
// ============================================================================

const API_BASE_URL = "https://ai-tools.rev21labs.com/api/v1";
const API_KEY = "NWRmMGU0NWItZjYyMy00YjYyLTkxMTYtZDBiOTBhMjNhZDQ0";

const LIVE_ANALYSIS_PROMPT = `You are an expert live streaming and e-commerce analyst. Analyze the provided live selling session data and provide actionable insights and recommendations.

You'll receive data about live selling sessions including:
- Session duration, viewer counts, revenue, profit, and profit margins
- Transaction data and conversion rates
- Time-based performance metrics
- Revenue and profit per viewer/minute metrics

Tasks:
1. Identify performance patterns and trends in both revenue and profitability
2. Analyze optimal timing for live sessions based on profit margins
3. Evaluate product performance and pricing strategies in live settings
4. Assess viewer engagement patterns and their impact on profitability
5. Provide specific, actionable recommendations to improve both revenue and profit

For insights, focus on:
- Best performing time slots for maximum profit
- Optimal session duration for highest profit margins
- Product combinations and pricing strategies that work well
- Viewer engagement strategies that lead to higher conversions
- Revenue vs profit optimization opportunities
- Cost management and margin improvement areas

For recommendations, provide:
- Specific timing recommendations based on profit data
- Product strategy improvements for better margins
- Pricing optimization tactics
- Engagement tactics that drive profitable sales
- Revenue and profit optimization steps

Return your response as a JSON object with this exact structure:
{
  "insights": [
    {
      "type": "performance|timing|product|viewer",
      "title": "string",
      "description": "string",
      "impact": "high|medium|low",
      "metric": "string (optional)",
      "value": number (optional)
    }
  ],
  "recommendations": [
    {
      "category": "timing|duration|products|engagement",
      "title": "string", 
      "description": "string",
      "expectedImpact": "string",
      "actionSteps": ["step 1", "step 2", "..."],
      "priority": "high|medium|low"
    }
  ]
}

Analyze this live session data:`;

// ============================================================================
// DATABASE SETUP
// ============================================================================

const db = getFirestore();
const liveSessionsCollection = collection(db, "live_sessions").withConverter(liveSessionConverter);

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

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

/**
 * Get hour of day (0-23)
 */
function getHour(date: Date): number {
  return date.getHours();
}

// ============================================================================
// MAIN ANALYTICS FUNCTIONS
// ============================================================================

/**
 * Fetch all live sessions from Firebase
 */
export async function getAllLiveSessions(): Promise<LiveSession[]> {
  try {
    const q = query(liveSessionsCollection, orderBy("created_at", "desc"));
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => doc.data());
  } catch (error) {
    console.error("Error fetching live sessions:", error);
    throw new Error("Failed to fetch live session data");
  }
}

/**
 * Fetch recent live sessions (last 30 days)
 */
export async function getRecentLiveSessions(): Promise<LiveSession[]> {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const q = query(
      liveSessionsCollection,
      where("created_at", ">=", thirtyDaysAgo),
      orderBy("created_at", "desc"),
    );

    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => doc.data());
  } catch (error) {
    console.error("Error fetching recent live sessions:", error);
    throw new Error("Failed to fetch recent live session data");
  }
}

/**
 * Process raw session data into analytics summary
 */
export async function processLiveSessionData(
  sessions: LiveSession[],
): Promise<Omit<LiveSessionAnalytics, "insights" | "recommendations">> {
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
    const hour = getHour(new Date(session.date));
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
    const sessionId = `live-session-analysis-${Date.now()}`;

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

    const fullPrompt = `${LIVE_ANALYSIS_PROMPT}\n${analyticsJson}`;

    const response = await fetch(`${API_BASE_URL}/ai/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
        "session-id": sessionId,
      },
      body: JSON.stringify({
        content: fullPrompt,
      }),
    });

    if (!response.ok) {
      throw new Error(`AI analysis failed: ${response.status}`);
    }

    const result = await response.json();

    if (result.content) {
      try {
        const parsedContent = JSON.parse(result.content);
        if (parsedContent.insights && parsedContent.recommendations) {
          return {
            insights: parsedContent.insights,
            recommendations: parsedContent.recommendations,
          };
        }
      } catch {
        console.warn("Could not parse AI response as JSON, using fallback");
      }
    }

    // Fallback insights if AI fails
    return {
      insights: [
        {
          type: "performance",
          title: "Live Session Performance Overview",
          description: `You have conducted ${analyticsData.totalSessions} live sessions with total revenue of ${analyticsData.totalRevenue.toLocaleString()} and profit of ${analyticsData.totalProfit.toLocaleString()}, achieving a ${analyticsData.averageProfitMargin.toFixed(1)}% average profit margin.`,
          impact: "medium",
          metric: "Profit Margin",
          value: analyticsData.averageProfitMargin,
        },
        {
          type: "viewer",
          title: "Viewer Engagement Analysis",
          description: `Average of ${analyticsData.averageViewersPerSession} viewers per session with ${analyticsData.profitPerViewer.toFixed(2)} profit per viewer.`,
          impact: "medium",
          metric: "Profit per Viewer",
          value: analyticsData.profitPerViewer,
        },
      ],
      recommendations: [
        {
          category: "timing",
          title: "Optimize Session Timing for Profitability",
          description:
            "Analyze your most profitable sessions and schedule future sessions during similar time slots to maximize both revenue and profit margins.",
          expectedImpact: "Increase profit margin by 15-25%",
          actionSteps: [
            "Review your top-performing sessions by profit margin",
            "Identify common timing patterns",
            "Schedule sessions during peak profitability hours",
          ],
          priority: "high",
        },
        {
          category: "products",
          title: "Focus on High-Margin Products",
          description:
            "Prioritize products with higher profit margins during live sessions to improve overall profitability.",
          expectedImpact: "Improve profit margins by 10-20%",
          actionSteps: [
            "Analyze product profitability in live sessions",
            "Feature high-margin products prominently",
            "Consider bundle offers to increase average order value",
          ],
          priority: "high",
        },
      ],
    };
  } catch (error) {
    console.error("Error getting AI insights:", error);

    // Return fallback insights
    return {
      insights: [
        {
          type: "performance",
          title: "Analytics Data Available",
          description:
            "Your live session profit and revenue data is being analyzed. Enhanced AI insights temporarily unavailable.",
          impact: "low",
        },
      ],
      recommendations: [
        {
          category: "engagement",
          title: "Continue Building Analytics Data",
          description:
            "Keep conducting live sessions with proper transaction tracking to build comprehensive profit and revenue analytics.",
          expectedImpact: "Better insights with more data",
          actionSteps: [
            "Conduct regular live sessions",
            "Track all transactions accurately",
            "Monitor profit margins per session",
          ],
          priority: "medium",
        },
      ],
    };
  }
}

/**
 * Get comprehensive live session analytics
 */
export async function getLiveSessionAnalytics(): Promise<LiveSessionAnalytics> {
  try {
    const sessions = await getRecentLiveSessions();
    const processedData = await processLiveSessionData(sessions);
    const aiInsights = await getAILiveSessionInsights(processedData);

    return {
      ...processedData,
      insights: aiInsights.insights,
      recommendations: aiInsights.recommendations,
    };
  } catch (error) {
    console.error("Error generating live session analytics:", error);
    throw error;
  }
}

/**
 * Refresh analytics data (for manual refresh button)
 */
export async function refreshLiveSessionAnalytics(): Promise<LiveSessionAnalytics> {
  return getLiveSessionAnalytics();
}
