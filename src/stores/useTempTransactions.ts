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
}

interface TempTransactionsStore {
  transactions: TempTransaction[];
  addTransaction: (transaction: Omit<TempTransaction, "id" | "timestamp">) => void;
  removeTransaction: (id: string) => void;
  clearTransactions: () => void;
}

export const useTempTransactions = create<TempTransactionsStore>((set) => ({
  transactions: [],
  addTransaction: (transaction) =>
    set((state) => ({
      transactions: [
        ...state.transactions,
        {
          ...transaction,
          id: Math.random().toString(36).substring(2, 9),
          timestamp: Date.now(),
          customerName: transaction.customerName || "Anonymous Customer",
        },
      ],
    })),
  removeTransaction: (id) =>
    set((state) => ({
      transactions: state.transactions.filter((tx) => tx.id !== id),
    })),
  clearTransactions: () => set({ transactions: [] }),
}));
