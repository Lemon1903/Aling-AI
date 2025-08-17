"use client";

import { useContext } from "react";
import { LiveModeContext } from "../../types/live-mode";

export function useLiveMode() {
  const context = useContext(LiveModeContext);
  if (!context) {
    throw new Error("useLiveMode must be used within a LiveModeProvider");
  }
  return context;
}
