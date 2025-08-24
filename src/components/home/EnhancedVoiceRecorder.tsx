import { useState } from "react";
import VoiceRecorder from "@/components/home/VoiceRecorder";
import { useVoiceProductMatching } from "@/hooks/useVoiceProductMatching";
import VoiceError from "@/components/home/VoiceError";
import useSpeechToText from "@/hooks/useSpeechToText";
import { useVoiceRecording } from "@/hooks/useVoiceRecording";
import { useLiveMode } from "@/contexts/live-mode-context";

// This wrapper component adds enhanced product matching to the VoiceRecorder
export function EnhancedVoiceRecorder({ disabled = false }: { disabled?: boolean }) {
  const [error, setError] = useState<string | null>(null);
  const { isLive } = useLiveMode();
  const { processVoiceWithMatching, error: matchingError } = useVoiceProductMatching();
  const { convertSpeechToText } = useSpeechToText();
  const { startRecording, stopRecording, isRecording } = useVoiceRecording();

  // Override the standard VoiceRecorder's behavior for live sessions
  const handleVoiceInput = async () => {
    if (disabled) return;

    setError(null);

    if (isRecording) {
      // Stop recording and process with enhanced matching
      const audioBlob = await stopRecording();

      if (!audioBlob) {
        setError("No audio recorded");
        return;
      }

      // Only use enhanced matching in live mode
      if (isLive) {
        try {
          // Convert speech to text
          const transcribedText = await convertSpeechToText(audioBlob);

          if (!transcribedText.trim()) {
            setError("No speech detected");
            return;
          }

          // Process with enhanced matching
          const result = await processVoiceWithMatching(transcribedText);

          if (!result.success) {
            setError(result.error || "Failed to process voice command");
          }
        } catch (err) {
          console.error("Error in enhanced voice processing:", err);
          setError(err instanceof Error ? err.message : "Unknown error");
        }
      }
    } else {
      // Start recording
      await startRecording();
    }
  };

  // Use the original VoiceRecorder but intercept its voice input functionality in live mode
  return (
    <div>
      <VoiceRecorder disabled={disabled} />

      {/* Show any errors from our enhanced matching */}
      {/* {(error || matchingError) && <VoiceError errorMessage={error || matchingError || ""} />} */}
    </div>
  );
}
