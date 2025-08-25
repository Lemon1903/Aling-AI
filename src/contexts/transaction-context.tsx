import type { FirebaseError } from "firebase/app";
import { orderBy } from "firebase/firestore";
import React, { createContext, useEffect, useState, type ReactNode } from "react";

import { transactionConverter } from "@/converters/transaction-converter";
import useRealtimeData from "@/hooks/useRealtimeData";
import { analyzeSalesData } from "@/services/sales-analysis-api";
import type { Transaction } from "@/types/global";
import type { SalesAnalysisResponse } from "@/types/store-analytics";

interface State {
  transactions?: Transaction[];
  isLoading: boolean;
  error: FirebaseError | null;
  aiAnalysis: SalesAnalysisResponse | null;
  isAnalysisLoading: boolean;
  analysisError: string | null;
}

interface Actions {
  reloadAnalysis: () => void;
}

const TransactionContext = createContext<(State & Actions) | null>(null);

function TransactionProvider({ children }: { children: ReactNode }) {
  const [aiAnalysis, setAiAnalysis] = useState<SalesAnalysisResponse | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [isAnalysisLoading, setIsAnalysisLoading] = useState(true);

  const { data, isLoading, error } = useRealtimeData<Transaction>({
    collectionName: "transactions",
    converter: transactionConverter,
    queryConstraints: [orderBy("createdAt", "desc")],
  });

  const loadAnalysis = async (transactions: Transaction[]) => {
    try {
      console.log("Loading AI analysis for transactions:", transactions);
      setAnalysisError(null);
      setIsAnalysisLoading(true);
      const analysis = await analyzeSalesData(transactions);
      setAiAnalysis(analysis);
    } catch (error) {
      console.error("Failed to load AI analysis:", error);
      setAnalysisError(error instanceof Error ? error.message : "Failed to analyze sales data");
    } finally {
      setIsAnalysisLoading(false);
    }
  };

  useEffect(() => {
    if (data) {
      loadAnalysis(data);
    }
  }, [data]);

  function reloadAnalysis() {
    if (data) {
      loadAnalysis(data);
    }
  }

  return (
    <TransactionContext.Provider
      value={{
        transactions: data,
        aiAnalysis,
        isLoading,
        isAnalysisLoading,
        error,
        analysisError,
        reloadAnalysis,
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
