import { speechToText as speechToTextAPI } from "@/services/speech-to-text-api";
import { useCallback, useState } from "react";

function useSpeechToText() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcribedText, setTranscribedText] = useState<string | null>(null);

  /**
   * Convert audio blob to properly formatted file for API
   */
  const convertAudioBlobToFile = useCallback((audioBlob: Blob): File => {
    // Use the original blob type and determine file extension
    let fileName = "recording.webm";
    let mimeType = audioBlob.type || "audio/webm";

    // Clean up MIME type - remove codecs info that the API doesn't accept
    if (mimeType.includes("webm")) {
      fileName = "recording.webm";
      mimeType = "audio/webm"; // Clean MIME type without codecs
    } else if (mimeType.includes("mp3") || mimeType.includes("mpeg")) {
      fileName = "recording.mp3";
      mimeType = "audio/mpeg";
    } else if (mimeType.includes("m4a") || mimeType.includes("mp4")) {
      fileName = "recording.m4a";
      mimeType = "audio/mp4";
    } else if (mimeType.includes("wav")) {
      fileName = "recording.wav";
      mimeType = "audio/wav";
    }

    const audioFile = new File([audioBlob], fileName, {
      type: mimeType,
    });

    console.log("Converting audio blob to file:", {
      name: audioFile.name,
      type: audioFile.type,
      size: audioFile.size,
      originalBlobType: audioBlob.type,
      cleanedMimeType: mimeType,
    });

    return audioFile;
  }, []);

  /**
   * Convert speech to text with loading and error handling
   */
  const convertSpeechToText = useCallback(
    async (audioBlob: Blob): Promise<string> => {
      try {
        setIsLoading(true);
        setError(null);

        // Convert blob to file
        const audioFile = convertAudioBlobToFile(audioBlob);

        // Call the simplified API function
        const text = await speechToTextAPI(audioFile);
        if (!text.trim()) {
          throw new Error("No speech detected");
        }

        setTranscribedText(text);
        return text;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to convert speech to text";
        setError("Speech Processing Error: " + errorMessage);
        console.error("Speech to text conversion failed:", err);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [convertAudioBlobToFile],
  );

  return {
    transcribedText,
    isLoading,
    error,
    convertSpeechToText,
  };
}

export default useSpeechToText;
