import { Button } from "@/components/ui/button";
import { VoiceCommandResult } from "@/components/VoiceCommandResult";
import { useVoiceRecording } from "@/hooks/useVoiceRecording";
import { db } from "@/lib/firebase";
import { cn } from "@/lib/utils";
import { processVoiceCommand } from "@/services/voice-command-api";
import type { AIPromptResponse } from "@/types/voice-command";
import { useMutation } from "@tanstack/react-query";
import {
  collection,
  doc,
  getDoc,
  increment,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { Mic, XCircle } from "lucide-react";
import { useEffect, useState } from "react";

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
        const modifiedItems = [];
        for (const item of commandResult.items) {
          const itemDoc = await getDoc(doc(db, "items", item.name));
          modifiedItems.push({
            ...item,
            price: itemDoc.exists() ? itemDoc.data().price : item.price,
          });
        }
        setVoiceResult({ ...commandResult, items: modifiedItems });
      }
    } catch (err) {
      setVoiceError(err instanceof Error ? err.message : "Failed to process voice command");
    } finally {
      setIsProcessing(false);
    }
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (voiceResult) {
        console.log("Saving to database:", voiceResult);
        setVoiceResult(null);

        // Save transaction record
        await setDoc(doc(collection(db, "transactions")), {
          ...voiceResult,
          createdAt: serverTimestamp(),
        });

        // Process each item in the voice result
        for (const item of voiceResult.items) {
          const itemDocRef = doc(db, "items", item.name);
          const itemDoc = await getDoc(itemDocRef);

          if (itemDoc.exists()) {
            // Item exists - update quantity based on operation
            const currentData = itemDoc.data();
            const currentQuantity = currentData.quantity || 0;

            if (voiceResult.operation === "add") {
              // Add to inventory (restock)
              await updateDoc(itemDocRef, {
                quantity: increment(item.quantity),
                price: item.price > 0 ? item.price : currentData.price,
                lastUpdated: serverTimestamp(),
              });
            } else if (voiceResult.operation === "subtract") {
              // Subtract from inventory (sale)
              const newQuantity = Math.max(0, currentQuantity - item.quantity);
              await updateDoc(itemDocRef, {
                quantity: newQuantity,
                lastUpdated: serverTimestamp(),
              });
              // if (newQuantity === 0) {
              //   setItemsCount((prevCount) => {
              //     return prevCount ? prevCount - 1 : prevCount;
              //   });
              // }
            }
          } else {
            // Item doesn't exist
            if (voiceResult.operation === "add") {
              // Create new item only if operation is ADD
              await setDoc(itemDocRef, {
                name: item.name,
                quantity: item.quantity,
                price: item.price,
                createdAt: serverTimestamp(),
                lastUpdated: serverTimestamp(),
              });
            }
            // If operation is SUBTRACT and item doesn't exist, do nothing
          }
        }
      }
    },
  });

  const handleCancelVoiceCommand = () => {
    setVoiceResult(null);
  };

  return (
    <div className="order-1 flex flex-col items-center justify-center max-lg:mb-4 lg:order-2">
      <div className="relative flex w-full flex-col items-center gap-y-8">
        {/* Animated Voice Circle */}
        <div className="relative">
          {/* Outer glow ring */}
          <div
            className={cn(
              "absolute inset-0 top-1/2 left-1/2 mt-[-100px] ml-[-100px] size-[200px] rounded-full blur-xl transition-all duration-300 md:mt-[-140px] md:ml-[-140px] md:size-[280px]",
              isListening || isProcessing
                ? "bg-gradient-to-r from-cyan-500/40 to-purple-500/40"
                : "bg-gray-300/30 dark:bg-slate-600/20",
            )}
            style={{ transform: `scale(${1 + amplitude * 0.5})` }}
          />

          {/* Main circle */}
          <div
            className={cn(
              "relative size-48 cursor-pointer rounded-full border-4 transition-all duration-300 md:size-64",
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
            <div className="absolute inset-4 overflow-hidden rounded-full">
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
                  "size-8 transition-colors duration-300 md:size-10",
                  isListening || isProcessing ? "text-white" : "text-gray-500 dark:text-slate-400",
                )}
              />
            </div>
          </div>
        </div>

        {/* Location and Status */}
        <div className="space-y-2 text-center">
          {/* Cancel Button (static, below mic, professional style) */}
          {isListening && !isProcessing && (
            <div className="z-10 mt-4 flex w-full justify-center">
              <Button onClick={handleCancelRecording} variant="destructive">
                <XCircle className="h-5 w-5 md:h-6 md:w-6" />
                <span className="text-sm font-bold md:text-base">Cancel</span>
              </Button>
            </div>
          )}

          <h2 className="text-xl font-bold text-gray-900 md:text-2xl dark:text-white">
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
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-red-700 dark:border-red-500/30 dark:bg-red-950/50 dark:text-red-300">
            <p className="text-sm">{voiceError}</p>
          </div>
        )}

        {recordingError && (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-red-700 dark:border-red-500/30 dark:bg-red-950/50 dark:text-red-300">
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
