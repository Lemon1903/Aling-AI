import { SAMPLE_ITEM_DATA } from "@/lib/constants";
import { VOICE_COMMAND_PROMPT } from "@/lib/prompts";
import { textToStructuredData } from "@/services/custom-prompt-api";
import type { VoiceCommandExpectedOutput, VoiceCommandOutput } from "@/types/voice-command";

const EXPECTED_OUTPUT: VoiceCommandExpectedOutput = {
  operation: "add",
  items: [SAMPLE_ITEM_DATA],
  customerName: "John Doe",
};

export async function processVoiceCommand(speechResult: string): Promise<VoiceCommandOutput> {
  try {
    // Step 1: Convert text to structured data
    const structuredData = await textToStructuredData(
      VOICE_COMMAND_PROMPT,
      speechResult,
      EXPECTED_OUTPUT,
    );

    // Step 2: Add the transcribed text to the response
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
