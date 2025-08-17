import { Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ActivityCard from "./ActivityCard";
import type { Transaction } from "@/types/global";

interface RightColumnCardProps {
  transactions: Transaction[];
  isLoading: boolean;
  error: Error | null;
}

function RightColumnCard({ transactions, isLoading, error }: RightColumnCardProps) {
  return (
    <Card className={`w-full lg:h-[400px] flex flex-col`}>
      <CardHeader className="flex-shrink-0 pb-2 sm:pb-3 md:pb-6">
        <CardTitle className="flex items-center gap-1.5 sm:gap-2 text-sm sm:text-base md:text-lg font-semibold text-gray-900 dark:text-white">
          <Clock className="h-4 w-4 md:h-5 md:w-5" />
          Kumakailang Aktibidad
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col overflow-hidden pb-3 sm:pb-4 md:pb-6">
        {isLoading ? (
          <div className="text-center text-gray-500 text-xs sm:text-sm dark:text-slate-400 flex items-center justify-center flex-1 py-4 sm:py-6 md:py-8">
            Naglo-load ng mga aktibidad...
          </div>
        ) : error ? (
          <div className="text-center text-red-500 text-xs sm:text-sm dark:text-red-400 flex items-center justify-center flex-1 py-4 sm:py-6 md:py-8">
            {error.message}
          </div>
        ) : transactions?.length === 0 ? (
          <div className="text-center text-gray-500 text-xs sm:text-sm dark:text-slate-400 flex items-center justify-center flex-1 py-4 sm:py-6 md:py-8">
            Walang kamakailang aktibidad
          </div>
        ) : (
          <div className="space-y-1 sm:space-y-1.5 md:space-y-3 overflow-y-auto flex-1 pr-1 custom-scrollbar max-h-40 sm:max-h-48 md:max-h-none">
            {transactions?.map((command, index) => (
              <ActivityCard key={index} transaction={command} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default RightColumnCard;
