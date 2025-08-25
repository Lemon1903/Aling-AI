export type SpeechVoices =
  | "nova"
  | "shimmer"
  | "echo"
  | "onyx"
  | "fable"
  | "alloy"
  | "ash"
  | "sage"
  | "coral";

/**
 * Converts text to speech and returns the audio URL
 * @param text The text to convert to speech
 * @param voice The voice to use for speech synthesis
 * @returns Promise that resolves to the audio URL
 */
export async function textToSpeech(text: string, voice: SpeechVoices = "ash"): Promise<string> {
  const response = await fetch(`${import.meta.env.VITE_AI_API_URL}/speech/text-to-speech`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": import.meta.env.VITE_AI_API_KEY,
    },
    body: JSON.stringify({ voice, text }),
  });

  if (!response.ok) {
    throw new Error("Failed to convert text to speech");
  }

  const audioBlob = await response.blob();
  return URL.createObjectURL(audioBlob);
}
