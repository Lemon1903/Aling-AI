import type { VoiceCommandOperation, VoiceCommandOutput } from "@/types/voice-command";

export interface Item {
  id?: string;
  name: string;
  quantity: number;
  buyingPrice: number;
  sellingPrice: number;
  brand?: string;
  category?: string;
  variant?: string;
  size?: string;
  createdAt: Date;
  lastUpdated: Date;
}

export type ItemInput = Omit<Item, "createdAt" | "lastUpdated">;

export interface TransactionItem extends ItemInput {
  id: string;
  totalPrice: number;
}

export interface Transaction extends Omit<VoiceCommandOutput, "items"> {
  id?: string;
  items: TransactionItem[];
  subTotal: number;
  mode: TransactionMode;
  createdAt: Date;
}

export type TransactionMode = "live" | "normal";

export type TransactionInput = Omit<Transaction, "id" | "createdAt">;

export interface TransactionDisplay extends TransactionItem {
  mode: TransactionMode;
  createdAt: Date;
  operation: VoiceCommandOperation;
}

export interface ChatSession {
  id: string;
  isActive: boolean;
  type: ChatSessionType;
  messages: ChatSessionMessage[];
  startedAt: Date;
  endedAt: Date | null;
}

export interface ChatSessionMessage {
  role: ChatSessionMessageRole;
  content: string;
  timestamp: Date;
}

export type ChatSessionMessageRole = "user" | "assistant";

export type ChatSessionType = "operation" | "query";

export type LiveSessionViewer = {
  count: number;
  timestamp: Date;
};

export interface LiveSession {
  id?: string;
  transactions: string[];
  time_start: Date | null;
  time_end: Date | null;
  created_at: Date;
  viewers: LiveSessionViewer[];
  products: string[];
  profit: number;
  revenue?: number;
}

export type LiveSessionInput = Omit<LiveSession, "id">;
