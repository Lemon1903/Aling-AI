import { useContext } from "react";
import { LiveSessionContext, type LiveSessionContextValue } from "@/contexts/live-session-context";

export function useLiveSession(): LiveSessionContextValue {
  const context = useContext(LiveSessionContext);

  if (!context) {
    throw new Error("useLiveSession must be used within a LiveSessionProvider");
  }

  return context;
}
