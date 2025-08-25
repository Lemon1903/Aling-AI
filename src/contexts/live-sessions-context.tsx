import type { FirebaseError } from "firebase/app";
import { createContext, useEffect, useMemo, useState, useCallback, type ReactNode } from "react";

import { liveSessionConverter } from "@/converters/live-session-converter";
import { toast } from "@/hooks/use-toast";
import useRealtimeData from "@/hooks/useRealtimeData";
import { getLiveSessionAnalytics, getLiveSessionAIInsights } from "@/services/live-session-analytics-api";
import type { LiveSession } from "@/types/global";
import type { LiveSessionAnalytics, LiveSessionInsight, LiveSessionRecommendation } from "@/types/live-analytics";
import { orderBy } from "firebase/firestore";

interface State {
  liveSessions?: LiveSession[];
  isLoading: boolean;
  error: FirebaseError | null;
  analyticsData: Omit<LiveSessionAnalytics, "insights" | "recommendations"> | null;
  isAnalyticsLoading: boolean;
  aiInsights: LiveSessionInsight[] | null;
  aiRecommendations: LiveSessionRecommendation[] | null;
  isAILoading: boolean;
  aiError: string | null;
}

interface Actions {
  refreshAnalytics: () => void;
  refreshAIInsights: () => void;
}

const LiveSessionsContext = createContext<(State & Actions) | null>(null);

export { LiveSessionsContext };

function LiveSessionsProvider({ children }: { children: ReactNode }) {
  const [analyticsData, setAnalyticsData] = useState<Omit<LiveSessionAnalytics, "insights" | "recommendations"> | null>(null);
  const [isAnalyticsLoading, setIsAnalyticsLoading] = useState(true);
  const [aiInsights, setAiInsights] = useState<LiveSessionInsight[] | null>(null);
  const [aiRecommendations, setAiRecommendations] = useState<LiveSessionRecommendation[] | null>(null);
  const [isAILoading, setIsAILoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const { data, isLoading, error } = useRealtimeData<LiveSession>({
    collectionName: "live_sessions",
    converter: liveSessionConverter,
    queryConstraints: [orderBy("time_start", "desc")],
  });

  // Filter out sessions without time_end (active sessions) on the client side
  const completedSessions = useMemo(() => {
    if (data) {
      return data.filter((session) => session.time_end !== null && session.time_end !== undefined);
    }
    return [];
  }, [data]);

  // Load basic analytics data (always succeeds)
  const loadAnalytics = useCallback(async (liveSessions: LiveSession[]) => {
    try {
      console.log("Loading live session analytics...");
      setIsAnalyticsLoading(true);
      const analyticsResult = await getLiveSessionAnalytics(liveSessions);
      setAnalyticsData(analyticsResult);
      
      // Also load AI insights initially
      if (analyticsResult.insights.length > 0 && analyticsResult.recommendations.length > 0) {
        setAiInsights(analyticsResult.insights);
        setAiRecommendations(analyticsResult.recommendations);
        setAiError(null);
      }
    } catch (err) {
      console.error("Error loading live session analytics:", err);
      // Don't show error for basic analytics failure since our updated API should handle this gracefully
      setAnalyticsData(null);
      toast({
        title: "Analytics Error",
        description: "Failed to load live session analytics. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyticsLoading(false);
    }
  }, []);

  // Load AI insights separately
  const loadAIInsights = useCallback(async (liveSessions: LiveSession[]) => {
    try {
      console.log("Loading AI insights...");
      setIsAILoading(true);
      setAiError(null);
      const aiResult = await getLiveSessionAIInsights(liveSessions);
      setAiInsights(aiResult.insights);
      setAiRecommendations(aiResult.recommendations);
    } catch (err) {
      console.error("Error loading AI insights:", err);
      setAiError(err instanceof Error ? err.message : "Failed to load AI insights");
      setAiInsights(null);
      setAiRecommendations(null);
    } finally {
      setIsAILoading(false);
    }
  }, []);

  useEffect(() => {
    if (completedSessions.length > 0) {
      loadAnalytics(completedSessions);
      // Also try to load AI insights if they weren't included in the analytics
      loadAIInsights(completedSessions);
    }
  }, [completedSessions, loadAnalytics, loadAIInsights]);

  function refreshAnalytics() {
    if (completedSessions.length > 0) {
      loadAnalytics(completedSessions);
    }
  }

  function refreshAIInsights() {
    if (completedSessions.length > 0) {
      loadAIInsights(completedSessions);
    }
  }

  return (
    <LiveSessionsContext.Provider
      value={{
        liveSessions: completedSessions,
        isLoading,
        error,
        analyticsData,
        isAnalyticsLoading,
        aiInsights,
        aiRecommendations,
        isAILoading,
        aiError,
        refreshAnalytics,
        refreshAIInsights,
      }}
    >
      {children}
    </LiveSessionsContext.Provider>
  );
}

export default LiveSessionsProvider;
