import type {
  AIPromptRequest,
  AIPromptResponse,
  SpeechToTextResponse,
  VoiceCommandResult,
} from "@/types/voice-command";

const API_BASE_URL = "https://ai-tools.rev21labs.com/api/v1";
const API_KEY = "NWRmMGU0NWItZjYyMy00YjYyLTkxMTYtZDBiOTBhMjNhZDQ0"; // Replace with your actual API key

const DEFAULT_PROMPT = `Create a digital data based on this content passed. Make sure that I can use this in my table. Group every data by item. Add separate property named operation (if purchased by me ADD / if bought by customer SUBTRACT) alongside item key that depends on the verb (if not english translate to english). Example:

{
  "operation": "subtract",
  "items": [
    {
      "name": "itlog",
      "quantity": 6,
      "price": 0
    },
    {
      "name": "tuyo",
      "quantity": 2,
      "price": 0
    },
    {
      "name": "Tang juice",
      "quantity": 1,
      "price": 0
    }
  ]
}`;

const EXPECTED_OUTPUT: VoiceCommandResult = {
  operation: "string",
  items: [
    {
      name: "string",
      quantity: 0,
      price: 0,
    },
  ],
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

  const response = await fetch(`${API_BASE_URL}/speech/speech-to-text`, {
    method: "POST",
    headers: {
      "x-api-key": API_KEY,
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

export async function textToStructuredData(text: string): Promise<AIPromptResponse> {
  const request: AIPromptRequest = {
    prompt: DEFAULT_PROMPT,
    content: text,
    expected_output: EXPECTED_OUTPUT,
  };

  const response = await fetch(`${API_BASE_URL}/ai/prompt`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": API_KEY,
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(`AI prompt failed: ${response.statusText}`);
  }

  return response.json();
}

export async function processVoiceCommand(audioBlob: Blob): Promise<AIPromptResponse> {
  try {
    // Step 1: Convert speech to text
    const speechResult = await speechToText(audioBlob);

    // Step 2: Convert text to structured data
    const structuredData = await textToStructuredData(speechResult.text);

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
