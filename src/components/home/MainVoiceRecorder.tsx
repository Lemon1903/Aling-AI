import { useState } from "react";

import VoiceRecorder from "@/components/home/VoiceRecorder";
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
import { Button } from "@/components/ui/button copy";
import { VoiceCommandResult } from "@/components/VoiceCommandResult";
import { useConversationAI } from "@/contexts/conversation-ai-context";
import { useItems } from "@/contexts/items-context";
import { useTransactions } from "@/contexts/transaction-context";
import { useSaveTransaction } from "@/hooks/useSaveTransaction";
import { CONFIRMATION_KEYWORD, SPEECH_VOICE } from "@/lib/constants";
import { SYSTEM_PROMPT } from "@/lib/prompts";
import { extractJsonObject } from "@/lib/utils";
import { saveSession } from "@/services/chat-session-service";
import type { VoiceCommandExpectedOutput, VoiceCommandOutput } from "@/types/voice-command";

function MainVoiceRecorder() {
  const [voiceError, setVoiceError] = useState<string | null>(null);

  // Use global voice context instead of local hooks
  const {
    isRecording,
    isProcessing,
    isAISpeaking,
    voiceResult,
    sessionPromise,
    errorMessage,
    setVoiceResult,
    startRecording,
    stopAndProcessRecording,
    cancelOperation,
    startVoiceSession,
    endVoiceSession,
    resetVoiceSession,
    speakText,
    chatService,
  } = useConversationAI();

  const saveTransaction = useSaveTransaction();

  // Get current inventory and transaction data for context
  const { items, isLoading: itemsLoading } = useItems();
  const { transactions, isLoading: transactionsLoading } = useTransactions();

  // Check if data is still loading
  const isDataLoading = itemsLoading || transactionsLoading;
  const finalErrorMessage = errorMessage || voiceError;

  const handleStartRecording = async () => {
    setVoiceError(null);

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

    // Start recording immediately without waiting for session
    startRecording();
  };

  const handleStopAndProcess = async () => {
    const transcribedText = await stopAndProcessRecording();

    // Step 2: Wait for session to be ready if needed
    if (!chatService.hasActiveSession) {
      if (!sessionPromise) {
        setVoiceError("Voice Error: Voice session not ready. Please try again.");
        return;
      }

      try {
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
    const aiResponse = await chatService.sendMessage(transcribedText);
    const popupConfirmation = handleAIResponse(aiResponse);

    // Step 4: Convert AI response to speech and play it
    if (popupConfirmation) {
      await speakText("Just to confirm", SPEECH_VOICE);
      setVoiceResult(popupConfirmation);
    } else {
      await speakText(aiResponse, SPEECH_VOICE);
    }
  };

  const handleAIResponse = (response: string) => {
    if (response.toLowerCase().includes(CONFIRMATION_KEYWORD)) {
      return extractJsonObject<VoiceCommandExpectedOutput>(response);
    }
    return null;
  };

  const handleConfirmTransaction = (result: VoiceCommandOutput) => {
    setVoiceResult(null);
    chatService.sendMessage("Confirmed.").then(async (aiResponse: string) => {
      await speakText(aiResponse, SPEECH_VOICE);
      saveTransaction.mutate({ ...result, sessionId: chatService.currentSession?.id });
      endVoiceSession("operation");
    });
  };

  const handleCancelTransaction = async () => {
    setVoiceResult(null);
    const aiResponse = await chatService.sendMessage("Cancelled.");
    await speakText(aiResponse, SPEECH_VOICE);
  };

  return (
    <>
      <VoiceRecorder
        onRecord={handleStartRecording}
        onStop={handleStopAndProcess}
        onCancel={cancelOperation}
        isRecording={isRecording}
        isProcessing={isProcessing}
        isAISpeaking={isAISpeaking}
        isDataLoading={isDataLoading}
        errorMessage={finalErrorMessage}
      />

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

      {/* Voice Command Result Dialog */}
      {voiceResult && (
        <VoiceCommandResult
          result={voiceResult}
          onClose={() => handleCancelTransaction()}
          onConfirm={() => handleConfirmTransaction(voiceResult)}
        />
      )}
    </>
  );
}

export default MainVoiceRecorder;
