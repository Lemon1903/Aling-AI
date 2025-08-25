import { ChevronRight, Clock } from "lucide-react";

import ChatSessionDialog from "@/components/home/ChatSessionDialog";
import QueryActivityCard from "@/components/home/QueryActivityCard";
import TransactionActivityCard from "@/components/home/TransactionActivityCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useChatSession } from "@/contexts/chat-session-context";
import { useTransactions } from "@/contexts/transaction-context";

function RightColumnCard() {
  const { chatSessions, isLoading, error } = useChatSession();
  const { transactions } = useTransactions();

  function getTransaction(sessionId: string) {
    return transactions?.find((tx) => tx.id === sessionId);
  }

  return (
    <Card className="flex w-full flex-col lg:h-[400px]">
      <CardHeader className="flex-shrink-0 pb-2 sm:pb-3 md:pb-6">
        <CardTitle className="flex items-center gap-1.5 text-sm font-semibold text-gray-900 sm:gap-2 sm:text-base md:text-lg dark:text-white">
          <Clock className="h-4 w-4 md:h-5 md:w-5" />
          Kamakailang Aktibidad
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
              <ChatSessionDialog key={index} session={session}>
                <button className="group flex w-full items-start gap-1.5 rounded-lg p-1.5 text-start transition-colors duration-200 hover:bg-gray-100 sm:gap-2 sm:p-2 md:gap-2.5 md:p-2.5 dark:hover:bg-slate-800/50">
                  {session.type === "operation" ? (
                    <TransactionActivityCard transaction={getTransaction(session.id)} />
                  ) : (
                    <QueryActivityCard
                      query={session.messages[0].content}
                      startedAt={session.startedAt}
                    />
                  )}
                  <ChevronRight className="self-center stroke-gray-500 group-hover:stroke-gray-300" />
                </button>
              </ChatSessionDialog>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default RightColumnCard;
