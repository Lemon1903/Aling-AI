import { create } from "zustand";
import type { VoiceCommandOutput } from "@/types/voice-command";

interface TempTransaction {
  customerName: string;
  items: Array<{
    id?: string;
    name: string;
    quantity: number;
    sellingPrice?: number;
    buyingPrice?: number;
    totalPrice?: number;
  }>;
}

interface TempTransactionState {
  tempTransactions: TempTransaction[];
  addTempTransaction: (transaction: VoiceCommandOutput) => void;
  removeTempTransaction: (index: number) => void;
  confirmTransaction: (index: number) => Promise<string | null>;
  setConfirmingIndex: (index: number | null) => void;
  confirmingIndex: number | null;
}

export const useTempTransactions = create<TempTransactionState>((set, get) => ({
  tempTransactions: [],
  confirmingIndex: null,

  addTempTransaction: (transaction: VoiceCommandOutput) => {
    const newTemp: TempTransaction = {
      customerName: "Anonymous Customer",
      items: transaction.items.map((item) => ({
        id: item.id,
        name: item.name,
        quantity: item.quantity,
        sellingPrice: item.sellingPrice,
        buyingPrice: item.buyingPrice,
        totalPrice: item.totalPrice,
      })),
    };

    set((state) => ({
      tempTransactions: [...state.tempTransactions, newTemp],
    }));
  },

  removeTempTransaction: (index: number) => {
    set((state) => ({
      tempTransactions: state.tempTransactions.filter((_, i) => i !== index),
    }));
  },

  setConfirmingIndex: (index: number | null) => {
    set({ confirmingIndex: index });
  },

  confirmTransaction: async (index: number) => {
    const { tempTransactions } = get();
    const transaction = tempTransactions[index];

    if (!transaction) return null;

    try {
      set({ confirmingIndex: index });

      // Here we'd typically add the code to persist the transaction
      // For now we'll just wait a bit to simulate processing
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Remove the transaction
      set((state) => ({
        tempTransactions: state.tempTransactions.filter((_, i) => i !== index),
        confirmingIndex: null,
      }));

      return transaction.customerName;
    } catch (error) {
      set({ confirmingIndex: null });
      console.error("Error confirming transaction:", error);
      return null;
    }
  },
}));
