import type { FirebaseError } from "firebase/app";
import React, { createContext, type ReactNode } from "react";

import { liveSessionConverter } from "@/converters/live-session-converter";
import useRealtimeData from "@/hooks/useRealtimeData";
import type { LiveSession } from "@/types/global";
import { orderBy } from "firebase/firestore";

interface State {
  liveSessions?: LiveSession[];
  isLoading: boolean;
  error: FirebaseError | null;
}

const LiveSessionsContext = createContext<State | null>(null);

function LiveSessionsProvider({ children }: { children: ReactNode }) {
  const { data, isLoading, error } = useRealtimeData<LiveSession>({
    collectionName: "live_sessions",
    converter: liveSessionConverter,
    queryConstraints: [orderBy("time_start", "desc")],
  });

  // Filter out sessions without time_end (active sessions) on the client side
  const completedSessions = data?.filter(session => session.time_end !== null && session.time_end !== undefined) || [];

  return (
    <LiveSessionsContext.Provider
      value={{
        liveSessions: completedSessions,
        isLoading,
        error,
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
