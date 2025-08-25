import { SAMPLE_ITEM_DATA } from "@/lib/constants";
import { BULK_ADD_PROMPT } from "@/lib/prompts";
import { textToStructuredData } from "@/services/custom-prompt-api";
import type { ItemInput } from "@/types/global";

const EXPECTED_OUTPUT: ItemInput[] = [SAMPLE_ITEM_DATA];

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
  const scannedData: ItemInput[][] = [];

  for (const file of uploadedFiles) {
    try {
      const scanResult = await scanDocument(file);
      const structuredData = await textToStructuredData(
        BULK_ADD_PROMPT,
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
  const merged: Record<string, ItemInput> = {};

  for (const item of flatData) {
    if (merged[item.name]) {
      merged[item.name].quantity += item.quantity;
    } else {
      merged[item.name] = { ...item };
    }
  }

  return Object.values(merged);
}
