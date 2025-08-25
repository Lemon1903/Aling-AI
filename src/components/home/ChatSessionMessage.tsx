import { Bot, User } from "lucide-react";

import { CONFIRMATION_KEYWORD, JSON_REGEX } from "@/lib/constants";
import { cn, extractJsonObject } from "@/lib/utils";
import type { ChatSessionMessage as TChatSessionMessage } from "@/types/global";
import type { VoiceCommandExpectedOutput } from "@/types/voice-command";

function ChatSessionMessage({ message }: { message: TChatSessionMessage }) {
  function formatMessageContent(content: string) {
    // Remove ```json``` code blocks first
    let cleanedContent = content.replace(/```json\n?/g, "").replace(/\n?```/g, "");

    if (cleanedContent.toLowerCase().includes(CONFIRMATION_KEYWORD)) {
      const jsonContent = extractJsonObject<VoiceCommandExpectedOutput>(cleanedContent);
      if (jsonContent) {
        // Convert JSON to natural language description
        const operationText = jsonContent.operation === "add" ? "Restocking" : "Selling";
        const itemsText = jsonContent.items
          .map((item) => {
            const parts = [`${item.quantity} ${item.name}`];

            // Add pricing information for both buying and selling prices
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
          .join("\n- ");

        const readableFormat = `${operationText}:\n- ${itemsText}`;

        // Replace the original JSON in the content with the readable version
        const match = cleanedContent.match(JSON_REGEX);

        if (match) {
          const originalJson = match[0];
          return cleanedContent.replace(originalJson, readableFormat);
        }
      }
    }
    return cleanedContent;
  }

  return (
    <div className={cn("flex gap-3", message.role === "user" ? "justify-end" : "justify-start")}>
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
        <p className="text-sm whitespace-pre-wrap">{formatMessageContent(message.content)}</p>
        {/* <p className="text-sm whitespace-pre-wrap">{message.content}</p> */}
        <p
          className={cn(
            "mt-1 text-xs",
            message.role === "user" ? "text-blue-100" : "text-slate-500 dark:text-slate-300",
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
  );
}

export default ChatSessionMessage;
