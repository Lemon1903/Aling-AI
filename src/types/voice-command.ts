import type { ItemInput } from "@/types/global";

export interface VoiceCommandExpectedOutput {
  operation: VoiceCommandOperation;
  items: ItemInput[];
}

export interface VoiceCommandOutput extends VoiceCommandExpectedOutput {
  transcribedText?: string;
}

export type VoiceCommandOperation = "add" | "subtract";
