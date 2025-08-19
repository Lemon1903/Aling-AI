import type { FirebaseError } from "firebase/app";
import { orderBy } from "firebase/firestore";
import React, { createContext, type ReactNode } from "react";

import { transactionConverter } from "@/converters/transaction-converter";
import useRealtimeData from "@/hooks/useRealtimeData";
import type { Transaction } from "@/types/global";

interface State {
  transactions?: Transaction[];
  isLoading: boolean;
  error: FirebaseError | null;
}

const TransactionContext = createContext<State | null>(null);

function TransactionProvider({ children }: { children: ReactNode }) {
  const { data, isLoading, error } = useRealtimeData<Transaction>({
    collectionName: "transactions",
    converter: transactionConverter,
    queryConstraints: [orderBy("createdAt", "desc")],
  });

  return (
    <TransactionContext.Provider
      value={{
        transactions: data,
        isLoading,
        error,
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
}

export function useTransactions() {
  const context = React.useContext(TransactionContext);
  if (!context) {
    throw new Error("useTransactions must be used within a TransactionProvider");
  }
  return context;
}

export default TransactionProvider;
