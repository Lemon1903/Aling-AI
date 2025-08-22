import { Mic, Volume2, XCircle } from "lucide-react";
import { useEffect, useState } from "react";

import VoiceError from "@/components/home/VoiceError";
import { Button } from "@/components/ui/button";
import { VoiceCommandResult } from "@/components/VoiceCommandResult";
import { useItems } from "@/contexts/items-context";
import { useLiveMode } from "@/contexts/live-mode-context";
import { useTransactions } from "@/contexts/transaction-context";
import { useChatService } from "@/hooks/useChatService";
import useSpeechToText from "@/hooks/useSpeechToText";
import { useTextToSpeech } from "@/hooks/useTextToSpeech";
import { useVoiceRecording } from "@/hooks/useVoiceRecording";
import { SYSTEM_PROMPT } from "@/lib/prompts";
import { cn } from "@/lib/utils";
import { getItemByName } from "@/services/inventory-service";
import { processVoiceCommand } from "@/services/voice-command-api";
import type { VoiceCommandOutput } from "@/types/voice-command";

function VoiceRecorder() {
  const [voiceResult, setVoiceResult] = useState<VoiceCommandOutput | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [amplitude, setAmplitude] = useState(0.3);
  const [sessionPromise, setSessionPromise] = useState<Promise<string> | null>(null);

  const { isLive } = useLiveMode();

  const { startRecording, stopRecording, isRecording, error: recordingError } = useVoiceRecording();
  const { isLoading: isSpeechProcessing, error: sttError, convertSpeechToText } = useSpeechToText();

  const {
    startSession,
    sendMessage,
    isLoading: isChatLoading,
    error: chatError,
    hasActiveSession,
  } = useChatService();

  const {
    isSpeaking: isAISpeaking,
    isConverting,
    error: ttsError,
    startSpeaking,
    stopSpeaking,
  } = useTextToSpeech();

  // Get current inventory and transaction data for context
  const { items, isLoading: itemsLoading } = useItems();
  const { transactions, isLoading: transactionsLoading } = useTransactions();

  // Check if data is still loading
  const isDataLoading = itemsLoading || transactionsLoading;

  const isProcessing = isSpeechProcessing || isChatLoading || isConverting;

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

  const handleVoiceInput = async () => {
    setVoiceError(null);

    if (isRecording) {
      await handleStopAndProcess();
    } else {
      await handleStartRecording();
    }
  };

  const handleStartRecording = async () => {
    if (isDataLoading || isAISpeaking) {
      return;
    }

    if (!isLive) {
      // Start session asynchronously (don't await)
      const sessionPromiseRef = startSession({
        sessionKey: "voice-command",
        systemPrompt: SYSTEM_PROMPT,
        contextData: { items, transactions },
        onSessionStart: (sessionId: string) => {
          console.log("Voice session started:", sessionId);
        },
        onSessionEnd: (sessionId: string) => {
          console.log("Voice session ended:", sessionId);
        },
      });

      // Store the promise so we can await it later
      setSessionPromise(sessionPromiseRef);
    }

    // Start recording immediately without waiting for session
    await startRecording();
  };

  const handleCancelRecording = () => {
    // Stop any ongoing speech
    if (isAISpeaking) {
      stopSpeaking();
    } else {
      stopRecording();
    }
  };

  const handleStopAndProcess = async () => {
    if (isDataLoading || isAISpeaking) {
      return;
    }

    const audioBlob = await stopRecording();
    if (!audioBlob) {
      setVoiceError("No audio recorded");
      return;
    }

    // Step 1: Convert speech to text
    console.log("Converting speech to text...");
    const transcribedText = await convertSpeechToText(audioBlob);
    console.log("Transcribed text:", transcribedText);

    if (!transcribedText.trim()) {
      setVoiceError("No speech detected");
      return;
    }

    // if live mode on
    if (isLive) {
      const commandResult = await processVoiceCommand(transcribedText);
      setVoiceResult({
        ...commandResult,
        items: await Promise.all(
          commandResult.items.map(async (item) => {
            const foundItem = await getItemByName(item.name);
            return {
              ...item,
              price: foundItem ? foundItem.price : item.price,
            };
          }),
        ),
      });
      return;
    }

    // Step 2: Wait for session to be ready if needed
    if (!hasActiveSession) {
      if (!sessionPromise) {
        setVoiceError("Voice session not ready. Please try again.");
        return;
      }

      try {
        console.log("Waiting for session to be ready...");
        // Add timeout to prevent indefinite waiting
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error("Session creation timeout")), 15000),
        );
        await Promise.race([sessionPromise, timeoutPromise]);
        console.log("Session is now ready!");
      } catch (error) {
        console.error("Session creation failed:", error);
        let errorMessage = "Failed to create voice session. Please try again.";
        if (error instanceof Error && error.message === "Session creation timeout") {
          errorMessage = "Session creation took too long. Please try again.";
        }
        setVoiceError(errorMessage);
        return;
      } finally {
        setSessionPromise(null);
      }
    }

    // Step 3: Send to chat service
    console.log("Sending to chat service...");
    const aiResponse = await sendMessage(transcribedText);
    console.log("AI response:", aiResponse);

    // Step 4: Convert AI response to speech and play it
    console.log("Converting AI response to speech...");
    await startSpeaking(aiResponse, "echo");
  };

  return (
    <div className="flex w-full flex-col items-center justify-center">
      <div className="relative flex w-full flex-col items-center gap-y-2 sm:gap-y-3 md:gap-y-6">
        {/* Animated Voice Circle */}
        <div className="relative">
          {/* Outer glow ring */}
          <div
            className={cn(
              "absolute inset-0 top-1/2 left-1/2 mt-[-70px] ml-[-70px] size-[140px] rounded-full blur-xl transition-all duration-300 sm:mt-[-90px] sm:ml-[-90px] sm:size-[180px] md:mt-[-140px] md:ml-[-140px] md:size-[280px]",
              isRecording || isProcessing
                ? "bg-gradient-to-r from-cyan-500/40 to-purple-500/40"
                : isAISpeaking
                  ? "bg-gradient-to-r from-green-500/40 to-blue-500/40"
                  : isDataLoading
                    ? "bg-gray-400/20 dark:bg-slate-700/20"
                    : "bg-gray-300/30 dark:bg-slate-600/20",
            )}
            style={{ transform: `scale(${1 + amplitude * 0.5})` }}
          />

          {/* Main circle */}
          <div
            className={cn(
              "relative size-36 cursor-pointer rounded-full border-4 transition-all duration-300 sm:size-44 md:size-64",
              isRecording || isProcessing
                ? "border-cyan-400 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 shadow-2xl shadow-cyan-500/20"
                : isAISpeaking
                  ? "border-green-400 bg-gradient-to-r from-green-500/20 to-blue-500/20 shadow-2xl shadow-green-500/20"
                  : isDataLoading
                    ? "border-gray-400 bg-gray-200/60 dark:border-slate-700 dark:bg-slate-700/60"
                    : "border-gray-300 bg-white/80 shadow-lg hover:border-gray-400 dark:border-slate-600 dark:bg-slate-800/50 dark:hover:border-slate-500",
              (isAISpeaking || isProcessing || isDataLoading) && "cursor-not-allowed",
            )}
            style={{
              transform: `scale(${1 + amplitude * 0.1})`,
            }}
            onClick={handleVoiceInput}
          >
            {/* Inner animated waves */}
            <div className="absolute inset-2 overflow-hidden rounded-full sm:inset-3 md:inset-4">
              <div
                className={cn(
                  "absolute inset-0 rounded-full bg-gray-200/40 transition-all duration-150 dark:bg-slate-600/20",
                  (isRecording || isProcessing) &&
                    "bg-gradient-to-r from-cyan-400/40 to-purple-400/40",
                  isAISpeaking && "bg-gradient-to-r from-green-400/40 to-blue-400/40",
                  isDataLoading && "bg-gray-300/30 dark:bg-slate-600/30",
                )}
                style={{
                  transform: `scale(${amplitude})`,
                  filter: "blur(2px)",
                }}
              />
              <div
                className={cn(
                  "absolute inset-0 rounded-full transition-all duration-150",
                  isRecording || isProcessing
                    ? "bg-gradient-to-r from-cyan-400/40 to-purple-400/40"
                    : isAISpeaking
                      ? "bg-gradient-to-r from-green-300/60 to-blue-300/60"
                      : isDataLoading
                        ? "bg-gray-400/40 dark:bg-slate-500/40"
                        : "bg-gray-200/40 dark:bg-slate-600/20",
                )}
                style={{
                  transform: `scale(${amplitude * 0.8})`,
                  filter: "blur(1px)",
                }}
              />
            </div>

            {/* Center microphone/speaker icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              {isAISpeaking ? (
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
              <Button onClick={handleCancelRecording} variant="destructive" size="sm">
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
              isRecording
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
                isRecording
                  ? "animate-pulse bg-cyan-400"
                  : isProcessing
                    ? "animate-pulse bg-purple-400"
                    : isAISpeaking
                      ? "animate-pulse bg-green-400"
                      : isDataLoading
                        ? "animate-pulse bg-yellow-500"
                        : "bg-gray-500 dark:bg-slate-400",
              )}
            />
            {isAISpeaking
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
        {recordingError ? (
          <VoiceError errorMessage={`Recording Error: ${recordingError}`} />
        ) : voiceError ? (
          <VoiceError errorMessage={`Voice Error: ${voiceError}`} />
        ) : sttError ? (
          <VoiceError errorMessage={`Speech Processing Error: ${sttError}`} />
        ) : chatError ? (
          <VoiceError errorMessage={`Chat Error: ${chatError}`} />
        ) : ttsError ? (
          <VoiceError errorMessage={`Text-to-Speech Error: ${ttsError}`} />
        ) : null}

        {/* Voice Command Result Dialog */}
        {voiceResult && (
          <VoiceCommandResult result={voiceResult} onClose={() => setVoiceResult(null)} />
        )}
      </div>
    </div>
  );
}

export default VoiceRecorder;
