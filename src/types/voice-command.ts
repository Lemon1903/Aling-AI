export interface SpeechToTextResponse {
  text: string;
}

export interface Item {
  name: string;
  quantity: number;
  price: number;
}

export interface VoiceCommandResult {
  operation: "string";
  items: Item[];
}

export interface AIPromptRequest {
  prompt: string;
  content: string;
  expected_output: VoiceCommandResult;
}

export interface AIPromptResponse {
  operation: VoiceCommandOperation;
  items: Item[];
  transcribedText?: string; // Add optional field for the original transcribed text
}

export interface Transaction extends AIPromptResponse {
  id: string;
  createdAt: Date;
}

export type VoiceCommandOperation = "add" | "subtract";
