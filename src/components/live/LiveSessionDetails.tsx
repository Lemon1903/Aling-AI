import { useEffect, useState } from "react";
import { Clock, DollarSign, ShoppingCart, Users } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLiveSession } from "@/contexts/live-session-context";
import { useTheme } from "@/contexts/theme-context";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format";

export function LiveSessionDetails() {
  const { currentSession, isSessionActive } = useLiveSession();
  const { theme } = useTheme();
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

  // Get current viewer count (most recent entry)
  const getCurrentViewerCount = () => {
    if (!currentSession?.viewers?.length) return 0;

    const sortedViewers = [...currentSession.viewers].sort((a, b) => {
      const dateA = a.timestamp instanceof Date ? a.timestamp.getTime() : 0;
      const dateB = b.timestamp instanceof Date ? b.timestamp.getTime() : 0;
      return dateB - dateA; // Latest first
    });

    return sortedViewers[0].count;
  };

  if (!currentSession) {
    return (
      <Card
        className={cn(
          "w-full border",
          theme === "dark" ? "border-slate-600 bg-slate-800/50" : "border-gray-200",
        )}
      >
        <CardHeader className="px-4 py-3">
          <CardTitle className="text-lg">Live Session Details</CardTitle>
        </CardHeader>
        <CardContent className="px-4 py-3">
          <div className="flex flex-col items-center justify-center p-6 text-center">
            <p className={cn("text-sm", theme === "dark" ? "text-slate-300" : "text-gray-500")}>
              No active session
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      className={cn(
        "w-full border",
        theme === "dark" ? "border-slate-600 bg-slate-800/50" : "border-gray-200",
      )}
    >
      <CardHeader className="px-4 py-3">
        <CardTitle className="text-lg">Live Session Details</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 px-4 py-3">
        {/* Session ID and Date */}
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <p
              className={cn("font-semibold", theme === "dark" ? "text-slate-300" : "text-gray-700")}
            >
              Session ID
            </p>
            <p className={theme === "dark" ? "text-slate-400" : "text-gray-500"}>
              {currentSession.id?.substring(0, 8) || "N/A"}...
            </p>
          </div>
          <div>
            <p
              className={cn("font-semibold", theme === "dark" ? "text-slate-300" : "text-gray-700")}
            >
              Started
            </p>
            <p className={theme === "dark" ? "text-slate-400" : "text-gray-500"}>
              {formatDate(currentSession.time_start)}
            </p>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {/* Duration */}
          <div
            className={cn(
              "flex flex-col items-center justify-center rounded-md p-2",
              theme === "dark" ? "bg-slate-700/50" : "bg-gray-100/80",
            )}
          >
            <Clock
              className={cn("mb-1 h-4 w-4", theme === "dark" ? "text-blue-400" : "text-blue-600")}
            />
            <span className="text-center text-xs">Duration</span>
            <span
              className={cn(
                "font-mono text-sm font-medium",
                theme === "dark" ? "text-white" : "text-gray-900",
              )}
            >
              {formatDuration(duration)}
            </span>
          </div>

          {/* Transactions */}
          <div
            className={cn(
              "flex flex-col items-center justify-center rounded-md p-2",
              theme === "dark" ? "bg-slate-700/50" : "bg-gray-100/80",
            )}
          >
            <ShoppingCart
              className={cn("mb-1 h-4 w-4", theme === "dark" ? "text-green-400" : "text-green-600")}
            />
            <span className="text-center text-xs">Orders</span>
            <span
              className={cn(
                "font-mono text-sm font-medium",
                theme === "dark" ? "text-white" : "text-gray-900",
              )}
            >
              {currentSession.transactions?.length || 0}
            </span>
          </div>

          {/* Viewers */}
          <div
            className={cn(
              "flex flex-col items-center justify-center rounded-md p-2",
              theme === "dark" ? "bg-slate-700/50" : "bg-gray-100/80",
            )}
          >
            <Users
              className={cn(
                "mb-1 h-4 w-4",
                theme === "dark" ? "text-purple-400" : "text-purple-600",
              )}
            />
            <span className="text-center text-xs">Viewers</span>
            <span
              className={cn(
                "font-mono text-sm font-medium",
                theme === "dark" ? "text-white" : "text-gray-900",
              )}
            >
              {getCurrentViewerCount()}
            </span>
          </div>

          {/* Profit */}
          <div
            className={cn(
              "flex flex-col items-center justify-center rounded-md p-2",
              theme === "dark" ? "bg-slate-700/50" : "bg-gray-100/80",
            )}
          >
            <DollarSign
              className={cn(
                "mb-1 h-4 w-4",
                theme === "dark" ? "text-yellow-400" : "text-yellow-600",
              )}
            />
            <span className="text-center text-xs">Profit</span>
            <span
              className={cn(
                "font-mono text-sm font-medium",
                theme === "dark" ? "text-white" : "text-gray-900",
              )}
            >
              {formatCurrency(currentSession.profit || 0)}
            </span>
          </div>
        </div>

        {/* Status */}
        <div className="pt-2">
          <div className="flex items-center justify-between">
            <p
              className={cn(
                "text-sm font-semibold",
                theme === "dark" ? "text-slate-300" : "text-gray-700",
              )}
            >
              Status
            </p>
            <span
              className={cn(
                "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                isSessionActive
                  ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                  : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
              )}
            >
              {isSessionActive ? "Live" : "Ended"}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
