"use client";

import { CartItem } from "@/types";
import { formatCurrency } from "@/lib/utils";

interface CartProps {
  items: CartItem[];
  onUpdateQty: (productId: string, unitLabel: string, delta: number) => void;
  onRemove: (productId: string, unitLabel: string) => void;
  subtotal: number;
  taxAmount: number;
  discount: number;
  total: number;
  onDiscountChange: (v: number) => void;
}

export default function Cart({ items, onUpdateQty, onRemove, subtotal, taxAmount, discount, total, onDiscountChange }: CartProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto scrollbar-thin space-y-1.5">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-gray-400">
            <span className="text-3xl mb-2">🛒</span>
            <p className="text-sm">Cart is empty</p>
          </div>
        ) : items.map((item, idx) => (
          <div key={`${item.productId}-${item.unitLabel}-${idx}`} className="p-2.5 bg-gray-50 rounded-lg border border-gray-100">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{item.productName}</p>
                <p className="text-xs text-gray-500 mt-0.5">{item.unitLabel} @ Rs {item.unitPrice.toFixed(2)}</p>
                {item.requiresPrescription && <span className="inline-block mt-1 px-1.5 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded">Rx Required</span>}
                {item.controlledSubstance && <span className="inline-block mt-1 ml-1 px-1.5 py-0.5 bg-red-100 text-red-700 text-xs rounded">⚠ Controlled</span>}
              </div>
              <div className="flex flex-col items-end gap-1">
                <p className="text-sm font-semibold text-gray-900">{formatCurrency(item.lineTotal)}</p>
                <div className="flex items-center gap-1">
                  {["−", item.qty, "+"].map((v, i) => (
                    i === 1 ? (
                      <span key="qty" className="w-6 text-center text-xs font-medium">{v}</span>
                    ) : (
                      <button key={i} onClick={() => onUpdateQty(item.productId, item.unitLabel, v === "−" ? -1 : 1)}
                        className="w-6 h-6 rounded bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-bold flex items-center justify-center">
                        {v}
                      </button>
                    )
                  ))}
                  <button onClick={() => onRemove(item.productId, item.unitLabel)}
                    className="w-6 h-6 rounded bg-red-100 hover:bg-red-200 text-red-600 text-xs flex items-center justify-center ml-1">✕</button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-gray-200 pt-3 mt-3 space-y-1.5">
        <div className="flex justify-between text-sm text-gray-600"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>Discount</span>
          <div className="flex items-center gap-1">
            <span className="text-gray-400">Rs</span>
            <input type="number" min="0" value={discount || ""} onChange={e => onDiscountChange(parseFloat(e.target.value) || 0)}
              className="w-20 text-right border rounded px-1.5 py-0.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" />
          </div>
        </div>
        <div className="flex justify-between text-sm text-gray-600"><span>GST</span><span>{formatCurrency(taxAmount)}</span></div>
        <div className="flex justify-between font-bold text-base text-gray-900 pt-1 border-t border-gray-200">
          <span>TOTAL</span>
          <span className="text-blue-600">{formatCurrency(total)}</span>
        </div>
      </div>
    </div>
  );
}
