"use client";

import { cn } from "@/lib/utils";

interface LiveModeBannerProps {
  isLive: boolean;
  onToggle: () => void;
}

export default function LiveModeBanner({ isLive, onToggle }: LiveModeBannerProps) {
  return (
    <div className="pointer-events-none fixed top-0 left-0 z-50 flex w-full justify-center">
      <div
        className={cn(
          "pointer-events-auto mt-2 rounded-lg bg-gray-300 px-4 py-2 font-semibold text-gray-700 shadow-lg transition-all duration-300",
          isLive && "bg-green-600 text-white",
        )}
      >
        Live Mode: {isLive ? "ON" : "OFF"}
        <button
          className="ml-4 rounded border border-white/30 px-3 py-1 text-xs font-bold text-inherit transition-all duration-200 hover:scale-105"
          onClick={onToggle}
        >
          Toggle
        </button>
      </div>
    </div>
  );
}
