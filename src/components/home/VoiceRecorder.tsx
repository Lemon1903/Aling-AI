import { useMutation } from "@tanstack/react-query";
import { Mic, XCircle } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { VoiceCommandResult } from "@/components/VoiceCommandResult";
import { useVoiceRecording } from "@/hooks/useVoiceRecording";
import { cn } from "@/lib/utils";
import { addItem, addTransaction, getItem, updateItem } from "@/services/inventory-service";
import { processVoiceCommand } from "@/services/voice-command-api";
import type { AIPromptResponse } from "@/types/voice-command";

function VoiceRecorder() {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [voiceResult, setVoiceResult] = useState<AIPromptResponse | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [amplitude, setAmplitude] = useState(0.3);
  const { startRecording, stopRecording, error: recordingError } = useVoiceRecording();

  // Animation effect for voice recording
  useEffect(() => {
    if (isListening) {
      const interval = setInterval(() => {
        setAmplitude(Math.random() * 0.7 + 0.3);
      }, 150);
      return () => clearInterval(interval);
    } else {
      setAmplitude(0.3);
    }
  }, [isListening]);

  const handleVoiceInput = async () => {
    if (isListening) {
      await handleStopAndProcess();
    } else {
      await handleStartRecording();
    }
  };

  const handleStartRecording = async () => {
    setIsListening(true);
    setVoiceError(null);
    await startRecording();
  };

  const handleCancelRecording = async () => {
    setIsListening(false);
    setVoiceError(null);
    await stopRecording();
  };

  const handleStopAndProcess = async () => {
    setIsListening(false);
    setIsProcessing(true);
    setVoiceError(null);
    try {
      const audioBlob = await stopRecording();
      if (audioBlob) {
        const commandResult = await processVoiceCommand(audioBlob);
        setVoiceResult({
          ...commandResult,
          items: await Promise.all(
            commandResult.items.map(async (item) => {
              const { item: foundItem } = await getItem(item.name);
              return {
                ...item,
                price: foundItem ? foundItem.price : item.price,
              };
            }),
          ),
        });
      }
    } catch (err) {
      setVoiceError(err instanceof Error ? err.message : "Failed to process voice command");
    } finally {
      setIsProcessing(false);
    }
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      console.log("Saving to database:", voiceResult);
      try {
        await addTransaction(voiceResult);
        // Process each item in the voice result
        voiceResult?.items.forEach(async (item) => {
          try {
            const updated = await updateItem(item, voiceResult.operation);
            if (!updated) await addItem(item);
          } catch (error) {
            console.error("Error updating item:", error);
          }
        });
      } catch (error) {
        console.error("Error saving voice result:", error);
      } finally {
        setVoiceResult(null);
      }
    },
  });

  const handleCancelVoiceCommand = () => {
    setVoiceResult(null);
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative flex w-full flex-col items-center gap-y-3 md:gap-y-6">
        {/* Animated Voice Circle */}
        <div className="relative">
          {/* Outer glow ring */}
          <div
            className={cn(
              "absolute inset-0 top-1/2 left-1/2 mt-[-90px] ml-[-90px] size-[180px] rounded-full blur-xl transition-all duration-300 sm:mt-[-100px] sm:ml-[-100px] sm:size-[200px] md:mt-[-140px] md:ml-[-140px] md:size-[280px]",
              isListening || isProcessing
                ? "bg-gradient-to-r from-cyan-500/40 to-purple-500/40"
                : "bg-gray-300/30 dark:bg-slate-600/20",
            )}
            style={{ transform: `scale(${1 + amplitude * 0.5})` }}
          />

          {/* Main circle */}
          <div
            className={cn(
              "relative size-44 cursor-pointer rounded-full border-4 transition-all duration-300 sm:size-48 md:size-64",
              isListening || isProcessing
                ? "border-cyan-400 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 shadow-2xl shadow-cyan-500/20"
                : "border-gray-300 bg-white/80 shadow-lg hover:border-gray-400 dark:border-slate-600 dark:bg-slate-800/50 dark:hover:border-slate-500",
            )}
            style={{
              transform: `scale(${1 + amplitude * 0.1})`,
            }}
            onClick={handleVoiceInput}
          >
            {/* Inner animated waves */}
            <div className="absolute inset-3 sm:inset-4 md:inset-4 overflow-hidden rounded-full">
              <div
                className={cn(
                  "absolute inset-0 rounded-full transition-all duration-150",
                  isListening || isProcessing
                    ? "bg-gradient-to-r from-cyan-400/40 to-purple-400/40"
                    : "bg-gray-200/40 dark:bg-slate-600/20",
                )}
                style={{
                  transform: `scale(${amplitude})`,
                  filter: "blur(2px)",
                }}
              />
              <div
                className={cn(
                  "absolute inset-2 rounded-full transition-all duration-200",
                  isListening || isProcessing
                    ? "bg-gradient-to-r from-cyan-300/60 to-purple-300/60"
                    : "bg-gray-300/50 dark:bg-slate-500/30",
                )}
                style={{
                  transform: `scale(${amplitude * 0.8})`,
                  filter: "blur(1px)",
                }}
              />
            </div>

            {/* Center microphone icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              <Mic
                className={cn(
                  "size-7 transition-colors duration-300 sm:size-8 md:size-10",
                  isListening || isProcessing ? "text-white" : "text-gray-500 dark:text-slate-400",
                )}
              />
            </div>
          </div>
        </div>

        {/* Location and Status */}
        <div className="space-y-1.5 md:space-y-2 text-center px-4">
          {/* Cancel Button (static, below mic, professional style) */}
          {isListening && !isProcessing && (
            <div className="z-10 flex w-full justify-center">
              <Button onClick={handleCancelRecording} variant="destructive" size="sm">
                <XCircle className="h-4 w-4" />
                <span className="text-sm font-bold">Cancel</span>
              </Button>
            </div>
          )}

          <h2 className="text-lg font-bold text-gray-900 sm:text-xl md:text-2xl dark:text-white">
            Parang tsismisan lang
          </h2>
          <div
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs transition-colors duration-300",
              isListening
                ? "border-cyan-500/30 bg-cyan-500/20 text-cyan-400"
                : isProcessing
                  ? "border-purple-500/30 bg-purple-500/20 text-purple-400"
                  : "border-gray-300/40 bg-gray-200/60 text-gray-600 dark:border-slate-600/30 dark:bg-slate-600/20 dark:text-slate-400",
            )}
          >
            <div
              className={cn(
                "h-2 w-2 rounded-full",
                isListening
                  ? "animate-pulse bg-cyan-400"
                  : isProcessing
                    ? "animate-pulse bg-purple-400"
                    : "bg-gray-500 dark:bg-slate-400",
              )}
            />
            {isProcessing
              ? "Processing..."
              : isListening
                ? "Nakikinig..."
                : "Pindutin at Magsalita"}
          </div>
        </div>

        {/* Error Messages */}
        {voiceError && (
          <div className="mx-4 rounded-md border border-red-200 bg-red-50 p-3 text-red-700 dark:border-red-500/30 dark:bg-red-950/50 dark:text-red-300">
            <p className="text-sm">{voiceError}</p>
          </div>
        )}

        {recordingError && (
          <div className="mx-4 rounded-md border border-red-200 bg-red-50 p-3 text-red-700 dark:border-red-500/30 dark:bg-red-950/50 dark:text-red-300">
            <p className="text-sm">Recording Error: {recordingError}</p>
          </div>
        )}
      </div>

      {/* Voice Command Result Modal */}
      {voiceResult && (
        <div className="bg-opacity-50 fixed inset-0 z-50 flex h-full items-center justify-center bg-black/30 p-4">
          <VoiceCommandResult
            result={voiceResult}
            isPending={saveMutation.isPending}
            onConfirm={() => saveMutation.mutate()}
            onCancel={handleCancelVoiceCommand}
          />
        </div>
      )}
    </div>
  );
}

export default VoiceRecorder;
