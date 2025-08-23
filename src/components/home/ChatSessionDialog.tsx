import { ChevronRight, MessageCircle } from "lucide-react";

import ChatSessionMessage from "@/components/home/ChatSessionMessage";
import QueryActivityCard from "@/components/home/QueryActivityCard";
import TransactionActivityCard from "@/components/home/TransactionActivityCard";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTransactions } from "@/contexts/transaction-context";
import type { ChatSession } from "@/types/global";

function ChatSessionDialog({ session }: { session: ChatSession }) {
  const { transactions } = useTransactions();

  function getTransaction() {
    return transactions?.find((tx) => tx.id === session.id);
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="group flex w-full items-start gap-1.5 rounded-lg p-1.5 text-start transition-colors duration-200 hover:bg-gray-100 sm:gap-2 sm:p-2 md:gap-2.5 md:p-2.5 dark:hover:bg-slate-800/50">
          {session.type === "operation" ? (
            <TransactionActivityCard transaction={getTransaction()} />
          ) : (
            <QueryActivityCard query={session.messages[0].content} startedAt={session.startedAt} />
          )}
          {session.type === "operation" && getTransaction() && (
            <ChevronRight className="self-center stroke-gray-500 group-hover:stroke-gray-300" />
          )}
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[80vh] max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            <span>Chat Session</span>
            <Badge variant={session.type === "operation" ? "default" : "secondary"}>
              {session.type === "operation" ? "Operation" : "Query"}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          {/* Session Info */}
          <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
            <span>Started: {session.startedAt.toLocaleString()}</span>
            {session.endedAt && <span>Ended: {session.endedAt.toLocaleString()}</span>}
            {session.isActive && (
              <Badge variant="outline" className="border-green-600 text-green-600">
                Active
              </Badge>
            )}
          </div>

          {/* Chat Messages */}
          <ScrollArea className="h-[50vh] w-full">
            <div className="space-y-4 pr-4">
              {session.messages.length === 0 ? (
                <div className="flex h-32 items-center justify-center text-gray-500 dark:text-gray-400">
                  <div className="text-center">
                    <MessageCircle className="mx-auto mb-2 h-8 w-8 opacity-50" />
                    <p>No messages in this session</p>
                  </div>
                </div>
              ) : (
                session.messages.map((message, index) => (
                  <ChatSessionMessage key={index} message={message} />
                ))
              )}
            </div>
          </ScrollArea>
        </div>

        <DialogFooter className="border-t pt-4">
          <div className="text-center text-sm">
            <span className="font-medium text-gray-700 dark:text-gray-300">Total Messages:</span>
            <span className="ml-2 text-gray-600 dark:text-gray-400">{session.messages.length}</span>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default ChatSessionDialog;
