import { useEffect, useState, useCallback, useRef } from "react";
import { Clock, DollarSign, ShoppingCart, Users, Eye } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLiveSession } from "@/hooks/useLiveSession";
import { useTheme } from "@/contexts/theme-context";
import { useTempTransactions } from "@/stores/useTempTransactions";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format";

export function LiveSessionOverview() {
  const { currentSession, isSessionActive, updateViewers } = useLiveSession();
  const { theme } = useTheme();
  const { transactions: tempTransactions } = useTempTransactions();
  const { toast } = useToast();
  const [duration, setDuration] = useState<number>(0);
  const [viewerCount, setViewerCount] = useState<number>(0);
  const lastIncrementRef = useRef<number>(0); // Track the last incremented count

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

  // Initialize viewer count when session starts
  useEffect(() => {
    if (currentSession?.viewers?.length) {
      const currentCount = getCurrentViewerCount();
      setViewerCount((prevCount) => Math.max(prevCount, currentCount)); // Never decrease
    } else if (!currentSession) {
      setViewerCount(0); // Reset when no session
    }
  }, [currentSession?.id, getCurrentViewerCount]);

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

  // Automatic viewer increment effect - only increments, never decrements
  useEffect(() => {
    if (!isSessionActive) return;

    let timeoutId: NodeJS.Timeout;

    const scheduleNextIncrement = () => {
      // Random interval between 5-10 seconds (5000-10000ms)
      const randomInterval = Math.floor(Math.random() * 5000) + 5000;

      timeoutId = setTimeout(() => {
        // Random increment between +1 to +5
        const randomIncrement = Math.floor(Math.random() * 5) + 1;

        setViewerCount((prevCount) => {
          const newCount = prevCount + randomIncrement;

          // Update viewers in the context with the new count
          updateViewers(newCount)
            .then(() => {
              console.log(
                `Auto-incremented viewers by +${randomIncrement} from ${prevCount} to ${newCount}`,
              );
            })
            .catch((error) => {
              console.error("Failed to auto-increment viewers:", error);
            });

          return newCount;
        });

        // Schedule the next increment
        scheduleNextIncrement();
      }, randomInterval);
    };

    // Start the first increment after session becomes active
    scheduleNextIncrement();

    // Cleanup timeout on unmount or when session becomes inactive
    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [isSessionActive, updateViewers]); // Only depend on session activity

  // Handle viewer count adjustments with toast notifications
  const adjustViewerCount = async (adjustment: number) => {
    const newCount = Math.max(0, viewerCount + adjustment);
    setViewerCount(newCount);

    try {
      await updateViewers(newCount);
      toast({
        title: "Viewer Count Updated",
        description: `Viewers ${adjustment > 0 ? "increased" : "decreased"} by ${Math.abs(adjustment)} to ${newCount}`,
        duration: 2000,
      });
    } catch (error) {
      console.error("Failed to update viewer count:", error);
      toast({
        title: "Update Failed",
        description: "Failed to update viewer count. Please try again.",
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  // Handle manual viewer count update with toast
  const handleManualUpdate = async () => {
    if (viewerCount >= 0) {
      try {
        await updateViewers(viewerCount);
        toast({
          title: "Viewer Count Set",
          description: `Viewer count manually set to ${viewerCount}`,
          duration: 2000,
        });
      } catch (error) {
        console.error("Failed to update viewer count:", error);
        toast({
          title: "Update Failed",
          description: "Failed to update viewer count. Please try again.",
          variant: "destructive",
          duration: 3000,
        });
      }
    }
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
          <CardTitle className="flex items-center gap-2 text-lg">
            <Users
              className={cn("h-5 w-5", theme === "dark" ? "text-purple-400" : "text-purple-600")}
            />
            Live Session Overview
          </CardTitle>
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
        <CardTitle className="flex items-center gap-2 text-lg">
          <Users
            className={cn("h-5 w-5", theme === "dark" ? "text-purple-400" : "text-purple-600")}
          />
          Live Session Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 px-4 py-3">
        {/* Session Info */}
        <div className="grid grid-cols-2 gap-3 text-sm">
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

        {/* Live Viewer Count - Prominent Display */}
        <div
          className={cn(
            "rounded-lg border-2 p-4 text-center",
            theme === "dark"
              ? "border-purple-600/30 bg-gradient-to-br from-purple-900/20 to-purple-800/10"
              : "border-purple-200 bg-gradient-to-br from-purple-50 to-purple-100/50",
          )}
        >
          <div className="mb-2 flex items-center justify-center gap-2">
            <Eye
              className={cn("h-6 w-6", theme === "dark" ? "text-purple-400" : "text-purple-600")}
            />
            <span
              className={cn(
                "text-sm font-medium",
                theme === "dark" ? "text-purple-300" : "text-purple-700",
              )}
            >
              Live Viewers
            </span>
          </div>
          <div
            className={cn(
              "text-3xl font-bold",
              theme === "dark" ? "text-purple-200" : "text-purple-800",
            )}
          >
            {getCurrentViewerCount()}
          </div>

          {/* Viewer Adjustment Controls - DISABLED: Now using automatic increment */}
          {/* isSessionActive && (
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => adjustViewerCount(-5)}
                  className={cn(
                    "h-8 px-3 text-xs font-medium",
                    theme === "dark"
                      ? "border-slate-600 bg-slate-700/50 hover:bg-slate-600/50"
                      : "border-gray-300 bg-white hover:bg-gray-50",
                  )}
                >
                  -5
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => adjustViewerCount(-1)}
                  className={cn(
                    "h-8 px-3 text-xs font-medium",
                    theme === "dark"
                      ? "border-slate-600 bg-slate-700/50 hover:bg-slate-600/50"
                      : "border-gray-300 bg-white hover:bg-gray-50",
                  )}
                >
                  -1
                </Button>

                <Input
                  type="number"
                  min="0"
                  value={viewerCount}
                  onChange={(e) => setViewerCount(Math.max(0, parseInt(e.target.value) || 0))}
                  className="h-8 w-20 text-center text-xs"
                  onBlur={handleManualUpdate}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleManualUpdate();
                    }
                  }}
                />

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => adjustViewerCount(1)}
                  className={cn(
                    "h-8 px-3 text-xs font-medium",
                    theme === "dark"
                      ? "border-slate-600 bg-slate-700/50 hover:bg-slate-600/50"
                      : "border-gray-300 bg-white hover:bg-gray-50",
                  )}
                >
                  +1
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => adjustViewerCount(5)}
                  className={cn(
                    "h-8 px-3 text-xs font-medium",
                    theme === "dark"
                      ? "border-slate-600 bg-slate-700/50 hover:bg-slate-600/50"
                      : "border-gray-300 bg-white hover:bg-gray-50",
                  )}
                >
                  +5
                </Button>
              </div>
            </div>
          ) */}

          {/* Automatic Viewer Increment Indicator */}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3">
          {/* Duration */}
          <div
            className={cn(
              "flex flex-col items-center justify-center rounded-lg border p-3",
              theme === "dark"
                ? "border-slate-600 bg-slate-700/30"
                : "border-gray-200 bg-gray-50/80",
            )}
          >
            <Clock
              className={cn("mb-1 h-5 w-5", theme === "dark" ? "text-blue-400" : "text-blue-600")}
            />
            <span className="text-center text-xs font-medium">Duration</span>
            <span
              className={cn(
                "font-mono text-sm font-semibold",
                theme === "dark" ? "text-white" : "text-gray-900",
              )}
            >
              {formatDuration(duration)}
            </span>
          </div>

          {/* Transactions */}
          <div
            className={cn(
              "flex flex-col items-center justify-center rounded-lg border p-3",
              theme === "dark"
                ? "border-slate-600 bg-slate-700/30"
                : "border-gray-200 bg-gray-50/80",
            )}
          >
            <ShoppingCart
              className={cn("mb-1 h-5 w-5", theme === "dark" ? "text-green-400" : "text-green-600")}
            />
            <span className="text-center text-xs font-medium">Orders</span>
            <span
              className={cn(
                "font-mono text-sm font-semibold",
                theme === "dark" ? "text-white" : "text-gray-900",
              )}
            >
              {calculateTotalTransactions()}
            </span>
          </div>

          {/* Profit */}
          <div
            className={cn(
              "flex flex-col items-center justify-center rounded-lg border p-3",
              theme === "dark"
                ? "border-slate-600 bg-slate-700/30"
                : "border-gray-200 bg-gray-50/80",
            )}
          >
            <DollarSign
              className={cn(
                "mb-1 h-5 w-5",
                theme === "dark" ? "text-yellow-400" : "text-yellow-600",
              )}
            />
            <span className="text-center text-xs font-medium">Profit</span>
            <span
              className={cn(
                "font-mono text-sm font-semibold",
                theme === "dark" ? "text-white" : "text-gray-900",
              )}
            >
              {formatCurrency(calculateTotalProfit())}
            </span>
          </div>
        </div>

        {/* Status */}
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
              "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
              isSessionActive
                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
            )}
          >
            {isSessionActive ? "🔴 Live" : "Ended"}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
