import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

import type { ItemInput, Transaction } from "@/types/global";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getTotalPrice(quantity: number, price: number) {
  return quantity * price;
}

export function getSubtotal(items: ItemInput[]) {
  return items.reduce((total, item) => total + getTotalPrice(item.quantity, item.price), 0);
}

export function getTotalItemsSold(items: ItemInput[]) {
  return items.reduce((total, item) => total + item.quantity, 0);
}

export function getSaledToday(transactions: Transaction[]) {
  return transactions.reduce(
    (total, transaction) =>
      total + (transaction.operation === "subtract" ? getTotalItemsSold(transaction.items) : 0),
    0,
  );
}

export function getProfit(transactions: Transaction[]) {
  return transactions.reduce((total, transaction) => {
    if (transaction.operation === "subtract") {
      return total + getSubtotal(transaction.items);
    }
    return total;
  }, 0);
}

export function getTransactionsToday(transactions: Transaction[]) {
  return transactions.filter(
    (transaction) => transaction.createdAt.toDateString() === new Date().toDateString(),
  );
}
