import { useCallback, useEffect, useRef, useState } from "react";

import { textToSpeech, type SpeechVoices } from "@/services/text-to-speech-api";

export interface SpeechCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (error: string) => void;
}

/**
 * Custom hook for text-to-speech functionality
 * Manages audio playback state and provides methods to control speech
 */
export function useTextToSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);

  /**
   * Stops any currently playing speech
   */
  const stopSpeaking = useCallback(() => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current.currentTime = 0;

      // Clean up blob URL if it exists
      if (currentAudioRef.current.src.startsWith("blob:")) {
        URL.revokeObjectURL(currentAudioRef.current.src);
      }

      currentAudioRef.current = null;
      setIsSpeaking(false);
    }
  }, []);

  /**
   * Converts text to speech and plays it automatically
   * @param text The text to convert and play
   * @param voice The voice to use for speech synthesis
   * @param callbacks Optional callbacks for speech events
   */
  const startSpeaking = useCallback(
    async (text: string, voice: SpeechVoices = "ash", callbacks?: SpeechCallbacks) => {
      // Stop any currently playing audio
      stopSpeaking();

      // Clear previous errors
      setError(null);

      // Step 1: Convert text to speech
      let audioUrl: string;
      try {
        console.log("Converting text to speech...");
        setIsConverting(true);

        // Get audio URL from API
        audioUrl = await textToSpeech(text, voice);
        console.log("Text-to-speech conversion successful");
      } catch (error) {
        console.error("Text-to-speech conversion error:", error);
        setIsConverting(false);
        const errorMessage =
          "Text-to-Speech Error: " +
          (error instanceof Error ? error.message : "Failed to convert text to speech");
        setError(errorMessage);
        callbacks?.onError?.(errorMessage);
        return; // Exit early if conversion fails
      } finally {
        setIsConverting(false);
      }

      // Step 2: Play the audio
      try {
        console.log("Starting audio playback...");

        // Create and configure audio element
        const audio = new Audio(audioUrl);
        currentAudioRef.current = audio;

        // Set up event listeners
        audio.onloadstart = () => {
          setIsSpeaking(true);
          callbacks?.onStart?.();
        };

        audio.onended = () => {
          console.log("Speech finished");
          callbacks?.onEnd?.();
          cleanup(audioUrl);
        };

        audio.onerror = () => {
          console.error("Audio playback error");
          const errorMessage = " Text-to-Speech Error: Failed to play audio";
          setError(errorMessage);
          callbacks?.onError?.(errorMessage);
          cleanup(audioUrl);
        };

        // Start playing
        await audio.play();
      } catch (error) {
        console.error("Audio playback error:", error);
        const errorMessage =
          "Text-to-Speech Error: " +
          (error instanceof Error ? error.message : "Failed to play audio");
        callbacks?.onError?.(errorMessage);
        setError(errorMessage);
        cleanup(audioUrl);
      }
    },
    [stopSpeaking],
  );

  const cleanup = (audioUrl: string | null) => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    currentAudioRef.current = null;
    setIsSpeaking(false);
  };

  // Cleanup when component unmounts
  useEffect(() => {
    return () => stopSpeaking();
  }, [stopSpeaking]);

  return {
    currentAudio: currentAudioRef.current,
    isSpeaking,
    isConverting,
    error,
    startSpeaking,
    stopSpeaking,
  };
}
