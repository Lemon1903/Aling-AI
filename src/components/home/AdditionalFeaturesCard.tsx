import { Zap, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useLiveMode } from "@/contexts/live/hooks";
import BulkActionProvider from "@/contexts/bulk-action-context";
import BulkActionDialog from "./BulkActionDialog";

function AdditionalFeaturesCard() {
  const { isLive, toggleLive } = useLiveMode();

  return (
    <Card className="w-full">
      <CardContent className="p-2.5 sm:p-3 md:p-4 space-y-2 sm:space-y-3 md:space-y-4">
        <div className="flex items-center gap-1.5 sm:gap-2 text-gray-900 dark:text-white mb-1.5 sm:mb-2 md:mb-3">
          <Zap className="h-4 w-4 md:h-5 md:w-5" />
          <h3 className="text-sm sm:text-base md:text-lg font-semibold">Additional Features</h3>
        </div>

        <div className="grid grid-cols-2 gap-1.5 sm:gap-2 md:gap-3">
          {/* Bulk Scanner */}
          <BulkActionProvider>
            <BulkActionDialog />
          </BulkActionProvider>
          
          {/* Live Selling Mode */}
          <div className="text-center">
            <button
              onClick={toggleLive}
              className={`w-full p-1.5 sm:p-2 md:p-3 rounded-lg border-2 transition-all duration-200 ${isLive
                ? "border-green-500 bg-green-50 dark:border-green-400 dark:bg-green-900/20"
                : "border-gray-200 bg-white/50 hover:border-blue-300 dark:border-gray-600 dark:bg-slate-700/30 dark:hover:border-blue-500"
                }`}
            >
              <div className={`rounded-lg p-1 sm:p-1.5 md:p-2 mb-0.5 sm:mb-1 md:mb-2 mx-auto w-fit ${isLive
                ? "bg-green-500"
                : "bg-blue-100 dark:bg-blue-900/30"
                }`}>
                <Users className={`h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 ${isLive
                  ? "text-white"
                  : "text-blue-600 dark:text-blue-400"
                  }`} />
              </div>
              <div className={`text-xs font-medium ${isLive
                ? "text-green-700 dark:text-green-300"
                : "text-gray-700 dark:text-gray-300"
                }`}>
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
