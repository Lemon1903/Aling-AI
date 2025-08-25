import { ANALYSIS_PROMPT } from "@/lib/prompts";
import { extractJsonObject, getTotalPrice } from "@/lib/utils";
import { getSessionId, sendChatMessage } from "@/services/chat-service-api";
import type { Transaction } from "@/types/global";
import type { SalesAnalysisResponse } from "@/types/store-analytics";

// Calculate comprehensive sales data from transactions
export const calculateSalesData = (transactions: Transaction[]) => {
  const salesMap: { [key: string]: { sales: number; revenue: number } } = {};
  const stockMap: { [key: string]: { restocked: number; cost: number } } = {};

  let totalRevenue = 0;
  let totalItems = 0;
  let salesTransactions = 0;
  let totalRestocked = 0;
  let totalRestockCost = 0;
  let restockTransactions = 0;

  transactions.forEach((transaction) => {
    if (transaction.operation === "subtract") {
      // Sales transactions
      salesTransactions++;
      transaction.items.forEach((item) => {
        if (!salesMap[item.name]) {
          salesMap[item.name] = { sales: 0, revenue: 0 };
        }
        salesMap[item.name].sales += item.quantity;
        salesMap[item.name].revenue += getTotalPrice(item.quantity, item.sellingPrice);
        totalItems += item.quantity;
        totalRevenue += getTotalPrice(item.quantity, item.sellingPrice);
      });
    } else {
      // Restock transactions
      restockTransactions++;
      transaction.items.forEach((item) => {
        if (!stockMap[item.name]) {
          stockMap[item.name] = { restocked: 0, cost: 0 };
        }
        stockMap[item.name].restocked += item.quantity;
        stockMap[item.name].cost += getTotalPrice(item.quantity, item.sellingPrice);
        totalRestocked += item.quantity;
        totalRestockCost += getTotalPrice(item.quantity, item.sellingPrice);
      });
    }
  });

  const productData = Object.entries(salesMap)
    .map(([name, data]) => ({
      name,
      sales: data.sales,
      revenue: Math.round(data.revenue * 100) / 100,
    }))
    .sort((a, b) => b.sales - a.sales);

  const stockData = Object.entries(stockMap)
    .map(([name, data]) => ({
      name,
      restocked: data.restocked,
      cost: Math.round(data.cost * 100) / 100,
    }))
    .sort((a, b) => b.restocked - a.restocked);

  return {
    products: productData,
    stock: stockData,
    summary: {
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalItems,
      salesTransactions,
      totalRestocked,
      totalRestockCost: Math.round(totalRestockCost * 100) / 100,
      restockTransactions,
    },
  };
};

export async function analyzeSalesData(
  transactions: Transaction[],
): Promise<SalesAnalysisResponse> {
  try {
    const transactionData = JSON.stringify(transactions, null, 2);
    const fullPrompt = `${ANALYSIS_PROMPT}\nAnalyze this data:\n${transactionData}`;

    const sessionId = await getSessionId();
    const aiResponse = await sendChatMessage(sessionId, fullPrompt);

    try {
      // Try to parse the content as JSON
      const parsedContent = JSON.parse(aiResponse);
      if (parsedContent.lowPerforming) {
        return parsedContent;
      }
    } catch (parseError) {
      console.log("Content is not JSON, trying to extract JSON from text");

      // Try to extract JSON from the text response
      const extractedJSON = extractJsonObject<SalesAnalysisResponse>(aiResponse);
      if (extractedJSON) {
        return extractedJSON;
      }
    }

    throw new Error("Unexpected response format from sales analysis API");
  } catch (error) {
    console.error("Error analyzing sales data:", error);
    throw error;
  }
}
