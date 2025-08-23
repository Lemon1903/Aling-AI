import { Clock } from "lucide-react";

import ChatSessionDialog from "@/components/home/ChatSessionDialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useChatSession } from "@/contexts/chat-session-context";

function RightColumnCard() {
  const { chatSessions, isLoading, error } = useChatSession();

  return (
    <Card className="flex w-full flex-col lg:h-[400px]">
      <CardHeader className="flex-shrink-0 pb-2 sm:pb-3 md:pb-6">
        <CardTitle className="flex items-center gap-1.5 text-sm font-semibold text-gray-900 sm:gap-2 sm:text-base md:text-lg dark:text-white">
          <Clock className="h-4 w-4 md:h-5 md:w-5" />
          Kumakailang Aktibidad
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col overflow-hidden pb-3 sm:pb-4 md:pb-6">
        {isLoading ? (
          <div className="flex flex-1 items-center justify-center py-4 text-center text-xs text-gray-500 sm:py-6 sm:text-sm md:py-8 dark:text-slate-400">
            Naglo-load ng mga aktibidad...
          </div>
        ) : error ? (
          <div className="flex flex-1 items-center justify-center py-4 text-center text-xs text-red-500 sm:py-6 sm:text-sm md:py-8 dark:text-red-400">
            {error.message}
          </div>
        ) : chatSessions?.length === 0 ? (
          <div className="flex flex-1 items-center justify-center py-4 text-center text-xs text-gray-500 sm:py-6 sm:text-sm md:py-8 dark:text-slate-400">
            Walang kamakailang aktibidad
          </div>
        ) : (
          <div className="custom-scrollbar max-h-40 flex-1 space-y-1 overflow-y-auto pr-1 sm:max-h-48 sm:space-y-1.5 md:max-h-none md:space-y-3">
            {chatSessions?.map((session, index) => (
              <ChatSessionDialog key={index} session={session} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default RightColumnCard;
