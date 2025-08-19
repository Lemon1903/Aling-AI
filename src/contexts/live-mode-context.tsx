"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

type LiveModeState = {
  isLive: boolean;
};

type LiveModeActions = {
  toggleLive: () => void;
};

type LiveModeContextType = LiveModeState & LiveModeActions;

const LiveModeContext = createContext<LiveModeContextType | undefined>(undefined);

interface LiveModeProviderProps {
  children: ReactNode;
  initialState?: boolean;
}

export function LiveModeProvider({ children, initialState = false }: LiveModeProviderProps) {
  const [isLive, setIsLive] = useState(initialState);

  const toggleLive = useCallback(() => {
    setIsLive((prev) => !prev);
  }, []);

  const value: LiveModeContextType = {
    isLive,
    toggleLive,
  };

  return <LiveModeContext.Provider value={value}>{children}</LiveModeContext.Provider>;
}

export function useLiveMode() {
  const context = useContext(LiveModeContext);
  if (!context) {
    throw new Error("useLiveMode must be used within a LiveModeProvider");
  }
  return context;
}
