import type { LiveSession } from "@/types/global";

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

export interface IndividualSessionAnalytics {
  session: LiveSessionSummary;
  insights: LiveSessionInsight[];
  recommendations: LiveSessionRecommendation[];
  detailedMetrics: {
    viewerEngagement: {
      peakViewers: number;
      averageViewTime: number;
      dropOffRate: number;
    };
    salesPerformance: {
      conversionRate: number;
      averageOrderValue: number;
      revenuePerMinute: number;
      profitMargin: number;
    };
    productPerformance: {
      topProducts: string[];
      productSalesCount: { [productId: string]: number };
    };
    timeAnalysis: {
      optimalDuration: number;
      performanceByTimeSlot: string;
    };
  };
}

export interface DetailedSessionData extends LiveSession {
  // Additional computed fields for detailed analysis
  computedMetrics?: {
    viewerEngagement: number;
    salesVelocity: number;
    profitEfficiency: number;
  };
}
