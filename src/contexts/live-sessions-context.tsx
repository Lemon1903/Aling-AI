import type { FirebaseError } from "firebase/app";
import React, { createContext, type ReactNode } from "react";

import { liveSessionConverter } from "@/converters/live-session-converter";
import useRealtimeData from "@/hooks/useRealtimeData";
import type { LiveSession } from "@/types/global";
import { orderBy, where } from "firebase/firestore";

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
    queryConstraints: [where("time_end", "!=", null), orderBy("time_start", "desc")],
  });

  return (
    <LiveSessionsContext.Provider
      value={{
        liveSessions: data,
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
