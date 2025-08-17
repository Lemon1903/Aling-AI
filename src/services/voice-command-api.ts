import { SAMPLE_ITEM_DATA } from "@/lib/constants";
import { textToStructuredData } from "@/services/custom-prompt-api";
import type {
  SpeechToTextResponse,
  VoiceCommandExpectedOutput,
  VoiceCommandOutput,
} from "@/types/voice-command";

const PROMPT = `
Create a digital data based on this content passed. Make sure that I can use this in my table. Group every data by item. Add separate property named operation (if purchased by me ADD / if bought by customer SUBTRACT) alongside item key that depends on the verb (if not english translate to english). Example:

{
  "operation": "subtract",
  "items": [
    {
      "name": "itlog",
      "quantity": 6,
      "price": 0,
      "brand": null,
      "category": "Other",
      "variant": "regular",
      "size": "large",
    },
    {
      "name": "tuyo",
      "quantity": 2,
      "price": 0,
      "brand": null,
      "category": "Other",
      "variant": "regular",
      "size": "large",
    },
    {
      "name": "Tang juice",
      "quantity": 1,
      "price": 0,
      "brand": "Tang",
      "category": "Powdered Drinks",
      "variant": "Orange",
      "size": "20g",
    }
  ]
}
`;

const EXPECTED_OUTPUT: VoiceCommandExpectedOutput = {
  operation: "add",
  items: [SAMPLE_ITEM_DATA],
};

export async function speechToText(audioBlob: Blob): Promise<SpeechToTextResponse> {
  const formData = new FormData();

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

  formData.append("file", audioFile);

  console.log("Sending audio file:", {
    name: audioFile.name,
    type: audioFile.type,
    size: audioFile.size,
    originalBlobType: audioBlob.type,
    cleanedMimeType: mimeType,
  });

  const response = await fetch(`${import.meta.env.VITE_AI_API_URL}/speech/speech-to-text`, {
    method: "POST",
    headers: {
      "x-api-key": import.meta.env.VITE_AI_API_KEY,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Speech to text error:", response.status, response.statusText, errorText);
    throw new Error(
      `Speech to text failed: ${response.status} ${response.statusText} - ${errorText}`,
    );
  }

  return response.json();
}

export async function processVoiceCommand(audioBlob: Blob): Promise<VoiceCommandOutput> {
  try {
    // Step 1: Convert speech to text
    const speechResult = await speechToText(audioBlob);

    // Step 2: Convert text to structured data
    const structuredData = await textToStructuredData(PROMPT, speechResult.text, EXPECTED_OUTPUT);

    // Step 3: Add the transcribed text to the response
    return {
      ...structuredData,
      items: structuredData.items.map((item) => ({
        ...item,
        name: item.name.trim().toLowerCase(),
      })),
      transcribedText: speechResult.text,
    };
  } catch (error) {
    console.error("Error processing voice command:", error);
    throw error;
  }
}
