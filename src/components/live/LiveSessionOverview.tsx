import { Clock, DollarSign, Eye, Info, ShoppingCart, Users } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useTheme } from "@/contexts/theme-context";
import { useLiveSession } from "@/hooks/useLiveSession";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useTempTransactions } from "@/stores/useTempTransactions";

export function LiveSessionOverview() {
  const { currentSession, isSessionActive } = useLiveSession();
  const { theme } = useTheme();
  const { tempTransactions } = useTempTransactions();
  const [duration, setDuration] = useState<number>(0);

  // Format date for display
  const formatDate = (date: Date | null) => {
    if (!date) return "N/A";
    return date.toLocaleString();
  };

  // Calculate and update session duration
  useEffect(() => {
    if (!isSessionActive || !currentSession?.time_start) {
      setDuration(0);
      return;
    }

    const calculateDuration = () => {
      const now = new Date();
      const start = currentSession.time_start!;
      const diffInMs = now.getTime() - start.getTime();
      return Math.floor(diffInMs / 1000); // duration in seconds
    };

    // Update duration immediately
    setDuration(calculateDuration());

    // Then update every second
    const interval = setInterval(() => {
      setDuration(calculateDuration());
    }, 1000);

    return () => clearInterval(interval);
  }, [currentSession, isSessionActive]);

  // Format duration as HH:MM:SS
  const formatDuration = (seconds: number) => {
    if (seconds <= 0) return "00:00:00";

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return [
      hours.toString().padStart(2, "0"),
      minutes.toString().padStart(2, "0"),
      secs.toString().padStart(2, "0"),
    ].join(":");
  };

  // Get current viewer count (most recent entry) - simplified dependencies
  const getCurrentViewerCount = useCallback(() => {
    if (!currentSession?.viewers?.length) return 0;

    const sortedViewers = [...currentSession.viewers].sort((a, b) => {
      const dateA = a.timestamp instanceof Date ? a.timestamp.getTime() : 0;
      const dateB = b.timestamp instanceof Date ? b.timestamp.getTime() : 0;
      return dateB - dateA; // Latest first
    });

    return sortedViewers[0].count;
  }, [currentSession?.viewers]); // Include the full viewers array

  // Calculate total profit including temporary transactions
  const calculateTotalProfit = useCallback(() => {
    const sessionProfit = currentSession?.profit || 0;
    const tempProfit = tempTransactions.reduce((total, tx) => {
      return total + tx.price * tx.quantity;
    }, 0);
    return sessionProfit + tempProfit;
  }, [currentSession?.profit, tempTransactions]);

  // Calculate total transactions including temporary ones
  const calculateTotalTransactions = useCallback(() => {
    const sessionTransactions = currentSession?.transactions?.length || 0;
    const tempTransactionCount = tempTransactions.length;
    return sessionTransactions + tempTransactionCount;
  }, [currentSession?.transactions?.length, tempTransactions.length]);

  if (!currentSession) {
    return (
      <TooltipProvider>
        <div className="flex h-full flex-col">
          <Card
            className={cn(
              "w-full flex-1 border",
              theme === "dark" ? "border-slate-600 bg-slate-800/50" : "border-gray-200",
            )}
          >
            <CardHeader className="px-3 py-2 sm:px-4 sm:py-3 md:pb-3">
              <CardTitle
                className={cn(
                  "flex items-center gap-2 text-sm sm:text-base",
                  theme === "dark" ? "text-white" : "text-gray-900",
                )}
              >
                <div className="flex items-center gap-2">
                  <Users
                    className={cn(
                      "h-5 w-5",
                      theme === "dark" ? "text-purple-400" : "text-purple-600",
                    )}
                  />
                  Live Session Overview
                </div>
              </CardTitle>
            <p className={cn("text-sm", theme === "dark" ? "text-slate-400" : "text-gray-600")}>
              No active session
            </p>
          </CardHeader>
          <CardContent className="flex-1 p-2 sm:p-4">
            <div className="flex min-h-[200px] flex-col items-center justify-center p-8 text-center">
              <div
                className={cn(
                  "mb-4 rounded-full p-4",
                  theme === "dark" ? "bg-slate-700/50" : "bg-gray-100",
                )}
              >
                <Users
                  className={cn("h-8 w-8", theme === "dark" ? "text-slate-400" : "text-gray-400")}
                />
              </div>
              <p
                className={cn(
                  "mb-2 text-lg font-semibold",
                  theme === "dark" ? "text-slate-300" : "text-gray-700",
                )}
              >
                No Active Session
              </p>
              <p className={cn("text-sm", theme === "dark" ? "text-slate-400" : "text-gray-500")}>
                Start a live session to view real-time statistics and metrics
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
      </TooltipProvider>
    );
  }

  return (
    <TooltipProvider>
      <div className="flex h-full flex-col">
        <Card
          className={cn(
            "w-full flex-1 border",
            theme === "dark" ? "border-slate-600 bg-slate-800/50" : "border-gray-200",
          )}
        >
          <CardHeader className="px-3 py-2 sm:px-4 sm:py-3 md:pb-3">
                          <CardTitle
                className={cn(
                  "flex items-center gap-2 text-sm sm:text-base",
                  theme === "dark" ? "text-white" : "text-gray-900",
                )}
              >
                <div className="flex items-center gap-2">
                  <Users
                    className={cn("h-5 w-5", theme === "dark" ? "text-purple-400" : "text-purple-600")}
                  />
                  Live Session Overview
                </div>
              </CardTitle>
          <p className={cn("text-sm", theme === "dark" ? "text-slate-400" : "text-gray-600")}>
            {isSessionActive ? "Session is currently live" : "Session has ended"}
          </p>
        </CardHeader>
        <CardContent className="flex-1 p-2 sm:p-4">
          <ScrollArea className="h-[400px] pr-4 md:h-[500px]">
            <div className="space-y-6">
              {/* Session Info Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div
                  className={cn(
                    "rounded-xl border p-4 transition-all hover:shadow-sm",
                    theme === "dark"
                      ? "border-slate-600 bg-gradient-to-br from-slate-700/50 to-slate-800/30"
                      : "border-gray-200 bg-gradient-to-br from-white to-gray-50/50",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "rounded-lg p-2",
                        theme === "dark" ? "bg-purple-900/30" : "bg-purple-100",
                      )}
                    >
                      <Users
                        className={cn(
                          "h-4 w-4",
                          theme === "dark" ? "text-purple-400" : "text-purple-600",
                        )}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          "text-xs font-medium tracking-wider uppercase",
                          theme === "dark" ? "text-slate-400" : "text-gray-500",
                        )}
                      >
                        Session ID
                      </p>
                      <p
                        className={cn(
                          "truncate font-mono text-sm font-semibold",
                          theme === "dark" ? "text-slate-200" : "text-gray-800",
                        )}
                      >
                        {currentSession.id?.substring(0, 12) || "N/A"}...
                      </p>
                    </div>
                  </div>
                </div>

                <div
                  className={cn(
                    "rounded-xl border p-4 transition-all hover:shadow-sm",
                    theme === "dark"
                      ? "border-slate-600 bg-gradient-to-br from-slate-700/50 to-slate-800/30"
                      : "border-gray-200 bg-gradient-to-br from-white to-gray-50/50",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "rounded-lg p-2",
                        theme === "dark" ? "bg-blue-900/30" : "bg-blue-100",
                      )}
                    >
                      <Clock
                        className={cn(
                          "h-4 w-4",
                          theme === "dark" ? "text-blue-400" : "text-blue-600",
                        )}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          "text-xs font-medium tracking-wider uppercase",
                          theme === "dark" ? "text-slate-400" : "text-gray-500",
                        )}
                      >
                        Started At
                      </p>
                      <p
                        className={cn(
                          "truncate text-sm font-semibold",
                          theme === "dark" ? "text-slate-200" : "text-gray-800",
                        )}
                      >
                        {formatDate(currentSession.time_start)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Live Viewer Count - Prominent Display */}
              <div
                className={cn(
                  "relative overflow-hidden rounded-2xl border-2 p-6 text-center",
                  theme === "dark"
                    ? "border-purple-500/30 bg-gradient-to-br from-purple-900/40 to-purple-800/20"
                    : "border-purple-300/50 bg-gradient-to-br from-purple-50 to-purple-100/80",
                )}
              >
                {/* Background decoration */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-30"></div>

                <div className="relative z-10">
                  <div className="mb-3 flex items-center justify-center gap-2">
                    <div
                      className={cn(
                        "rounded-full p-2",
                        theme === "dark" ? "bg-purple-800/50" : "bg-purple-200/70",
                      )}
                    >
                      <Eye
                        className={cn(
                          "h-5 w-5",
                          theme === "dark" ? "text-purple-300" : "text-purple-700",
                        )}
                      />
                    </div>
                    <span
                      className={cn(
                        "text-sm font-semibold tracking-wide",
                        theme === "dark" ? "text-purple-200" : "text-purple-800",
                      )}
                    >
                      Live Viewers
                    </span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info
                          className={cn(
                            "h-4 w-4 cursor-help opacity-50 hover:opacity-100 transition-opacity",
                            theme === "dark" ? "text-purple-300 hover:text-purple-200" : "text-purple-700 hover:text-purple-800"
                          )}
                        />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="text-xs">Mockup Functionality</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <div
                    className={cn(
                      "mb-2 text-4xl font-bold tracking-tight",
                      theme === "dark" ? "text-purple-100" : "text-purple-900",
                    )}
                  >
                    {getCurrentViewerCount()}
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <div
                      className={cn(
                        "h-2 w-2 animate-pulse rounded-full",
                        isSessionActive
                          ? "bg-green-500"
                          : theme === "dark"
                            ? "bg-gray-500"
                            : "bg-gray-400",
                      )}
                    ></div>
                    <span
                      className={cn(
                        "text-xs font-medium",
                        theme === "dark" ? "text-purple-300" : "text-purple-700",
                      )}
                    >
                      {isSessionActive ? "Real-time updates" : "Session ended"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {/* Duration */}
                <div
                  className={cn(
                    "group rounded-xl border p-4 transition-all hover:scale-105 hover:shadow-md",
                    theme === "dark"
                      ? "border-slate-600 bg-gradient-to-br from-blue-900/20 to-slate-800/30 hover:border-blue-500/50"
                      : "border-gray-200 bg-gradient-to-br from-blue-50 to-white hover:border-blue-300/50",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "rounded-lg p-2 transition-colors group-hover:scale-110",
                        theme === "dark" ? "bg-blue-900/50" : "bg-blue-100",
                      )}
                    >
                      <Clock
                        className={cn(
                          "h-5 w-5",
                          theme === "dark" ? "text-blue-400" : "text-blue-600",
                        )}
                      />
                    </div>
                    <div className="flex-1">
                      <p
                        className={cn(
                          "text-xs font-medium tracking-wider uppercase",
                          theme === "dark" ? "text-slate-400" : "text-gray-500",
                        )}
                      >
                        Duration
                      </p>
                      <p
                        className={cn(
                          "font-mono text-lg font-bold",
                          theme === "dark" ? "text-blue-300" : "text-blue-700",
                        )}
                      >
                        {formatDuration(duration)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Transactions */}
                <div
                  className={cn(
                    "group rounded-xl border p-4 transition-all hover:scale-105 hover:shadow-md",
                    theme === "dark"
                      ? "border-slate-600 bg-gradient-to-br from-green-900/20 to-slate-800/30 hover:border-green-500/50"
                      : "border-gray-200 bg-gradient-to-br from-green-50 to-white hover:border-green-300/50",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "rounded-lg p-2 transition-colors group-hover:scale-110",
                        theme === "dark" ? "bg-green-900/50" : "bg-green-100",
                      )}
                    >
                      <ShoppingCart
                        className={cn(
                          "h-5 w-5",
                          theme === "dark" ? "text-green-400" : "text-green-600",
                        )}
                      />
                    </div>
                    <div className="flex-1">
                      <p
                        className={cn(
                          "text-xs font-medium tracking-wider uppercase",
                          theme === "dark" ? "text-slate-400" : "text-gray-500",
                        )}
                      >
                        Orders
                      </p>
                      <p
                        className={cn(
                          "font-mono text-lg font-bold",
                          theme === "dark" ? "text-green-300" : "text-green-700",
                        )}
                      >
                        {calculateTotalTransactions()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Profit */}
                <div
                  className={cn(
                    "group rounded-xl border p-4 transition-all hover:scale-105 hover:shadow-md",
                    theme === "dark"
                      ? "border-slate-600 bg-gradient-to-br from-yellow-900/20 to-slate-800/30 hover:border-yellow-500/50"
                      : "border-gray-200 bg-gradient-to-br from-yellow-50 to-white hover:border-yellow-300/50",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "rounded-lg p-2 transition-colors group-hover:scale-110",
                        theme === "dark" ? "bg-yellow-900/50" : "bg-yellow-100",
                      )}
                    >
                      <DollarSign
                        className={cn(
                          "h-5 w-5",
                          theme === "dark" ? "text-yellow-400" : "text-yellow-600",
                        )}
                      />
                    </div>
                    <div className="flex-1">
                      <p
                        className={cn(
                          "text-xs font-medium tracking-wider uppercase",
                          theme === "dark" ? "text-slate-400" : "text-gray-500",
                        )}
                      >
                        Profit
                      </p>
                      <p
                        className={cn(
                          "font-mono text-lg font-bold",
                          theme === "dark" ? "text-yellow-300" : "text-yellow-700",
                        )}
                      >
                        {formatCurrency(calculateTotalProfit())}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status */}
              <div
                className={cn(
                  "rounded-xl border p-4 transition-all",
                  theme === "dark"
                    ? "border-slate-600 bg-gradient-to-r from-slate-700/50 to-slate-800/30"
                    : "border-gray-200 bg-gradient-to-r from-white to-gray-50/50",
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "rounded-lg p-2",
                        isSessionActive
                          ? theme === "dark"
                            ? "bg-green-900/30"
                            : "bg-green-100"
                          : theme === "dark"
                            ? "bg-gray-700/30"
                            : "bg-gray-100",
                      )}
                    >
                      <div
                        className={cn(
                          "h-3 w-3 rounded-full",
                          isSessionActive
                            ? "animate-pulse bg-green-500"
                            : theme === "dark"
                              ? "bg-gray-400"
                              : "bg-gray-500",
                        )}
                      ></div>
                    </div>
                    <div>
                      <p
                        className={cn(
                          "text-xs font-medium tracking-wider uppercase",
                          theme === "dark" ? "text-slate-400" : "text-gray-500",
                        )}
                      >
                        Session Status
                      </p>
                      <p
                        className={cn(
                          "text-sm font-semibold",
                          theme === "dark" ? "text-slate-200" : "text-gray-800",
                        )}
                      >
                        {isSessionActive ? "Live Session" : "Session Ended"}
                      </p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold shadow-sm",
                      isSessionActive
                        ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                        : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
                    )}
                  >
                    {isSessionActive ? (
                      <>
                        <div className="h-2 w-2 animate-pulse rounded-full bg-red-500"></div>
                        LIVE
                      </>
                    ) : (
                      "ENDED"
                    )}
                  </span>
                </div>
              </div>
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
    </TooltipProvider>
  );
}
