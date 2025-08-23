import { XCircle, AlertCircle } from "lucide-react";
import { useState } from "react";

import RecorderMic from "@/components/home/RecorderMic";
import { Button } from "@/components/ui/button";
import { VoiceCommandResult } from "@/components/VoiceCommandResult";
import { useItems } from "@/contexts/items-context";
import { useLiveMode } from "@/contexts/live-mode-context";
import { useLiveSession } from "@/hooks/useLiveSession";
import { useTransactions } from "@/contexts/transaction-context";
import { useChatService } from "@/hooks/useChatService";
import { useSaveTransaction } from "@/hooks/useSaveTransaction";
import useSpeechToText from "@/hooks/useSpeechToText";
import { useTextToSpeech } from "@/hooks/useTextToSpeech";
import { useVoiceRecording } from "@/hooks/useVoiceRecording";
import { CONFIRMATION_KEYWORD, SPEECH_VOICE } from "@/lib/constants";
import { SYSTEM_PROMPT } from "@/lib/prompts";
import { cn, extractJsonObject } from "@/lib/utils";
import { saveSession } from "@/services/chat-session-service";
import { getItemByName } from "@/services/inventory-service";
import { processVoiceCommand } from "@/services/voice-command-api";
import { type VoiceCommandExpectedOutput, type VoiceCommandOutput } from "@/types/voice-command";
import { type ItemInput } from "@/types/global";

interface VoiceRecorderProps {
  disabled?: boolean;
}

function VoiceRecorder({ disabled = false }: VoiceRecorderProps) {
  const [voiceResult, setVoiceResult] = useState<VoiceCommandOutput | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [sessionPromise, setSessionPromise] = useState<Promise<string> | null>(null);

  const { isLive } = useLiveMode();

  const { startRecording, stopRecording, isRecording, error: recordingError } = useVoiceRecording();
  const { isLoading: isSpeechProcessing, error: sttError, convertSpeechToText } = useSpeechToText();

  const {
    currentSession,
    isLoading: isChatLoading,
    error: chatError,
    hasActiveSession,
    startSession,
    sendMessage,
    endSession,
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
  const { sessionProducts } = useLiveSession();

  const saveTransaction = useSaveTransaction();

  // Check if data is still loading
  const isDataLoading = itemsLoading || transactionsLoading;
  const isProcessing = isSpeechProcessing || isChatLoading || isConverting || !!voiceResult;
  const errorMessage = recordingError || sttError || chatError || ttsError || voiceError;

  const handleVoiceInput = () => {
    if (disabled || isDataLoading || isProcessing || isAISpeaking) {
      return;
    }

    setVoiceError(null);

    if (isRecording) {
      handleStopAndProcess();
    } else {
      handleStartRecording();
    }
  };

  const handleStartRecording = async () => {
    if (!isLive) {
      // Start session asynchronously (don't await)
      const sessionPromiseRef = startSession({
        sessionKey: "voice-command",
        systemPrompt: SYSTEM_PROMPT,
        contextData: { items, transactions },
        onSessionStart: (session) => {
          console.log("Voice session started:", session.id);
        },
        onSessionEnd: (session) => {
          console.log("Voice session ended:", session.id);
          saveSession(session);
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
    const audioBlob = await stopRecording();
    if (!audioBlob) {
      setVoiceError("Voice Error: No audio recorded");
      return;
    }

    // Step 1: Convert speech to text
    console.log("Converting speech to text...");
    const transcribedText = await convertSpeechToText(audioBlob);
    console.log("Transcribed text:", transcribedText);

    if (!transcribedText.trim()) {
      setVoiceError("Voice Error: No speech detected");
      return;
    }

    // if live mode on, no need for conversation, just process command
    if (isLive) {
      try {
        // Import the useTempTransactions store
        const { useTempTransactions } = await import("@/stores/useTempTransactions");
        const { addTransaction: addTempTransaction } = useTempTransactions.getState();

        // Process the voice command
        const commandResult = await processVoiceCommand(transcribedText);

        // Filter items to only include those that exist in session products
        const filteredItems = await Promise.all(
          commandResult.items.map(async (item) => {
            // Try to find item by exact name first
            let foundItem = await getItemByName(item.name);

            // If not found by exact name, try to find a partial match among session products
            if (!foundItem || !foundItem.id || !sessionProducts.includes(foundItem.id)) {
              // Get all session product items
              const sessionItemsPromises = sessionProducts.map((id) => getItemById(id));
              const sessionItems = (await Promise.all(sessionItemsPromises)).filter(Boolean);

              // Find closest match by name (case insensitive partial match)
              const lowerCaseItemName = item.name.toLowerCase();
              const matchItem = sessionItems.find(
                (sessItem) =>
                  sessItem?.name.toLowerCase().includes(lowerCaseItemName) ||
                  lowerCaseItemName.includes(sessItem?.name.toLowerCase() || ""),
              );

              if (matchItem) foundItem = matchItem;
            }

            // Only include items that are in the session products
            if (foundItem && foundItem.id && sessionProducts.includes(foundItem.id)) {
              console.log(`Found matching product: ${foundItem.name}`);
              return {
                ...item,
                id: foundItem.id,
                name: foundItem.name, // Use the actual item name from the database
                sellingPrice: foundItem.sellingPrice,
              };
            }

            console.log(`Product not found or not in session: ${item.name}`);
            return null;
          }),
        );

        // Remove null items
        const validItems = filteredItems.filter(Boolean) as ItemInput[];

        // If we have valid items, add to temporary transactions
        if (validItems.length > 0) {
          // Add to temporary transactions store without showing confirmation dialog
          validItems.forEach((item) => {
            if (item) {
              // Added null check
              addTempTransaction({
                productId: item.id || "",
                productName: item.name,
                quantity: item.quantity,
                price: item.sellingPrice || 0,
                operation: "subtract",
                customerName: "Anonymous Customer",
              });
            }
          });
        } else {
          // Show error if no valid items found
          setVoiceError("Voice Error: No valid products found in selected session items");
        }
      } catch (error) {
        console.error("Error processing voice command:", error);
        setVoiceError(`Voice Error: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
      return;
    }

    // Step 2: Wait for session to be ready if needed
    if (!hasActiveSession) {
      if (!sessionPromise) {
        setVoiceError("Voice Error: Voice session not ready. Please try again.");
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
        setVoiceError("Voice Error: " + errorMessage);
        return;
      } finally {
        setSessionPromise(null);
      }
    }

    // Step 3: Send to chat service
    console.log("Sending to chat service...");
    const aiResponse = await sendMessage(transcribedText);
    const popupConfirmation = handleAIResponse(aiResponse);
    console.log("AI response:", aiResponse);

    // Step 4: Convert AI response to speech and play it
    if (popupConfirmation) {
      console.log("Confirmation popup opened");
      await startSpeaking("Just to confirm", SPEECH_VOICE);
      setVoiceResult(popupConfirmation);
    } else {
      console.log("Converting AI response to speech...");
      await startSpeaking(aiResponse, SPEECH_VOICE);
    }
  };

  const handleAIResponse = (response: string) => {
    if (response.includes(CONFIRMATION_KEYWORD)) {
      return extractJsonObject<VoiceCommandExpectedOutput>(response);
    }
    return null;
  };

  const handleConfirm = (result: VoiceCommandOutput) => {
    setVoiceResult(null);
    sendMessage("Confirmed.").then(async (aiResponse) => {
      console.log("AI response:", aiResponse);
      await startSpeaking(aiResponse, SPEECH_VOICE);
      saveTransaction.mutate({ ...result, sessionId: currentSession?.id });
      endSession("operation");
    });
  };

  const handleCancel = async () => {
    setVoiceResult(null);
    const aiResponse = await sendMessage("Cancelled.");
    console.log("AI response:", aiResponse);
    await startSpeaking(aiResponse, SPEECH_VOICE);
  };

  return (
    <div className="flex w-full flex-col items-center justify-center">
      <div className="relative flex w-full flex-col items-center gap-y-2 sm:gap-y-3 md:gap-y-6">
        <RecorderMic
          isRecording={isRecording}
          isProcessing={isProcessing}
          isAISpeaking={isAISpeaking}
          isDataLoading={isDataLoading}
          handleVoiceInput={handleVoiceInput}
          disabled={disabled}
        />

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
                          ? "animate-pulse bg-yellow-500"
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

        {/* Voice Command Result Dialog */}
        {voiceResult && (
          <VoiceCommandResult
            result={voiceResult}
            onClose={() => handleCancel()}
            onConfirm={() => handleConfirm(voiceResult)}
          />
        )}

        {/* Disabled Message */}
        {disabled && (
          <div className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-800 dark:border-yellow-800/30 dark:bg-yellow-900/20 dark:text-yellow-300">
            <AlertCircle className="h-4 w-4" />
            <span>Select products and start broadcasting to use voice commands</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default VoiceRecorder;
