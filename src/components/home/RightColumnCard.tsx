import { Clock, Zap, Users, ScanLine } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ActivityCard from "./ActivityCard";
import { useLiveMode } from "@/contexts/live/hooks";
import type { Transaction } from "@/types/voice-command";

interface RightColumnCardProps {
  transactions: Transaction[];
  isLoading: boolean;
  error: Error | null;
  cardBaseStyles: string;
}

function RightColumnCard({ transactions, isLoading, error, cardBaseStyles }: RightColumnCardProps) {
  const { isLive, toggleLive } = useLiveMode();

  return (
    <div className="space-y-3 md:space-y-4">
      {/* Recent Activities Section - Match height of Ngayong Araw card */}
      <Card className={`${cardBaseStyles} lg:h-[400px] flex flex-col`}>
        <CardHeader className="flex-shrink-0 pb-2 md:pb-6">
          <CardTitle className="flex items-center gap-2 text-base md:text-lg font-semibold text-gray-900 dark:text-white">
            <Clock className="h-4 w-4 md:h-5 md:w-5" />
            Kumakailang Aktibidad
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col overflow-hidden pb-4 md:pb-6">
          {isLoading ? (
            <div className="text-center text-gray-500 text-sm dark:text-slate-400 flex items-center justify-center flex-1 py-8">
              Naglo-load ng mga aktibidad...
            </div>
          ) : error ? (
            <div className="text-center text-red-500 text-sm dark:text-red-400 flex items-center justify-center flex-1 py-8">
              {error.message}
            </div>
          ) : transactions?.length === 0 ? (
            <div className="text-center text-gray-500 text-sm dark:text-slate-400 flex items-center justify-center flex-1 py-8">
              Walang kamakailang aktibidad
            </div>
          ) : (
            <div className="space-y-1.5 md:space-y-3 overflow-y-auto flex-1 pr-1 custom-scrollbar max-h-48 md:max-h-none">
              {transactions?.map((command, index) => (
                <ActivityCard key={index} command={command} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Additional Features Section - Compact Design */}
      <Card className={cardBaseStyles}>
        <CardContent className="p-3 md:p-4 space-y-3 md:space-y-4">
          <div className="flex items-center gap-2 text-gray-900 dark:text-white mb-2 md:mb-3">
            <Zap className="h-4 w-4 md:h-5 md:w-5" />
            <h3 className="text-base md:text-lg font-semibold">Additional Features</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-2 md:gap-3">
            {/* Live Selling Mode */}
            <div className="text-center">
              <button
                onClick={toggleLive}
                className={`w-full p-2 md:p-3 rounded-lg border-2 transition-all duration-200 ${
                  isLive
                    ? "border-green-500 bg-green-50 dark:border-green-400 dark:bg-green-900/20"
                    : "border-gray-200 bg-white/50 hover:border-blue-300 dark:border-gray-600 dark:bg-slate-700/30 dark:hover:border-blue-500"
                }`}
              >
                <div className={`rounded-lg p-1.5 md:p-2 mb-1 md:mb-2 mx-auto w-fit ${
                  isLive 
                    ? "bg-green-500" 
                    : "bg-blue-100 dark:bg-blue-900/30"
                }`}>
                  <Users className={`h-4 w-4 md:h-5 md:w-5 ${
                    isLive 
                      ? "text-white" 
                      : "text-blue-600 dark:text-blue-400"
                  }`} />
                </div>
                <div className={`text-xs font-medium ${
                  isLive 
                    ? "text-green-700 dark:text-green-300" 
                    : "text-gray-700 dark:text-gray-300"
                }`}>
                  Live Selling
                </div>
                <div className={`text-xs ${
                  isLive 
                    ? "text-green-600 dark:text-green-400" 
                    : "text-gray-500 dark:text-gray-400"
                }`}>
                  {isLive ? "Turn Off" : "Turn On"}
                </div>
              </button>
            </div>

            {/* Bulk Scanner */}
            <div className="text-center">
              <div className="w-full p-2 md:p-3 rounded-lg border-2 border-gray-200 bg-gray-50 dark:border-gray-600 dark:bg-gray-700/30 opacity-60">
                <div className="rounded-lg bg-gray-100 p-1.5 md:p-2 mb-1 md:mb-2 mx-auto w-fit dark:bg-gray-700/50">
                  <ScanLine className="h-4 w-4 md:h-5 md:w-5 text-gray-500 dark:text-gray-400" />
                </div>
                <div className="text-xs font-medium text-gray-500 dark:text-gray-400">
                  Bulk Scanner
                </div>
                <div className="text-xs text-gray-400 dark:text-gray-500">
                  Coming Soon
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default RightColumnCard;
