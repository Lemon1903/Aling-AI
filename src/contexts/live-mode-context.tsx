"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

type LiveModeState = {
  isLive: boolean;
};

type LiveModeActions = {
  toggleLive: () => void;
  setIsLive: (isLive: boolean) => void;
};

type LiveModeContextType = LiveModeState & LiveModeActions;

const LiveModeContext = createContext<LiveModeContextType | undefined>(undefined);

interface LiveModeProviderProps {
  children: ReactNode;
  initialState?: boolean;
}

export function LiveModeProvider({ children, initialState = false }: LiveModeProviderProps) {
  const [isLive, setIsLiveState] = useState(initialState);

  const toggleLive = useCallback(() => {
    setIsLiveState((prev) => !prev);
  }, []);

  const setIsLive = useCallback((value: boolean) => {
    setIsLiveState(value);
  }, []);

  const value: LiveModeContextType = {
    isLive,
    toggleLive,
    setIsLive,
  };

  return <LiveModeContext.Provider value={value}>{children}</LiveModeContext.Provider>;
}

export function useLiveMode() {
  const context = useContext(LiveModeContext);
  if (context === undefined) {
    throw new Error("useLiveMode must be used within a LiveModeProvider");
  }
  return context;
}
