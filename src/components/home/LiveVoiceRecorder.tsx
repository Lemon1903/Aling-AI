import { AlertCircle } from "lucide-react";
import { useCallback, useRef, useState } from "react";

import VoiceRecorder from "@/components/home/VoiceRecorder";
import { useLiveSession } from "@/hooks/useLiveSession";
import useSpeechToText from "@/hooks/useSpeechToText";
import { useVoiceRecording } from "@/hooks/useVoiceRecording";
import { getItemById } from "@/services/inventory-service";
import { processVoiceCommand } from "@/services/voice-command-api";
import { useTempTransactions } from "@/stores/useTempTransactions";
import type { ItemInput } from "@/types/global";

// Interface for tracking individual processing sessions
interface ProcessingSession {
  id: string;
  audioBlob: Blob;
  status: "pending" | "transcribing" | "processing" | "completed" | "error";
  error?: string;
}

function LiveVoiceRecorder({ disabled = false }: { disabled?: boolean }) {
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [processingSessions, setProcessingSessions] = useState<ProcessingSession[]>([]);
  const sessionIdCounter = useRef(0);

  const { addTempTransaction } = useTempTransactions();
  const { isRecording, startRecording, stopRecording, error } = useVoiceRecording();
  const { convertSpeechToText } = useSpeechToText();
  const liveSession = useLiveSession(); // Get the entire hook object

  // Check if any sessions are currently being processed
  const processingCount = processingSessions.filter((session) =>
    ["pending", "transcribing", "processing"].includes(session.status),
  ).length;

  const errorMessage = error || voiceError;

  // Process individual voice command session
  const processVoiceSession = useCallback(
    async (sessionId: string, audioBlob: Blob) => {
      try {
        // Get fresh session data at processing time
        const currentSessionProducts = liveSession.sessionProducts;
        const isCurrentlyActive = liveSession.isSessionActive;

        console.log(`Processing voice session ${sessionId} with products:`, currentSessionProducts);

        // Update session status to transcribing
        setProcessingSessions((prev) =>
          prev.map((session) =>
            session.id === sessionId ? { ...session, status: "transcribing" as const } : session,
          ),
        );

        const transcribedText = await convertSpeechToText(audioBlob);

        // Update session status to processing
        setProcessingSessions((prev) =>
          prev.map((session) =>
            session.id === sessionId ? { ...session, status: "processing" as const } : session,
          ),
        );

        // Process the voice command
        const commandResult = await processVoiceCommand(transcribedText);

        // Filter items to only include those that exist in session products
        const filteredItems = await Promise.all(
          commandResult.items.map(async (item) => {
            // Get all session product items first for case-insensitive matching
            const sessionItemsPromises = currentSessionProducts.map((id) => getItemById(id));
            const sessionItems = (await Promise.all(sessionItemsPromises)).filter(Boolean);

            // Convert item name to lowercase for case-insensitive comparison
            const lowerCaseItemName = item.name.toLowerCase();

            // Try to find exact match first (case-insensitive) - by name
            let foundItem = sessionItems.find(
              (sessItem) => sessItem?.name.toLowerCase() === lowerCaseItemName,
            );

            // If not found by exact name, try partial match by name
            if (!foundItem) {
              foundItem = sessionItems.find(
                (sessItem) =>
                  sessItem?.name.toLowerCase().includes(lowerCaseItemName) ||
                  lowerCaseItemName.includes(sessItem?.name.toLowerCase() || ""),
              );
            }

            // If still not found, try matching by brand
            if (!foundItem) {
              foundItem = sessionItems.find(
                (sessItem) =>
                  sessItem?.brand?.toLowerCase() === lowerCaseItemName ||
                  sessItem?.brand?.toLowerCase().includes(lowerCaseItemName) ||
                  lowerCaseItemName.includes(sessItem?.brand?.toLowerCase() || ""),
              );
            }

            // If still not found, try matching by variant
            if (!foundItem) {
              foundItem = sessionItems.find(
                (sessItem) =>
                  sessItem?.variant?.toLowerCase() === lowerCaseItemName ||
                  sessItem?.variant?.toLowerCase().includes(lowerCaseItemName) ||
                  lowerCaseItemName.includes(sessItem?.variant?.toLowerCase() || ""),
              );
            }

            // If still not found, try matching by category
            if (!foundItem) {
              foundItem = sessionItems.find(
                (sessItem) =>
                  sessItem?.category?.toLowerCase() === lowerCaseItemName ||
                  sessItem?.category?.toLowerCase().includes(lowerCaseItemName) ||
                  lowerCaseItemName.includes(sessItem?.category?.toLowerCase() || ""),
              );
            }

            // Only include items that are in the current session products
            if (foundItem && foundItem.id && currentSessionProducts.includes(foundItem.id)) {
              console.log(`Session ${sessionId}: Found matching product: ${foundItem.name}`);
              return {
                ...item,
                id: foundItem.id,
                name: foundItem.name, // Use the actual item name from the database
                sellingPrice: foundItem.sellingPrice,
              };
            }

            console.log(`Session ${sessionId}: Product not found or not in session: ${item.name}`);
            return null;
          }),
        );

        // Remove null items
        const validItems = filteredItems.filter(Boolean) as ItemInput[];

        // If we have valid items, add to temporary transactions
        if (validItems.length > 0) {
          // Only add transactions if session is active
          if (!isCurrentlyActive) {
            console.warn(`Session ${sessionId}: Cannot add transactions - session is not active`);
            setProcessingSessions((prev) =>
              prev.map((session) =>
                session.id === sessionId
                  ? {
                      ...session,
                      status: "error" as const,
                      error: "Session is not active - transactions cannot be recorded",
                    }
                  : session,
              ),
            );
            return;
          }

          // Extract customer name from voice command result, fallback to "Anonymous Customer"
          const customerName = commandResult.customerName || "Anonymous Customer";

          // Add to temporary transactions store without showing confirmation dialog
          validItems.forEach((item) => {
            if (item) {
              addTempTransaction({
                productId: item.id || "",
                productName: item.name,
                quantity: item.quantity,
                price: item.sellingPrice || 0,
                operation: "subtract",
                customerName: customerName,
              });
            }
          });

          console.log(
            `Session ${sessionId}: Added ${validItems.length} items to temp transactions for customer: ${customerName}`,
          );
        } else {
          // Mark session with error if no valid items found
          setProcessingSessions((prev) =>
            prev.map((session) =>
              session.id === sessionId
                ? {
                    ...session,
                    status: "error" as const,
                    error: "No valid products found in selected session items",
                  }
                : session,
            ),
          );
          return;
        }

        // Mark session as completed
        setProcessingSessions((prev) =>
          prev.map((session) =>
            session.id === sessionId ? { ...session, status: "completed" as const } : session,
          ),
        );

        // Remove completed session after 3 seconds
        setTimeout(() => {
          setProcessingSessions((prev) => prev.filter((session) => session.id !== sessionId));
        }, 3000);
      } catch (error) {
        console.error(`Error processing voice session ${sessionId}:`, error);
        setProcessingSessions((prev) =>
          prev.map((session) =>
            session.id === sessionId
              ? {
                  ...session,
                  status: "error" as const,
                  error: error instanceof Error ? error.message : "Unknown error",
                }
              : session,
          ),
        );

        // Remove error session after 5 seconds
        setTimeout(() => {
          setProcessingSessions((prev) => prev.filter((session) => session.id !== sessionId));
        }, 5000);
      }
    },
    [
      convertSpeechToText,
      addTempTransaction,
      liveSession.isSessionActive,
      liveSession.sessionProducts,
    ],
  );

  const handleStopAndProcess = async () => {
    try {
      // Check if recording is actually in progress before trying to stop
      if (!isRecording) {
        console.log("No recording in progress, ignoring stop request");
        return;
      }

      const audioBlob = await stopRecording();

      // Create new processing session
      const sessionId = `session_${++sessionIdCounter.current}_${Date.now()}`;
      const newSession: ProcessingSession = {
        id: sessionId,
        audioBlob,
        status: "pending",
      };

      // Add to processing queue
      setProcessingSessions((prev) => [...prev, newSession]);

      // Start processing this session (non-blocking)
      processVoiceSession(sessionId, audioBlob);

      // Clear any previous errors since we're processing new audio
      setVoiceError(null);
    } catch (error) {
      console.error("Error handling voice recording:", error);

      // Only show error if it's not the "no recording in progress" error
      if (error instanceof Error && !error.message.includes("No recording in progress")) {
        setVoiceError(`Voice Error: ${error.message}`);
      } else {
        console.log(
          "Ignoring 'no recording in progress' error - this is expected in multi-recording mode",
        );
      }
    }
  };

  const handleCancel = () => {
    setVoiceError(null);

    // Only try to stop recording if there's actually a recording in progress
    if (isRecording) {
      try {
        stopRecording();
      } catch (error) {
        console.log("Error stopping recording during cancel:", error);
        // Don't show error to user for cancel operations
      }
    }
  };

  return (
    <div>
      {/* Always allow new recordings, even while processing */}
      <VoiceRecorder
        isRecording={isRecording}
        errorMessage={errorMessage}
        disabled={disabled}
        onRecord={startRecording}
        onStop={handleStopAndProcess}
        onCancel={handleCancel}
      />

      {/* Processing Status */}
      {processingCount > 0 && (
        <div className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800 dark:border-blue-800/30 dark:bg-blue-900/20 dark:text-blue-300">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"></div>
          <span>
            Processing {processingCount} voice command{processingCount > 1 ? "s" : ""}...
          </span>
        </div>
      )}

      {/* Error Sessions Display */}
      {processingSessions.some((session) => session.status === "error") && (
        <div className="mt-2 space-y-2">
          {processingSessions
            .filter((session) => session.status === "error")
            .map((session) => (
              <div
                key={session.id}
                className="flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-800/30 dark:bg-red-900/20 dark:text-red-300"
              >
                <AlertCircle className="h-4 w-4" />
                <span>Voice Error: {session.error}</span>
              </div>
            ))}
        </div>
      )}

      {/* Disabled Message */}
      {disabled && (
        <div className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-800 dark:border-yellow-800/30 dark:bg-yellow-900/20 dark:text-yellow-300">
          <AlertCircle className="h-4 w-4" />
          <span>Select products and start broadcasting to use voice commands</span>
        </div>
      )}
    </div>
  );
}

export default LiveVoiceRecorder;
