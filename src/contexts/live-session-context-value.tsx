import { createContext } from "react";
import type { LiveSession } from "@/types/global";

export interface LiveSessionContextValue {
  currentSession: LiveSession | null;
  isSessionActive: boolean;
  sessionProducts: string[];
  startSession: (products: string[]) => Promise<LiveSession>;
  endSession: () => Promise<void>;
  updateViewers: (count: number) => Promise<void>;
  addTransaction: (transactionId: string) => Promise<void>;
  isLoading: boolean;
  error: Error | null;
}

export const LiveSessionContext = createContext<LiveSessionContextValue | null>(null);
