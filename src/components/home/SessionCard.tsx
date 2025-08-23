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
import { CONFIRMATION_KEYWORD, JSON_REGEX } from "@/lib/constants";
import { cn, extractJsonObject } from "@/lib/utils";
import type { ChatSession } from "@/types/global";
import type { VoiceCommandExpectedOutput } from "@/types/voice-command";
import { Bot, ChevronRight, MessageCircle, User } from "lucide-react";

function SessionCard({ session }: { session: ChatSession }) {
  const { transactions } = useTransactions();

  function getTransaction() {
    console.log(
      "Found transaction:",
      transactions?.find((tx) => tx.id === session.id),
    );
    return transactions?.find((tx) => tx.id === session.id);
  }

  function formatMessageContent(content: string) {
    if (content.includes(CONFIRMATION_KEYWORD)) {
      const jsonContent = extractJsonObject<VoiceCommandExpectedOutput>(content);
      if (jsonContent) {
        // Convert JSON to natural language description
        const operationText = jsonContent.operation === "add" ? "Restocking" : "Selling";
        const itemsText = jsonContent.items
          .map((item) => {
            const parts = [`${item.quantity} ${item.name}`];

            // Add pricing information
            const prices = [];
            if (item.buyingPrice) {
              prices.push(`₱${item.buyingPrice.toFixed(2)} buying`);
            }
            if (item.sellingPrice) {
              prices.push(`₱${item.sellingPrice.toFixed(2)} selling`);
            }
            if (prices.length > 0) {
              parts.push(`(${prices.join(", ")})`);
            }

            if (item.brand) parts.push(`(${item.brand})`);
            if (item.variant) parts.push(`- ${item.variant}`);
            if (item.size) parts.push(`Size: ${item.size}`);
            return parts.join(" ");
          })
          .join(", ");

        const readableFormat = `${operationText} ${itemsText}`;

        // Replace the original JSON in the content with the readable version
        const match = content.match(JSON_REGEX);

        if (match) {
          const originalJson = match[0];
          return content.replace(originalJson, readableFormat);
        }
      }
    }
    return content;
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="group flex w-full items-start gap-1.5 rounded-lg p-1.5 text-start transition-colors duration-200 hover:bg-gray-50 sm:gap-2 sm:p-2 md:gap-2.5 md:p-2.5 dark:hover:bg-slate-800/50">
          {session.type === "operation" ? (
            <TransactionActivityCard transaction={getTransaction()} />
          ) : (
            <QueryActivityCard query={session.messages[0].content} startedAt={session.startedAt} />
          )}
          <ChevronRight className="self-center stroke-gray-500 group-hover:stroke-gray-300" />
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
                  <div
                    key={index}
                    className={cn(
                      "flex gap-3",
                      message.role === "user" ? "justify-end" : "justify-start",
                    )}
                  >
                    {/* Avatar */}
                    {message.role === "assistant" && (
                      <div className="flex-shrink-0">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500">
                          <Bot className="h-4 w-4 text-white" />
                        </div>
                      </div>
                    )}

                    {/* Message Content */}
                    <div
                      className={cn(
                        "max-w-[70%] rounded-lg px-4 py-2",
                        message.role === "user"
                          ? "bg-blue-500 text-white"
                          : "bg-slate-50 text-slate-800 dark:bg-slate-700 dark:text-slate-50",
                      )}
                    >
                      <p className="text-sm whitespace-pre-wrap">
                        {formatMessageContent(message.content)}
                      </p>
                      <p
                        className={cn(
                          "mt-1 text-xs",
                          message.role === "user"
                            ? "text-blue-100"
                            : "text-slate-500 dark:text-slate-300",
                        )}
                      >
                        {message.timestamp.toLocaleTimeString()}
                      </p>
                    </div>

                    {/* User Avatar */}
                    {message.role === "user" && (
                      <div className="flex-shrink-0">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-600">
                          <User className="h-4 w-4 text-white" />
                        </div>
                      </div>
                    )}
                  </div>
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

export default SessionCard;
