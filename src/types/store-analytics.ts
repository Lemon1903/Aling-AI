export interface SalesAnalysisResponse {
  lowPerforming: LowPerformingProduct[];
}

export interface LowPerformingProduct {
  product: string;
  totalSales: number;
  insight: string;
  suggestedStrategy: string;
  howToMarket: string[];
  possibleBundle: string;
}

export interface SalesData {
  products: SalesProduct[];
  stock: StockData[];
  summary: {
    totalRevenue: number;
    totalItems: number;
    salesTransactions: number;
    totalRestocked: number;
    totalRestockCost: number;
    restockTransactions: number;
  };
}

interface SalesProduct {
  name: string;
  sales: number;
  revenue: number;
}

interface StockData {
  name: string;
  restocked: number;
  cost: number;
}
