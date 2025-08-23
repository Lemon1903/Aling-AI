import { useState } from "react";
import { Eye, Users, Plus, Minus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLiveSession } from "@/hooks/useLiveSession";
import { useTheme } from "@/contexts/theme-context";
import { cn } from "@/lib/utils";

export function ViewerTracker() {
  const { updateViewers, isSessionActive, currentSession } = useLiveSession();
  const { theme } = useTheme();
  const [viewerCount, setViewerCount] = useState<number>(
    currentSession?.viewers?.length
      ? currentSession.viewers[currentSession.viewers.length - 1].count
      : 0,
  );

  const getCurrentViewerCount = () => {
    if (!currentSession?.viewers?.length) return 0;

    const sortedViewers = [...currentSession.viewers].sort((a, b) => {
      const dateA = a.timestamp instanceof Date ? a.timestamp.getTime() : 0;
      const dateB = b.timestamp instanceof Date ? b.timestamp.getTime() : 0;
      return dateB - dateA; // Latest first
    });

    return sortedViewers[0].count;
  };

  // Handle manual viewer count update
  const handleUpdateViewers = async () => {
    if (viewerCount >= 0) {
      await updateViewers(viewerCount);
    }
  };

  // Increment viewer count
  const incrementViewers = () => {
    setViewerCount((prev) => prev + 1);
  };

  // Decrement viewer count
  const decrementViewers = () => {
    setViewerCount((prev) => Math.max(0, prev - 1));
  };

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
          Viewer Tracker
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 py-3">
        {!isSessionActive ? (
          <div className="flex flex-col items-center justify-center p-6 text-center">
            <p className={cn("text-sm", theme === "dark" ? "text-slate-300" : "text-gray-500")}>
              Start a live session to track viewers
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-center">
              <div className={cn("text-sm", theme === "dark" ? "text-slate-300" : "text-gray-600")}>
                Current Viewers
              </div>
              <div className="mt-1 flex items-center justify-center gap-2">
                <Eye
                  className={cn(
                    "h-5 w-5",
                    theme === "dark" ? "text-purple-400" : "text-purple-600",
                  )}
                />
                <span className="text-2xl font-semibold">{getCurrentViewerCount()}</span>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-2 dark:border-gray-700">
              <div
                className={cn(
                  "mb-2 text-sm font-medium",
                  theme === "dark" ? "text-slate-300" : "text-gray-700",
                )}
              >
                Update Viewer Count
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={decrementViewers}
                  className={cn(
                    "h-8 w-8 bg-gray-100 hover:bg-gray-200",
                    theme === "dark" ? "bg-slate-700 hover:bg-slate-600" : "",
                  )}
                >
                  <Minus className="h-3 w-3" />
                </Button>

                <Input
                  type="number"
                  min="0"
                  value={viewerCount}
                  onChange={(e) => setViewerCount(Math.max(0, parseInt(e.target.value) || 0))}
                  className="h-9 text-center"
                />

                <Button
                  variant="outline"
                  size="icon"
                  onClick={incrementViewers}
                  className={cn(
                    "h-8 w-8 bg-gray-100 hover:bg-gray-200",
                    theme === "dark" ? "bg-slate-700 hover:bg-slate-600" : "",
                  )}
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>

              <Button
                onClick={handleUpdateViewers}
                className="mt-4 w-full bg-purple-600 hover:bg-purple-700 dark:bg-purple-700 dark:hover:bg-purple-600"
              >
                <Users className="mr-1.5 h-4 w-4" />
                Update Viewers
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
