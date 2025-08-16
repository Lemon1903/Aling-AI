export interface SpeechToTextResponse {
  text: string;
}

export interface Item {
  name: string;
  quantity: number;
  price: number;
}

export interface VoiceCommandExpectedOutput {
  operation: VoiceCommandOperation;
  items: Item[];
}

export interface VoiceCommandOutput extends VoiceCommandExpectedOutput {
  transcribedText: string;
}

export interface Transaction extends VoiceCommandOutput {
  id: string;
  createdAt: Date;
}

export type VoiceCommandOperation = "add" | "subtract";
