import { Play, Square, Radio } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function BroadcastControlCard() {
  const [isBroadcasting, setIsBroadcasting] = useState(false);

  const handleStartBroadcast = () => {
    setIsBroadcasting(true);
  };

  const handleStopBroadcast = () => {
    setIsBroadcasting(false);
  };

  return (
    <div className="w-full space-y-4">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30">
            <Radio className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Broadcast Control</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">Manage your live stream</p>
          </div>
        </div>
        {isBroadcasting && (
          <div className="flex items-center gap-1.5 rounded-full bg-red-50 px-2 py-1 dark:bg-red-900/20">
            <div className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
            <span className="text-xs font-medium text-red-600 dark:text-red-400">LIVE</span>
          </div>
        )}
      </div>

      {/* Control Section */}
      <div className="rounded-lg bg-gray-50/80 p-4 backdrop-blur-sm dark:bg-slate-800/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "h-3 w-3 rounded-full",
                isBroadcasting ? "animate-pulse bg-red-500" : "bg-gray-400"
              )}
            />
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {isBroadcasting ? "Broadcasting" : "Ready to broadcast"}
            </span>
          </div>
          
          {!isBroadcasting ? (
            <Button
              onClick={handleStartBroadcast}
              size="sm"
              className="bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600"
            >
              <Play className="mr-1.5 h-4 w-4" />
              Start
            </Button>
          ) : (
            <Button
              onClick={handleStopBroadcast}
              variant="destructive"
              size="sm"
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
              <div className="flex items-center justify-between">
                <span className="text-gray-600 dark:text-gray-400">Duration:</span>
                <span className="font-mono font-medium text-gray-900 dark:text-white">00:00:00</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600 dark:text-gray-400">Quality:</span>
                <span className="font-medium text-green-600 dark:text-green-400">HD</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
