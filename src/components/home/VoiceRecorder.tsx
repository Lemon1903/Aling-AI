import VoiceError from "@/components/home/VoiceError";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Mic, MicOff, Volume2, XCircle } from "lucide-react";
import { useEffect, useState } from "react";

interface VoiceRecorderProps {
  onRecord: () => void;
  onStop: () => void;
  onCancel: () => void;
  isRecording: boolean;
  isProcessing: boolean;
  isAISpeaking?: boolean;
  isDataLoading?: boolean;
  disabled?: boolean;
  errorMessage?: string | null;
}

function VoiceRecorder({
  onRecord,
  onStop,
  onCancel,
  isRecording,
  isProcessing,
  isAISpeaking,
  isDataLoading,
  errorMessage,
  disabled,
}: VoiceRecorderProps) {
  const [amplitude, setAmplitude] = useState(0.3);

  // Animation effect for voice recording and AI speaking
  useEffect(() => {
    if (isRecording || isAISpeaking) {
      const interval = setInterval(() => {
        setAmplitude(Math.random() * 0.7 + 0.3);
      }, 150);
      return () => clearInterval(interval);
    }
    setAmplitude(0.3);
  }, [isRecording, isAISpeaking]);

  const handleVoiceInput = () => {
    if (disabled || isDataLoading || isAISpeaking) {
      return;
    }

    // Allow stopping during recording or processing
    if (isRecording || isProcessing) {
      onStop();
    } else {
      // Only start recording if not in any busy state
      onRecord();
    }
  };

  return (
    <div className="relative flex w-full flex-col items-center justify-center">
      <div className="flex w-full flex-col items-center gap-y-2 sm:gap-y-3 md:gap-y-6">
        {/* Animated Voice Circle */}
        <div className="relative">
          {/* Outer glow ring */}
          <div
            className={cn(
              "absolute inset-0 top-1/2 left-1/2 mt-[-70px] ml-[-70px] size-[140px] rounded-full blur-xl transition-all duration-300 sm:mt-[-90px] sm:ml-[-90px] sm:size-[180px] md:mt-[-140px] md:ml-[-140px] md:size-[280px]",
              disabled || isDataLoading
                ? "bg-gray-300/20 dark:bg-slate-700/10"
                : isRecording || isProcessing
                  ? "bg-gradient-to-r from-cyan-500/40 to-purple-500/40"
                  : isAISpeaking
                    ? "bg-gradient-to-r from-green-500/40 to-blue-500/40"
                    : "bg-gray-300/30 dark:bg-slate-600/20",
            )}
            style={{ transform: disabled ? "scale(1)" : `scale(${1 + amplitude * 0.5})` }}
          />

          {/* Main circle */}
          <div
            className={cn(
              "relative size-36 cursor-pointer rounded-full border-4 transition-all duration-300 sm:size-44 md:size-64",
              disabled || isDataLoading
                ? "border-gray-300 bg-gray-100/80 dark:border-slate-700 dark:bg-slate-800/30"
                : isRecording || isProcessing
                  ? "border-cyan-400 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 shadow-2xl shadow-cyan-500/20"
                  : isAISpeaking
                    ? "border-green-400 bg-gradient-to-r from-green-500/20 to-blue-500/20 shadow-2xl shadow-green-500/20"
                    : "border-gray-300 bg-white/80 shadow-lg hover:border-gray-400 dark:border-slate-600 dark:bg-slate-800/50 dark:hover:border-slate-500",
              (disabled || isAISpeaking || isDataLoading) && "cursor-not-allowed",
            )}
            style={{
              transform: disabled ? "scale(1)" : `scale(${1 + amplitude * 0.1})`,
            }}
            onClick={handleVoiceInput}
          >
            {/* Inner animated waves */}
            <div className="absolute inset-2 overflow-hidden rounded-full sm:inset-3 md:inset-4">
              <div
                className={cn(
                  "absolute inset-0 rounded-full bg-gray-200/40 transition-all duration-150 dark:bg-slate-600/20",
                  disabled || isDataLoading
                    ? "bg-gray-200/20 dark:bg-slate-700/10"
                    : (isRecording || isProcessing) &&
                        "bg-gradient-to-r from-cyan-400/40 to-purple-400/40",
                  isAISpeaking && "bg-gradient-to-r from-green-400/40 to-blue-400/40",
                )}
                style={{
                  transform: disabled ? "scale(1)" : `scale(${amplitude})`,
                  filter: "blur(2px)",
                }}
              />
              <div
                className={cn(
                  "absolute inset-0 rounded-full transition-all duration-150",
                  disabled || isDataLoading
                    ? "bg-gray-100/30 dark:bg-slate-700/20"
                    : isRecording || isProcessing
                      ? "bg-gradient-to-r from-cyan-400/40 to-purple-400/40"
                      : isAISpeaking
                        ? "bg-gradient-to-r from-green-300/60 to-blue-300/60"
                        : "bg-gray-200/40 dark:bg-slate-600/20",
                )}
                style={{
                  transform: disabled ? "scale(0.9)" : `scale(${amplitude * 0.8})`,
                  filter: "blur(1px)",
                }}
              />
            </div>

            {/* Center microphone/speaker icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              {disabled ? (
                <MicOff className="size-6 text-gray-400 sm:size-7 md:size-10 dark:text-slate-500" />
              ) : isAISpeaking ? (
                <Volume2
                  className={cn(
                    "size-6 transition-colors duration-300 sm:size-7 md:size-10",
                    "text-white",
                  )}
                />
              ) : (
                <Mic
                  className={cn(
                    "size-6 transition-colors duration-300 sm:size-7 md:size-10",
                    isRecording || isProcessing
                      ? "text-white"
                      : isDataLoading
                        ? "text-gray-400 dark:text-slate-500"
                        : "text-gray-500 dark:text-slate-400",
                  )}
                />
              )}
            </div>
          </div>
        </div>

        {/* Location and Status */}
        <div className="space-y-1 px-2 text-center sm:space-y-1.5 sm:px-4 md:space-y-2">
          {/* Cancel Button (static, below mic, professional style) */}
          {(isRecording || isAISpeaking) && (
            <div className="z-10 flex w-full justify-center">
              <Button onClick={onCancel} variant="destructive" size="sm">
                <XCircle className="h-4 w-4" />
                <span className="text-sm font-bold">{isAISpeaking ? "Stop AI" : "Cancel"}</span>
              </Button>
            </div>
          )}

          <h2 className="text-base font-bold text-gray-900 sm:text-lg md:text-2xl dark:text-white">
            Parang tsismisan lang
          </h2>
          <div
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs transition-colors duration-300 sm:gap-2 sm:px-3 sm:py-1",
              disabled
                ? "border-gray-300/40 bg-gray-200/60 text-gray-400 dark:border-slate-700/30 dark:bg-slate-700/20 dark:text-slate-500"
                : isRecording
                  ? "border-cyan-500/30 bg-cyan-500/20 text-cyan-400"
                  : isProcessing
                    ? "border-purple-500/30 bg-purple-500/20 text-purple-400"
                    : isAISpeaking
                      ? "border-green-500/30 bg-green-500/20 text-green-400"
                      : isDataLoading
                        ? "border-yellow-500/30 bg-yellow-500/20 text-yellow-600"
                        : "border-gray-300/40 bg-gray-200/60 text-gray-600 dark:border-slate-600/30 dark:bg-slate-600/20 dark:text-slate-400",
            )}
          >
            <div
              className={cn(
                "h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2",
                disabled
                  ? "bg-gray-400 dark:bg-slate-600"
                  : isRecording
                    ? "animate-pulse bg-cyan-400"
                    : isProcessing
                      ? "animate-pulse bg-purple-400"
                      : isAISpeaking
                        ? "animate-pulse bg-green-400"
                        : isDataLoading
                          ? "bg-yellow-500"
                          : "bg-gray-500 dark:bg-slate-400",
              )}
            />
            {disabled
              ? "Broadcast first"
              : isAISpeaking
                ? "AI nagsasalita..."
                : isProcessing
                  ? "Processing..."
                  : isRecording
                    ? "Nakikinig..."
                    : isDataLoading
                      ? "Loading data..."
                      : "Pindutin at Magsalita"}
          </div>
        </div>

        {/* Error Messages */}
        {errorMessage && <VoiceError errorMessage={errorMessage} />}
      </div>
    </div>
  );
}

export default VoiceRecorder;
