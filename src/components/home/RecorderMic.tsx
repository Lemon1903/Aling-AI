import { Mic, Volume2, MicOff } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

interface RecorderMicProps {
  isRecording: boolean;
  isProcessing: boolean;
  isAISpeaking: boolean;
  isDataLoading: boolean;
  handleVoiceInput: () => void;
  disabled?: boolean;
}

function RecorderMic({
  isRecording,
  isProcessing,
  isAISpeaking,
  isDataLoading,
  handleVoiceInput,
  disabled = false,
}: RecorderMicProps) {
  const [amplitude, setAmplitude] = useState(0.3);

  // Animation effect for voice recording and AI speaking
  useEffect(() => {
    if (isRecording || isAISpeaking) {
      const interval = setInterval(() => {
        setAmplitude(Math.random() * 0.7 + 0.3);
      }, 150);
      return () => clearInterval(interval);
    } else {
      setAmplitude(0.3);
    }
  }, [isRecording, isAISpeaking]);

  return (
    // Animated Voice Circle
    <div className="relative">
      {/* Outer glow ring */}
      <div
        className={cn(
          "absolute inset-0 top-1/2 left-1/2 mt-[-70px] ml-[-70px] size-[140px] rounded-full blur-xl transition-all duration-300 sm:mt-[-90px] sm:ml-[-90px] sm:size-[180px] md:mt-[-140px] md:ml-[-140px] md:size-[280px]",
          disabled
            ? "bg-gray-300/20 dark:bg-slate-700/10"
            : isRecording || isProcessing
              ? "bg-gradient-to-r from-cyan-500/40 to-purple-500/40"
              : isAISpeaking
                ? "bg-gradient-to-r from-green-500/40 to-blue-500/40"
                : isDataLoading
                  ? "bg-gray-400/20 dark:bg-slate-700/20"
                  : "bg-gray-300/30 dark:bg-slate-600/20",
        )}
        style={{ transform: disabled ? "scale(1)" : `scale(${1 + amplitude * 0.5})` }}
      />

      {/* Main circle */}
      <div
        className={cn(
          "relative size-36 cursor-pointer rounded-full border-4 transition-all duration-300 sm:size-44 md:size-64",
          disabled
            ? "cursor-not-allowed border-gray-300 bg-gray-100/80 dark:border-slate-700 dark:bg-slate-800/30"
            : isRecording || isProcessing
              ? "border-cyan-400 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 shadow-2xl shadow-cyan-500/20"
              : isAISpeaking
                ? "border-green-400 bg-gradient-to-r from-green-500/20 to-blue-500/20 shadow-2xl shadow-green-500/20"
                : isDataLoading
                  ? "border-gray-400 bg-gray-200/60 dark:border-slate-700 dark:bg-slate-700/60"
                  : "border-gray-300 bg-white/80 shadow-lg hover:border-gray-400 dark:border-slate-600 dark:bg-slate-800/50 dark:hover:border-slate-500",
          (disabled || isAISpeaking || isProcessing || isDataLoading) && "cursor-not-allowed",
        )}
        style={{
          transform: disabled ? "scale(1)" : `scale(${1 + amplitude * 0.1})`,
        }}
        onClick={disabled ? undefined : handleVoiceInput}
      >
        {/* Inner animated waves */}
        <div className="absolute inset-2 overflow-hidden rounded-full sm:inset-3 md:inset-4">
          <div
            className={cn(
              "absolute inset-0 rounded-full bg-gray-200/40 transition-all duration-150 dark:bg-slate-600/20",
              disabled
                ? "bg-gray-200/20 dark:bg-slate-700/10"
                : (isRecording || isProcessing) &&
                    "bg-gradient-to-r from-cyan-400/40 to-purple-400/40",
              isAISpeaking && "bg-gradient-to-r from-green-400/40 to-blue-400/40",
              isDataLoading && "bg-gray-300/30 dark:bg-slate-600/30",
            )}
            style={{
              transform: disabled ? "scale(1)" : `scale(${amplitude})`,
              filter: "blur(2px)",
            }}
          />
          <div
            className={cn(
              "absolute inset-0 rounded-full transition-all duration-150",
              disabled
                ? "bg-gray-100/30 dark:bg-slate-700/20"
                : isRecording || isProcessing
                  ? "bg-gradient-to-r from-cyan-400/40 to-purple-400/40"
                  : isAISpeaking
                    ? "bg-gradient-to-r from-green-300/60 to-blue-300/60"
                    : isDataLoading
                      ? "bg-gray-400/40 dark:bg-slate-500/40"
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
  );
}

export default RecorderMic;
