import { cva } from "class-variance-authority";
import { MessageCircle, Mic, MicOff, Volume2 } from "lucide-react";
import { useLocation } from "react-router";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useConversationAI } from "@/contexts/conversation-ai-context";

const statusBadgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors duration-300",
  {
    variants: {
      status: {
        recording: "border-cyan-500/30 bg-cyan-500/20 text-cyan-400",
        processing: "border-purple-500/30 bg-purple-500/20 text-purple-400",
        speaking: "border-green-500/30 bg-green-500/20 text-green-400",
        error: "border-red-500/30 bg-red-500/20 text-red-400",
        active: "border-blue-500/30 bg-blue-500/20 text-blue-400",
      },
    },
    defaultVariants: {
      status: "active",
    },
  },
);

const statusIndicatorVariants = cva("h-1.5 w-1.5 rounded-full", {
  variants: {
    status: {
      recording: "bg-cyan-400 animate-pulse",
      processing: "bg-purple-400 animate-pulse",
      speaking: "bg-green-400 animate-pulse",
      error: "bg-red-400",
      active: "bg-blue-400",
    },
  },
  defaultVariants: {
    status: "active",
  },
});

const containerVariants = cva("fixed z-40 transition-all duration-300 ease-in-out", {
  variants: {
    position: {
      topCenter: "top-[4.5rem] left-1/2 -translate-x-1/2 sm:top-4",
    },
  },
  defaultVariants: {
    position: "topCenter",
  },
});

export function GlobalVoiceStatus() {
  // prettier-ignore
  const { 
    isRecording,
    isProcessing,
    isAISpeaking,
    errorMessage,
    chatService,
    cancelOperation,
  } = useConversationAI();

  const location = useLocation();

  const hasActiveVoiceActivity = isRecording || isProcessing || isAISpeaking;
  const hasActiveSession = chatService.hasActiveSession && chatService.messagesLength > 0;

  // Don't show if no activity and no session
  if (!hasActiveVoiceActivity && !hasActiveSession) {
    return null;
  }

  // Don't show on home page
  if (location.pathname === "/") {
    return null;
  }

  const getStatusVariant = () => {
    if (errorMessage) return "error";
    if (isRecording) return "recording";
    if (isProcessing) return "processing";
    if (isAISpeaking) return "speaking";
    return "active";
  };

  const getStatusText = () => {
    if (isAISpeaking) return "AI nagsasalita...";
    if (isProcessing) return "Processing...";
    if (isRecording) return "Nakikinig...";
    if (hasActiveSession) return "Active session";
    return "";
  };

  const getIcon = () => {
    if (isRecording) return <Mic className="size-4" />;
    if (isAISpeaking) return <Volume2 className="size-4" />;
    if (hasActiveSession) return <MessageCircle className="size-4" />;
    return <MicOff className="size-4" />;
  };

  const statusVariant = getStatusVariant();

  return (
    <div className={containerVariants()}>
      <Card className="max-w-xs border-0 bg-white/95 shadow-lg backdrop-blur-sm sm:max-w-sm dark:bg-gray-900/95">
        <CardContent className="px-3 py-2 sm:px-4 sm:py-3">
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <div className={statusBadgeVariants({ status: statusVariant })}>
                <div className={statusIndicatorVariants({ status: statusVariant })} />
                {getIcon()}
                <span className="truncate font-medium">{getStatusText()}</span>
              </div>
            </div>

            {hasActiveVoiceActivity && (
              <Button
                onClick={cancelOperation}
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 hover:bg-red-100 sm:h-8 sm:w-8 dark:hover:bg-red-900/20"
              >
                <MicOff className="h-3 w-3 sm:h-4 sm:w-4" />
              </Button>
            )}
          </div>

          {errorMessage && (
            <div className="mt-2 rounded-md bg-red-50 px-2 py-1 text-xs text-red-600 dark:bg-red-900/20 dark:text-red-400">
              {errorMessage}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
