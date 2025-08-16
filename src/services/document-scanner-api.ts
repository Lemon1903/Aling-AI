import { textToStructuredData } from "@/services/custom-prompt-api";
import type { ItemData } from "@/types/global";

const PROMPT = `
I want you to format this JSON data into a more structured schema. Each product should include the following fields:

name: string (the full original product name from the input),
quantity: number,
price: number,
totalPrice: number,
brand: string (the product brand, extracted from the name),
category: string (standardized to one of the following taxonomy categories whenever possible:
  - Snacks → Chicharon, Potato Chips, Potato Snacks, Corn Snacks, Wafer
  - Beverages → Juice Drinks, Powdered Drinks, Tea/Coffee
  - Condiments & Sauces → Soy Sauce, Vinegar, Other Condiments
If the product does not clearly fit, assign "Other" and use the closest descriptive label.),
variant: string (flavor or style, e.g., Cheese, Mango, White Vinegar, Sour Cream & Onion),
size: string (grams/ml when available, null if missing).


Normalize the data so that brand, category, variant, and size are properly extracted from the product name.
Always prefer the given taxonomy for category. Only assign "Other" if the product truly does not fit in any category.
`;

const EXPECTED_OUTPUT: ItemData[] = [
  {
    name: "Example Product",
    quantity: 1,
    price: 100,
    totalPrice: 100,
    brand: "Example Brand",
    category: "Snacks",
    variant: "Cheese",
    size: "200g",
  },
];

export async function scanDocument(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  console.log("Sending file for document scan:", {
    name: file.name,
    size: file.size,
    type: file.type,
    lastModified: new Date(file.lastModified).toISOString(),
  });

  const response = await fetch(`${import.meta.env.VITE_AI_API_URL}/vision/document-scan`, {
    method: "POST",
    headers: {
      "x-api-key": import.meta.env.VITE_AI_API_KEY,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Document scan error:", response.status, response.statusText, errorText);
    throw new Error(
      `Document scan failed: ${response.status} ${response.statusText} - ${errorText}`,
    );
  }

  return response.json();
}

export async function processDocumentsScan(uploadedFiles: File[]) {
  const scannedData: ItemData[][] = [];

  for (const file of uploadedFiles) {
    try {
      const scanResult = await scanDocument(file);
      const structuredData = await textToStructuredData(
        PROMPT,
        JSON.stringify(scanResult),
        EXPECTED_OUTPUT,
      );
      scannedData.push(structuredData);
    } catch (error) {
      console.error("Error scanning document:", file.name, error);
    }
  }

  // Merge items with the same name
  const flatData = scannedData.flat();
  const merged: Record<string, ItemData> = {};

  for (const item of flatData) {
    if (merged[item.name]) {
      merged[item.name].quantity += item.quantity;
      merged[item.name].totalPrice += item.totalPrice;
    } else {
      merged[item.name] = { ...item };
    }
  }

  return Object.values(merged);
}
