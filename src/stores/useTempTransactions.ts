import { create } from "zustand";

export interface TempTransaction {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  operation: "subtract" | "reserve";
  timestamp: number;
  customerName?: string;
  // Additional product details
  brand?: string;
  category?: string;
  variant?: string;
}

interface TempTransactionsStore {
  tempTransactions: TempTransaction[];
  addTempTransaction: (transaction: Omit<TempTransaction, "id" | "timestamp">) => void;
  removeTempTransaction: (id: string) => void;
  clearTempTransactions: () => void;
}

export const useTempTransactions = create<TempTransactionsStore>((set) => ({
  tempTransactions: [],
  addTempTransaction: (transaction) =>
    set((state) => ({
      tempTransactions: [
        ...state.tempTransactions,
        {
          ...transaction,
          id: Math.random().toString(36).substring(2, 9),
          timestamp: Date.now(),
          customerName: transaction.customerName || "Anonymous Customer",
        },
      ],
    })),
  removeTempTransaction: (id) =>
    set((state) => ({
      tempTransactions: state.tempTransactions.filter((tx) => tx.id !== id),
    })),
  clearTempTransactions: () => set({ tempTransactions: [] }),
}));
