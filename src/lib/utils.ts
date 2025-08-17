import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

import type { ItemInput } from "@/types/global";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getTotalPrice(quantity: number, price: number) {
  return quantity * price;
}

export function getSubtotal(items: ItemInput[]) {
  return items.reduce((total, item) => total + getTotalPrice(item.quantity, item.price), 0);
}
