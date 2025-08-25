import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

import { JSON_REGEX, MIN_QUANTITY } from "@/lib/constants";
import type { Item, ItemInput, Transaction } from "@/types/global";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function extractJsonObject<T>(text: string): T | null {
  try {
    const match = text.match(JSON_REGEX);
    if (!match) return null;
    return JSON.parse(match[0]);
  } catch (err) {
    console.error("Failed to parse JSON:", err);
    return null;
  }
}

export function getTotalPrice(quantity: number, price: number) {
  return quantity * price;
}

// Items functions
export function getSubtotal(items: ItemInput[]) {
  return items.reduce((total, item) => total + getTotalPrice(item.quantity, item.sellingPrice), 0);
}

export function getTotalItemsSold(items: ItemInput[]) {
  return items.reduce((total, item) => total + item.quantity, 0);
}

export function getTotalItems(items?: Item[]) {
  return items?.filter((item) => item.quantity > 0).length;
}

export function getTotalStocks(items?: Item[]) {
  return items?.reduce((total, item) => total + item.quantity, 0);
}

export function getLowStockItems(items?: Item[]) {
  return items?.filter((item) => item.quantity < MIN_QUANTITY && item.quantity > 0);
}

export function getOutOfStockItems(items?: Item[]) {
  return items?.filter((item) => item.quantity === 0);
}

// Transactions functions
export function getSales(transactions?: Transaction[]) {
  return transactions?.reduce(
    (total, transaction) =>
      total + (transaction.operation === "subtract" ? getTotalItemsSold(transaction.items) : 0),
    0,
  );
}

export function getNumberOfCustomers(transactions?: Transaction[]) {
  return transactions?.filter((transaction) => transaction.operation === "subtract").length;
}

export function getProfit(transactions?: Transaction[]) {
  return transactions?.reduce((total, transaction) => {
    if (transaction.operation === "subtract") {
      return total + getSubtotal(transaction.items);
    }
    return total;
  }, 0);
}

export function getTransactionsToday(transactions?: Transaction[]) {
  return transactions?.filter(
    (transaction) => transaction.createdAt.toDateString() === new Date().toDateString(),
  );
}

export function getSalesTransactions(transactions?: Transaction[]) {
  return transactions?.filter((transaction) => transaction.operation === "subtract");
}

export function getRestockTransactions(transactions?: Transaction[]) {
  return transactions?.filter((transaction) => transaction.operation === "add");
}
