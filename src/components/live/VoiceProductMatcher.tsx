import { useState } from "react";
import { useLiveSession } from "@/hooks/useLiveSession";
import { useItems } from "@/contexts/items-context";
import { useTempTransactions } from "@/stores/useTempTransactions";
import { processVoiceWithEnhancedMatching } from "@/lib/voice-processor";
import { Button } from "@/components/ui/button";
import { MicIcon, AlertTriangleIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import useSpeechToText from "@/hooks/useSpeechToText";
import { useVoiceRecording } from "@/hooks/useVoiceRecording";

export function VoiceProductMatcher({ disabled = false }: { disabled?: boolean }) {
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const { sessionProducts } = useLiveSession();
  const { items } = useItems();
  const { addTransaction } = useTempTransactions.getState();
  const { convertSpeechToText } = useSpeechToText();
  const { startRecording, stopRecording, isRecording } = useVoiceRecording();

  const handleVoiceInput = async () => {
    if (disabled) return;

    try {
      if (isRecording) {
        setIsProcessing(true);
        setError(null);

        // Stop recording and get audio
        const audioBlob = await stopRecording();
        if (!audioBlob) {
          setError("No audio recorded");
          setIsProcessing(false);
          return;
        }

        // Convert to text
        const transcribedText = await convertSpeechToText(audioBlob);
        if (!transcribedText.trim()) {
          setError("No speech detected");
          setIsProcessing(false);
          return;
        }

        // Process with enhanced matching
        const result = await processVoiceWithEnhancedMatching(
          transcribedText,
          sessionProducts,
          items || [],
        );

        if (result.success && result.items && result.items.length > 0) {
          // Add matched items to temp transactions
          result.items.forEach((item) => {
            if (item && item.id) {
              addTransaction({
                productId: item.id,
                productName: item.name,
                quantity: item.quantity,
                price: item.sellingPrice || 0,
                operation: "subtract",
                customerName: "Anonymous Customer",
              });
            }
          });
        } else {
          setError("No valid products found in selected session items");
        }

        setIsProcessing(false);
      } else {
        // Start recording
        await startRecording();
      }
    } catch (err) {
      console.error("Error processing voice:", err);
      setError(err instanceof Error ? err.message : "Unknown error");
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <Button
        onClick={handleVoiceInput}
        className={cn(
          "h-20 w-20 rounded-full",
          isRecording ? "bg-red-500 hover:bg-red-600" : "bg-blue-500 hover:bg-blue-600",
        )}
        disabled={disabled || isProcessing}
      >
        <MicIcon className={cn("h-8 w-8", isRecording && "animate-pulse")} />
      </Button>

      <div className="text-sm">
        {isRecording ? "Recording..." : isProcessing ? "Processing..." : "Tap to record"}
      </div>

      {error && (
        <div className="mt-2 flex items-center gap-2 rounded-md bg-red-100 p-2 text-sm text-red-800 dark:bg-red-900/30 dark:text-red-300">
          <AlertTriangleIcon className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
