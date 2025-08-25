import type { FirebaseError } from "firebase/app";
import React, { createContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { liveSessionConverter } from "@/converters/live-session-converter";
import { toast } from "@/hooks/use-toast";
import useRealtimeData from "@/hooks/useRealtimeData";
import { getLiveSessionAnalytics } from "@/services/live-session-analytics-api";
import type { LiveSession } from "@/types/global";
import type { LiveSessionAnalytics } from "@/types/live-analytics";
import { orderBy } from "firebase/firestore";

interface State {
  liveSessions?: LiveSession[];
  isLoading: boolean;
  error: FirebaseError | null;
  aiAnalysis: LiveSessionAnalytics | null;
  isAnalysisLoading: boolean;
  analysisError: string | null;
}

interface Actions {
  refreshAnalytics: () => void;
}

const LiveSessionsContext = createContext<(State & Actions) | null>(null);

function LiveSessionsProvider({ children }: { children: ReactNode }) {
  const [aiAnalysis, setAiAnalysis] = useState<LiveSessionAnalytics | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [isAnalysisLoading, setIsAnalysisLoading] = useState(true);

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

  // Load analytics data on component mount
  const loadAnalytics = async (liveSessions: LiveSession[]) => {
    try {
      console.log("Loading live session analytics...");
      setIsAnalysisLoading(true);
      const analyticsData = await getLiveSessionAnalytics(liveSessions);
      setAiAnalysis(analyticsData);
    } catch (err) {
      console.error("Error loading live session analytics:", err);
      setAnalysisError(err instanceof Error ? err.message : "Failed to load analytics");
      toast({
        title: "Analytics Error",
        description: "Failed to load live session analytics. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAnalysisLoading(false);
    }
  };

  useEffect(() => {
    if (completedSessions.length > 0) {
      loadAnalytics(completedSessions);
    }
  }, [completedSessions]);

  function refreshAnalytics() {
    if (completedSessions.length > 0) {
      loadAnalytics(completedSessions);
    }
  }

  return (
    <LiveSessionsContext.Provider
      value={{
        liveSessions: completedSessions,
        isLoading,
        error,
        aiAnalysis,
        isAnalysisLoading,
        analysisError,
        refreshAnalytics,
      }}
    >
      {children}
    </LiveSessionsContext.Provider>
  );
}

export function useLiveSessions() {
  const context = React.useContext(LiveSessionsContext);
  if (!context) {
    throw new Error("useLiveSessions must be used within a LiveSessionsProvider");
  }
  return context;
}

export default LiveSessionsProvider;
