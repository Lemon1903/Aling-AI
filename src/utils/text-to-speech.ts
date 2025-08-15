/**
 * Language codes for supported languages
 * 'fil-PH' - Filipino
 * 'en-US' - English (US)
 * 'ja-JP' - Japanese
 * etc.
 */
export type LanguageCode = string;

interface SpeakOptions {
  language?: LanguageCode;
  rate?: number; // Speech rate (0.1 to 10)
  pitch?: number; // Speech pitch (0 to 2)
  volume?: number; // Speech volume (0 to 1)
}

/**
 * Speaks the given text using the browser's text-to-speech API
 * @param text The text to speak
 * @param options Speaking options (language, rate, pitch, volume)
 * @returns Promise that resolves when speech starts, rejects if error
 */
export async function speakText(text: string, options: SpeakOptions = {}): Promise<void> {
  const { language = "fil-PH", rate = 1, pitch = 1, volume = 1 } = options;

  return new Promise((resolve, reject) => {
    // Check if speech synthesis is available
    if (!window.speechSynthesis) {
      reject(new Error("Speech synthesis is not supported in this browser"));
      return;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    // Create utterance
    const utterance = new SpeechSynthesisUtterance(text);

    // Set options
    utterance.lang = language;
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;

    // Handle events
    utterance.onstart = () => resolve();
    utterance.onerror = (event) => reject(new Error(`Speech synthesis error: ${event.error}`));

    // Get available voices
    const voices = window.speechSynthesis.getVoices();

    // Try to find a voice for the specified language
    const voice = voices.find((v) => v.lang.toLowerCase().startsWith(language.toLowerCase()));
    if (voice) {
      utterance.voice = voice;
    }

    // Start speaking
    window.speechSynthesis.speak(utterance);
  });
}

/**
 * Get list of available voices/languages
 * @returns Array of available voices with their languages
 */
export function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (!window.speechSynthesis) {
    return [];
  }
  return window.speechSynthesis.getVoices();
}

/**
 * Check if speech is currently in progress
 * @returns boolean indicating if speech is ongoing
 */
export function isSpeaking(): boolean {
  return window.speechSynthesis?.speaking ?? false;
}

/**
 * Stop any ongoing speech
 */
export function stopSpeaking(): void {
  window.speechSynthesis?.cancel();
}

// Example usage:
/*
try {
  // Basic usage with Filipino
  await speakText("Magandang umaga!");

  // With options
  await speakText("Hello world!", {
    language: "en-US",
    rate: 1.2,
    pitch: 1.1,
    volume: 0.8
  });

  // Get available voices
  const voices = getAvailableVoices();
  console.log("Available voices:", voices);

  // Check if speaking
  if (isSpeaking()) {
    stopSpeaking();
  }
} catch (error) {
  console.error("Speech error:", error);
}
*/
