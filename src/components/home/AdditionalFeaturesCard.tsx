import { Card, CardContent } from "@/components/ui/card";
import BulkActionProvider from "@/contexts/bulk-action-context";
import { useLiveMode } from "@/contexts/live-mode-context";
import { cn } from "@/lib/utils";
import { ScanLine, Users, Zap } from "lucide-react";
import BulkActionDialog from "./BulkActionDialog";

function AdditionalFeaturesCard() {
  const { isLive, toggleLive } = useLiveMode();

  return (
    <Card className="w-full">
      <CardContent className="space-y-2 p-2.5 sm:space-y-3 sm:p-3 md:space-y-4 md:p-4">
        <div className="mb-1.5 flex items-center gap-1.5 text-gray-900 sm:mb-2 sm:gap-2 md:mb-3 dark:text-white">
          <Zap className="h-4 w-4 md:h-5 md:w-5" />
          <h3 className="text-sm font-semibold sm:text-base md:text-lg">Additional Features</h3>
        </div>

        <div className="grid grid-cols-2 gap-1.5 sm:gap-2 md:gap-3">
          {/* Bulk Scanner */}
          <BulkActionProvider>
            <BulkActionDialog>
              <button className="w-full cursor-pointer rounded-lg border-2 border-gray-200 bg-white/50 p-1.5 text-center transition-all duration-200 hover:border-blue-300 sm:p-2 md:p-3 dark:border-gray-600 dark:bg-slate-700/30 dark:hover:border-blue-500">
                <div className="mx-auto mb-0.5 w-fit rounded-lg bg-blue-100 p-1 sm:mb-1 sm:p-1.5 md:mb-2 md:p-2 dark:bg-blue-900/30">
                  <ScanLine className="h-3 w-3 text-blue-600 sm:h-4 sm:w-4 md:h-5 md:w-5 dark:text-blue-400" />
                </div>
                <div className="text-xs font-medium text-gray-700 dark:text-gray-300">
                  Bulk Scanner
                </div>
              </button>
            </BulkActionDialog>
          </BulkActionProvider>

          {/* Live Selling Mode */}
          <div className="text-center">
            <button
              onClick={toggleLive}
              className={cn(
                "w-full cursor-pointer rounded-lg border-2 p-1.5 transition-all duration-200 sm:p-2 md:p-3",
                isLive
                  ? "border-green-500 bg-green-50 dark:border-green-400 dark:bg-green-900/20"
                  : "border-gray-200 bg-white/50 hover:border-blue-300 dark:border-gray-600 dark:bg-slate-700/30 dark:hover:border-blue-500",
              )}
            >
              <div
                className={cn(
                  "mx-auto mb-0.5 w-fit rounded-lg p-1 sm:mb-1 sm:p-1.5 md:mb-2 md:p-2",
                  isLive ? "bg-green-500" : "bg-blue-100 dark:bg-blue-900/30",
                )}
              >
                <Users
                  className={cn(
                    "h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5",
                    isLive ? "text-white" : "text-blue-600 dark:text-blue-400",
                  )}
                />
              </div>
              <div
                className={cn(
                  "text-xs font-medium",
                  isLive
                    ? "text-green-700 dark:text-green-300"
                    : "text-gray-700 dark:text-gray-300",
                )}
              >
                Live Selling
              </div>
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default AdditionalFeaturesCard;
