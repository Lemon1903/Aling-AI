import type { SpeechVoices } from "@/services/text-to-speech-api";
import type { ItemInput } from "@/types/global";

export const MIN_QUANTITY = 6;

export const SAMPLE_ITEM_DATA: ItemInput = {
  name: "Example Product",
  quantity: 1,
  buyingPrice: 80,
  sellingPrice: 100,
  brand: "Example Brand",
  category: "Snacks",
  variant: "Cheese",
  size: "200g",
};

export const CONFIRMATION_KEYWORD = "confirmation needed";

export const SPEECH_VOICE: SpeechVoices = "coral";

export const JSON_REGEX = /\{[\s\S]*\}/;
