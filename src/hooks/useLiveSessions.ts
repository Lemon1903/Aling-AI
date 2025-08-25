import React from "react";
import { LiveSessionsContext } from "@/contexts/live-sessions-context";

export function useLiveSessions() {
  const context = React.useContext(LiveSessionsContext);
  if (!context) {
    throw new Error("useLiveSessions must be used within a LiveSessionsProvider");
  }
  return context;
}
