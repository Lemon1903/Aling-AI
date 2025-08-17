import type { VoiceCommandOutput } from "@/types/voice-command";

export interface Item {
  id?: string;
  name: string;
  quantity: number;
  price: number;
  brand?: string;
  category?: string;
  variant?: string;
  size?: string;
  createdAt: Date;
  lastUpdated: Date;
}

export interface TransactionItem extends ItemInput {
  id: string;
  totalPrice: number;
}

export interface Transaction extends Omit<VoiceCommandOutput, "items"> {
  id?: string;
  items: TransactionItem[];
  subTotal: number;
  createdAt: Date;
}

export type ItemInput = Omit<Item, "id" | "createdAt" | "lastUpdated">;

export type TransactionInput = Omit<Transaction, "id" | "createdAt">;
