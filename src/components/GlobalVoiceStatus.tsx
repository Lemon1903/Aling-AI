import { MessageCircle, Mic, MicOff, Volume2 } from "lucide-react";
import { useLocation, useNavigate } from "react-router";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useConversationAI } from "@/contexts/conversation-ai-context";
import { cn } from "@/lib/utils";

export function GlobalVoiceStatus() {
  const {
    isRecording,
    isProcessing,
    isAISpeaking,
    errorMessage,
    chatService,
    cancelOperation,
  } = useConversationAI();

  const navigate = useNavigate();
  const location = useLocation();

  const hasActiveVoiceActivity = isRecording || isProcessing || isAISpeaking;
  const hasActiveSession = chatService.hasActiveSession && (chatService.currentSession?.messages.length ?? 0) > 0;

  // Don't show if no activity and no session
  if (!hasActiveVoiceActivity && !hasActiveSession) {
    return null;
  }

  const getStatusText = () => {
    if (isAISpeaking) return "AI nagsasalita...";
    if (isProcessing) return "Processing...";
    if (isRecording) return "Nakikinig...";
    if (hasActiveSession) return "Active session";
    return "";
  };

  const getStatusColor = () => {
    if (errorMessage) return "border-red-500/30 bg-red-500/20 text-red-400";
    if (isRecording) return "border-cyan-500/30 bg-cyan-500/20 text-cyan-400";
    if (isProcessing) return "border-purple-500/30 bg-purple-500/20 text-purple-400";
    if (isAISpeaking) return "border-green-500/30 bg-green-500/20 text-green-400";
    return "border-blue-500/30 bg-blue-500/20 text-blue-400";
  };

  const getIcon = () => {
    if (isRecording) return <Mic className="h-4 w-4" />;
    if (isAISpeaking) return <Volume2 className="h-4 w-4" />;
    if (hasActiveSession) return <MessageCircle className="h-4 w-4" />;
    return <MicOff className="h-4 w-4" />;
  };

  const handleNavigateToHome = () => {
    if (location.pathname !== "/") {
      navigate("/");
    }
  };

  return (
    <div className="fixed bottom-20 left-4 z-50 md:bottom-4">
      <Card className="w-64 border-0 bg-white/90 shadow-lg backdrop-blur-sm dark:bg-gray-900/90">
        <CardContent className="p-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors duration-300",
                  getStatusColor(),
                )}
              >
                <div
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    hasActiveVoiceActivity ? "animate-pulse" : "",
                    isRecording ? "bg-cyan-400" :
                    isProcessing ? "bg-purple-400" :
                    isAISpeaking ? "bg-green-400" :
                    errorMessage ? "bg-red-400" :
                    "bg-blue-400"
                  )}
                />
                {getIcon()}
                <span className="font-medium">{getStatusText()}</span>
              </div>
            </div>

            <div className="flex gap-1">
              {hasActiveVoiceActivity && (
                <Button
                  onClick={cancelOperation}
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0"
                >
                  <MicOff className="h-3 w-3" />
                </Button>
              )}
              
              {location.pathname !== "/" && (
                <Button
                  onClick={handleNavigateToHome}
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs"
                >
                  View
                </Button>
              )}
            </div>
          </div>

          {errorMessage && (
            <div className="mt-2 text-xs text-red-500">
              {errorMessage}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
