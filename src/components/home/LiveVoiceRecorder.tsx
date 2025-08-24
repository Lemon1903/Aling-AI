import { AlertCircle } from "lucide-react";
import { useState } from "react";

import VoiceRecorder from "@/components/home/VoiceRecorder";
import { useLiveSession } from "@/hooks/useLiveSession";
import useSpeechToText from "@/hooks/useSpeechToText";
import { useVoiceRecording } from "@/hooks/useVoiceRecording";
import { getItemById, getItemByName } from "@/services/inventory-service";
import { processVoiceCommand } from "@/services/voice-command-api";
import type { ItemInput } from "@/types/global";

function LiveVoiceRecorder({ disabled = false }: { disabled?: boolean }) {
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [isProcessingCommand, setIsProcessingCommand] = useState(false);

  const { isRecording, startRecording, stopRecording, error } = useVoiceRecording();
  const { convertSpeechToText, isLoading } = useSpeechToText();
  const { sessionProducts } = useLiveSession();

  const isProcessing = isProcessingCommand || isLoading;
  const errorMessage = error || voiceError;

  const handleStopAndProcess = async () => {
    try {
      const audioBlob = await stopRecording();
      setIsProcessingCommand(true);
      
      const transcribedText = await convertSpeechToText(audioBlob);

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
    } finally {
      setIsProcessingCommand(false);
    }
  };

  const handleCancel = () => {
    setVoiceError(null);
    setIsProcessingCommand(false);
    stopRecording();
  };

  return (
    <div>
      <VoiceRecorder
        isRecording={isRecording}
        isProcessing={isProcessing}
        errorMessage={errorMessage}
        disabled={disabled}
        onRecord={startRecording}
        onStop={handleStopAndProcess}
        onCancel={handleCancel}
      />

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
