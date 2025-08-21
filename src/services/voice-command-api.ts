import { SAMPLE_ITEM_DATA } from "@/lib/constants";
import { VOICE_COMMAND_PROMPT } from "@/lib/prompts";
import { textToStructuredData } from "@/services/custom-prompt-api";
import { speechToText } from "@/services/speech-to-text-api";
import type { VoiceCommandExpectedOutput, VoiceCommandOutput } from "@/types/voice-command";

const EXPECTED_OUTPUT: VoiceCommandExpectedOutput = {
  operation: "add",
  items: [SAMPLE_ITEM_DATA],
};

export async function processVoiceCommand(audioBlob: Blob): Promise<VoiceCommandOutput> {
  try {
    // Step 1: Convert speech to text
    const speechResult = await speechToText(audioBlob);

    // Step 2: Convert text to structured data
    const structuredData = await textToStructuredData(
      VOICE_COMMAND_PROMPT,
      speechResult,
      EXPECTED_OUTPUT,
    );

    // Step 3: Add the transcribed text to the response
    return {
      ...structuredData,
      items: structuredData.items.map((item) => ({
        ...item,
        name: item.name.trim().toLowerCase(),
      })),
      transcribedText: speechResult,
    };
  } catch (error) {
    console.error("Error processing voice command:", error);
    throw error;
  }
}
