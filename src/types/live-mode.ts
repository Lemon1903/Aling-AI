import { createContext } from "react";

export type LiveModeState = {
  isLive: boolean;
};

export type LiveModeActions = {
  setIsLive: (live: boolean) => void;
  toggleLive: () => void;
};

export type LiveModeContextType = LiveModeState & LiveModeActions;

export const LiveModeContext = createContext<LiveModeContextType | undefined>(undefined);
