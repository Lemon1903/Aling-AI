import type { FirebaseError } from "firebase/app";
import { orderBy, where } from "firebase/firestore";
import { createContext, useCallback, useEffect, useState, type ReactNode } from "react";

import { liveSessionConverter } from "@/converters/live-session-converter";
import useRealtimeData from "@/hooks/useRealtimeData";
import {
  getAILiveSessionInsights,
  getLiveSessionAnalytics,
} from "@/services/live-session-analytics-api";
import type { LiveSession } from "@/types/global";
import type {
  LiveSessionAnalytics,
  LiveSessionInsight,
  LiveSessionRecommendation,
} from "@/types/live-analytics";

interface State {
  liveSessions?: LiveSession[];
  isLoading: boolean;
  error: FirebaseError | null;
  analyticsData: LiveSessionAnalytics | null;
  aiInsights: LiveSessionInsight[] | null;
  aiRecommendations: LiveSessionRecommendation[] | null;
  isAILoading: boolean;
  aiError: string | null;
}

interface Actions {
  refreshAIInsights: () => void;
}

const LiveSessionsContext = createContext<(State & Actions) | null>(null);

export { LiveSessionsContext };

function LiveSessionsProvider({ children }: { children: ReactNode }) {
  const [analyticsData, setAnalyticsData] = useState<LiveSessionAnalytics | null>(null);
  const [aiInsights, setAiInsights] = useState<LiveSessionInsight[] | null>(null);
  // prettier-ignore
  const [aiRecommendations, setAiRecommendations] = useState<LiveSessionRecommendation[] | null>(null);
  const [isAILoading, setIsAILoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const {
    data: liveSessions,
    isLoading,
    error,
  } = useRealtimeData<LiveSession>({
    collectionName: "live_sessions",
    converter: liveSessionConverter,
    queryConstraints: [where("time_end", "!=", null), orderBy("time_start", "desc")],
  });

  // Load basic analytics data (always succeeds)
  const loadAnalytics = useCallback((liveSessions: LiveSession[]) => {
    const analyticsResult = getLiveSessionAnalytics(liveSessions);
    setAnalyticsData(analyticsResult);
    return analyticsResult;
  }, []);

  // Load AI insights separately
  const loadAIInsights = useCallback(async (analyticsData: LiveSessionAnalytics) => {
    try {
      setIsAILoading(true);
      const aiResult = await getAILiveSessionInsights(analyticsData);
      setAiInsights(aiResult.insights);
      setAiRecommendations(aiResult.recommendations);
    } catch (err) {
      console.error("Error loading AI insights:", err);
      setAiError(err instanceof Error ? err.message : "Failed to load AI insights");
      setAiInsights(null);
      setAiRecommendations(null);
    } finally {
      setIsAILoading(false);
      setAiError(null);
    }
  }, []);

  useEffect(() => {
    if (liveSessions && liveSessions.length > 0) {
      const analyticsData = loadAnalytics(liveSessions);
      loadAIInsights(analyticsData);
    }
  }, [liveSessions, loadAnalytics, loadAIInsights]);

  function refreshAIInsights() {
    if (analyticsData) {
      loadAIInsights(analyticsData);
    }
  }

  return (
    <LiveSessionsContext.Provider
      value={{
        liveSessions,
        isLoading,
        error,
        analyticsData,
        aiInsights,
        aiRecommendations,
        isAILoading,
        aiError,
        refreshAIInsights,
      }}
    >
      {children}
    </LiveSessionsContext.Provider>
  );
}

export default LiveSessionsProvider;
