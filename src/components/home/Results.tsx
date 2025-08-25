import React from "react";

import { getSubtotal, getTotalPrice } from "@/lib/utils";
import type { ItemInput } from "@/types/global";

function Results({ results }: { results: ItemInput[] }) {
  return (
    <React.Fragment>
      <div className="space-y-4">
        {/* Scan Results List */}
        <div className="custom-scrollbar max-h-64 space-y-2 overflow-y-auto">
          {results.map((item, index) => (
            <div key={index} className="rounded border p-3 text-sm">
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-white">{item.name}</h4>
                <span className="text-sm font-semibold text-green-400">
                  ₱{getTotalPrice(item.quantity, item.sellingPrice).toFixed(2)}
                </span>
              </div>
              <div className="mt-1 grid grid-cols-2 gap-2 text-xs text-gray-400">
                <span>Brand: {item.brand || "N/A"}</span>
                <span>Category: {item.category || "N/A"}</span>
                <span>Quantity: {item.quantity}</span>
                <span>Buying Price: ₱{item.buyingPrice.toFixed(2)}</span>
                <span>Selling Price: ₱{item.sellingPrice.toFixed(2)}</span>
                <span>Variant: {item.variant || "N/A"}</span>
                <span>Size: {item.size || "N/A"}</span>
              </div>
            </div>
          ))}
        </div>

        {results.length === 0 && (
          <div className="py-8 text-center text-gray-500">
            No items were extracted from the scanned documents.
          </div>
        )}

        <div className="border-t pt-4">
          <div className="flex justify-between text-sm font-medium">
            <span>Total Items: {results.length}</span>
            <span>Total Value: ₱{getSubtotal(results).toFixed(2)}</span>
          </div>
        </div>
      </div>
    </React.Fragment>
  );
}

export default Results;
