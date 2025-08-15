"use client";

import { useCallback, useState, type ReactNode } from "react";
import { LiveModeContext, type LiveModeContextType } from "../../types/live-mode";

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
    setIsLive,
    toggleLive,
  };

  return <LiveModeContext.Provider value={value}>{children}</LiveModeContext.Provider>;
}
