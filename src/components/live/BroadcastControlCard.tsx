import { Play, Square, Radio, Clock } from "lucide-react";
import { useState, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTheme } from "@/contexts/theme-context";

interface BroadcastControlCardProps {
  isBroadcasting?: boolean;
  onStartBroadcast?: () => void;
  onStopBroadcast?: () => void;
  disabled?: boolean;
}

export function BroadcastControlCard({
  isBroadcasting = false,
  onStartBroadcast,
  onStopBroadcast,
  disabled = false,
}: BroadcastControlCardProps) {
  const { theme } = useTheme();
  const [duration, setDuration] = useState(0);

  // Timer effect for duration
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isBroadcasting) {
      interval = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);
    } else {
      setDuration(0);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isBroadcasting]);

  // Format duration as HH:MM:SS
  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return [
      hours.toString().padStart(2, "0"),
      minutes.toString().padStart(2, "0"),
      secs.toString().padStart(2, "0"),
    ].join(":");
  };

  const handleStartBroadcast = () => {
    if (onStartBroadcast && !disabled) {
      onStartBroadcast();
    }
  };

  const handleStopBroadcast = () => {
    if (onStopBroadcast) {
      onStopBroadcast();
    }
  };

  return (
    <Card
      className={cn(
        "w-full overflow-hidden border",
        theme === "dark"
          ? isBroadcasting
            ? "border-red-700 bg-red-900/20"
            : "border-slate-600 bg-slate-800/50"
          : isBroadcasting
            ? "border-red-200 bg-red-50"
            : "border-gray-200 bg-white",
      )}
    >
      <CardHeader className="px-3 py-2 sm:px-4 sm:py-3">
        <CardTitle className="flex items-center justify-between text-sm sm:text-base">
          <div className="flex items-center gap-2">
            <div
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full",
                theme === "dark" ? "bg-blue-900/30" : "bg-blue-100",
              )}
            >
              <Radio
                className={cn("h-4 w-4", theme === "dark" ? "text-blue-400" : "text-blue-600")}
              />
            </div>
            <div>
              <h3
                className={cn("font-semibold", theme === "dark" ? "text-white" : "text-gray-900")}
              >
                Broadcast Control
              </h3>
              <p className={cn("text-xs", theme === "dark" ? "text-slate-400" : "text-gray-500")}>
                Manage your live stream
              </p>
            </div>
          </div>

          {isBroadcasting && (
            <div className="flex items-center gap-1.5 rounded-full bg-red-50 px-2 py-1 dark:bg-red-900/20">
              <div className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
              <span className="text-xs font-medium text-red-600 dark:text-red-400">LIVE</span>
            </div>
          )}
        </CardTitle>
      </CardHeader>

      <CardContent className="p-0">
        <div className={cn("p-4", theme === "dark" ? "bg-slate-700/30" : "bg-gray-50")}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "h-3 w-3 rounded-full",
                  isBroadcasting
                    ? "animate-pulse bg-red-500"
                    : disabled
                      ? "bg-gray-400"
                      : theme === "dark"
                        ? "bg-green-400"
                        : "bg-green-500",
                )}
              />
              <span
                className={cn(
                  "text-sm font-medium",
                  theme === "dark" ? "text-white" : "text-gray-900",
                  disabled && !isBroadcasting && "text-gray-400 dark:text-slate-500",
                )}
              >
                {isBroadcasting
                  ? "Broadcasting"
                  : disabled
                    ? "Add products to start"
                    : "Ready to broadcast"}
              </span>
            </div>

            {!isBroadcasting ? (
              <Button
                onClick={handleStartBroadcast}
                size="sm"
                disabled={disabled}
                className={cn(
                  "bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600",
                  "relative overflow-hidden transition-all duration-300",
                  disabled && "cursor-not-allowed opacity-50",
                )}
              >
                <Play className="mr-1.5 h-4 w-4" />
                Start
              </Button>
            ) : (
              <Button
                onClick={handleStopBroadcast}
                variant="destructive"
                size="sm"
                className="relative overflow-hidden shadow-sm transition-all duration-300"
              >
                <Square className="mr-1.5 h-3 w-3" />
                Stop
              </Button>
            )}
          </div>

          {/* Broadcasting Details */}
          {isBroadcasting && (
            <div className="mt-4 space-y-3 border-t border-gray-200/60 pt-4 dark:border-slate-600/60">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Clock
                    className={cn(
                      "h-3.5 w-3.5",
                      theme === "dark" ? "text-slate-400" : "text-gray-500",
                    )}
                  />
                  <span className={cn(theme === "dark" ? "text-slate-300" : "text-gray-700")}>
                    Duration:
                  </span>
                  <span
                    className={cn(
                      "ml-auto font-mono font-medium",
                      theme === "dark" ? "text-white" : "text-gray-900",
                    )}
                  >
                    {formatDuration(duration)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      "h-2 w-2 rounded-full",
                      theme === "dark" ? "bg-green-400" : "bg-green-500",
                    )}
                  />
                  <span className={cn(theme === "dark" ? "text-slate-300" : "text-gray-700")}>
                    Quality:
                  </span>
                  <span
                    className={cn(
                      "ml-auto font-medium",
                      theme === "dark" ? "text-green-400" : "text-green-600",
                    )}
                  >
                    HD
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
