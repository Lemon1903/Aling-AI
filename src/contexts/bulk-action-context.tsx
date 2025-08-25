import { processDocumentsScan } from "@/services/document-scanner-api";
import type { ItemInput } from "@/types/global";
import React, { createContext, useState, type ReactNode } from "react";

type DialogStep = "upload" | "results";

interface BulkActionState {
  isOpen: boolean;
  uploadedFiles: File[];
  scanResults: ItemInput[];
  currentStep: DialogStep;
  isProcessing: boolean;
}

interface BulkActionActions {
  toggleDialog: (open?: boolean) => void;
  resetDialog: () => void;
  handleFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleScanDocument: () => Promise<void>;
  handleRescan: () => void;
  removeFile: (index: number) => void;
}

const BulkActionContext = createContext<(BulkActionState & BulkActionActions) | null>(null);

function BulkActionProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [scanResults, setScanResults] = useState<ItemInput[]>([]);
  const [currentStep, setCurrentStep] = useState<DialogStep>("upload");

  const handleRescan = () => {
    setScanResults([]);
    setCurrentStep("upload");
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newFiles = Array.from(files);
      setUploadedFiles((prev) => [...prev, ...newFiles]);
    }
  };

  const handleScanDocument = async () => {
    console.log("Files uploaded:", uploadedFiles);
    setIsProcessing(true);
    try {
      const scanResults = await processDocumentsScan(uploadedFiles);
      setScanResults(scanResults);
      setCurrentStep("results");
    } catch (error) {
      console.error("Error scanning documents:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleDialog = (open?: boolean) => {
    if (open !== undefined) {
      setIsOpen(open);
    } else {
      setIsOpen((prev) => !prev);
    }
  };

  const resetDialog = () => {
    setUploadedFiles([]);
    setScanResults([]);
    setCurrentStep("upload");
    setIsProcessing(false);
  };

  return (
    <BulkActionContext.Provider
      value={{
        isOpen,
        uploadedFiles,
        scanResults,
        currentStep,
        isProcessing,
        toggleDialog,
        resetDialog,
        removeFile,
        handleRescan,
        handleFileUpload,
        handleScanDocument,
      }}
    >
      {children}
    </BulkActionContext.Provider>
  );
}

export function useBulkAction() {
  const context = React.useContext(BulkActionContext);
  if (!context) {
    throw new Error("useBulkAction must be used within a BulkActionProvider");
  }
  return context;
}

export default BulkActionProvider;
