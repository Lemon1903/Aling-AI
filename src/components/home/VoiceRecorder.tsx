import { XCircle, AlertCircle } from "lucide-react";
import { useState } from "react";
import RecorderMic from "@/components/home/RecorderMic";
import VoiceError from "@/components/home/VoiceError";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { VoiceCommandResult } from "@/components/VoiceCommandResult";
import { useConversationAI } from "@/contexts/conversation-ai-context";
import { useItems } from "@/contexts/items-context";
import { useLiveMode } from "@/contexts/live-mode-context";
import { useLiveSession } from "@/hooks/useLiveSession";
import { useTransactions } from "@/contexts/transaction-context";
import { useSaveTransaction } from "@/hooks/useSaveTransaction";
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
  const { isLive } = useLiveMode();

  // Use global voice context instead of local hooks
  const {
    isRecording,
    isProcessing,
    isAISpeaking,
    voiceResult,
    sessionPromise,
    errorMessage,
    setVoiceResult,
    setVoiceError,
    startRecording,
    stopAndProcessRecording,
    cancelOperation,
    startVoiceSession,
    endVoiceSession,
    resetVoiceSession,
    speakText,
    chatService,
  } = useConversationAI();

  // Get current inventory and transaction data for context
  const { items, isLoading: itemsLoading } = useItems();
  const { transactions, isLoading: transactionsLoading } = useTransactions();
  const { sessionProducts } = useLiveSession();

  const saveTransaction = useSaveTransaction();

  // Check if data is still loading
  const isDataLoading = itemsLoading || transactionsLoading;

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
      startVoiceSession({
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
    }

    // Start recording immediately without waiting for session
    startRecording();
  };

  const handleStopAndProcess = async () => {
    const transcribedText = await stopAndProcessRecording();
    if (!transcribedText) {
      return; // Error already handled in the context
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
    if (!chatService.hasActiveSession) {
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
      } catch (error) {
        console.error("Session creation failed:", error);
        let errorMessage = "Failed to create voice session. Please try again.";
        if (error instanceof Error && error.message === "Session creation timeout") {
          errorMessage = "Session creation took too long. Please try again.";
        }
        setVoiceError("Voice Error: " + errorMessage);
        return;
      }
    }

    // Step 3: Send to chat service
    console.log("Sending to chat service...");
    const aiResponse = await chatService.sendMessage(transcribedText);
    const popupConfirmation = handleAIResponse(aiResponse);
    console.log("AI response:", aiResponse);

    // Step 4: Convert AI response to speech and play it
    if (popupConfirmation) {
      console.log("Confirmation popup opened");
      await speakText("Just to confirm", SPEECH_VOICE);
      setVoiceResult(popupConfirmation);
    } else {
      console.log("Converting AI response to speech...");
      await speakText(aiResponse, SPEECH_VOICE);
    }
  };

  const handleAIResponse = (response: string) => {
    if (response.toLowerCase().includes(CONFIRMATION_KEYWORD)) {
      return extractJsonObject<VoiceCommandExpectedOutput>(response);
    }
    return null;
  };

  const handleConfirm = (result: VoiceCommandOutput) => {
    setVoiceResult(null);
    chatService.sendMessage("Confirmed.").then(async (aiResponse: string) => {
      console.log("AI response:", aiResponse);
      await speakText(aiResponse, SPEECH_VOICE);
      saveTransaction.mutate({ ...result, sessionId: chatService.currentSession?.id });
      endVoiceSession("operation");
    });
  };

  const handleCancel = async () => {
    setVoiceResult(null);
    const aiResponse = await chatService.sendMessage("Cancelled.");
    console.log("AI response:", aiResponse);
    await speakText(aiResponse, SPEECH_VOICE);
  };

  return (
    <div className="relative flex w-full flex-col items-center justify-center">
      <div className="flex w-full flex-col items-center gap-y-2 sm:gap-y-3 md:gap-y-6">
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
              <Button onClick={cancelOperation} variant="destructive" size="sm">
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

        {/* End Session button */}
        {chatService.hasActiveSession &&
          !isProcessing &&
          !isAISpeaking &&
          !isRecording &&
          (chatService.currentSession?.messages.length ?? 0) > 0 && (
            <div className="flex gap-4">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive">Reset Session</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure you want to end this session?</AlertDialogTitle>
                    <AlertDialogDescription>
                      All unsaved progress will be lost.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={resetVoiceSession}>Continue</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
              <Button onClick={() => endVoiceSession()}>Save Session</Button>
            </div>
          )}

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
