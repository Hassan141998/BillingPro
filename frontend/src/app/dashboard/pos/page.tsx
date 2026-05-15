"use client";

import { useState, useEffect, useRef } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { CartItem, UnitOption } from "@/types";
import { formatCurrency } from "@/lib/utils";
import Cart from "@/components/pos/Cart";
import UnitSelector from "@/components/pos/UnitSelector";
import TopBar from "@/components/shared/TopBar";

export default function POSPage() {
  const { user } = useAuth();
  const [departments, setDepartments] = useState<any[]>([]);
  const [selectedDept, setSelectedDept] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [filtered, setFiltered] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [customerName, setCustomerName] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [notes, setNotes] = useState("");
  const [processing, setProcessing] = useState(false);
  const [lastInvoiceId, setLastInvoiceId] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api.getDepartments().then(d => {
      const active = d.filter((x: any) => x.active);
      setDepartments(active);
      if (active.length) setSelectedDept(active[0]);
    });
  }, []);

  useEffect(() => {
    if (selectedDept) {
      api.getProducts({ department_id: selectedDept.id }).then(setProducts);
    }
  }, [selectedDept]);

  useEffect(() => {
    if (!search.trim()) { setFiltered([]); return; }
    const q = search.toLowerCase();
    setFiltered(products.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.generic_name?.toLowerCase().includes(q) ||
      p.barcode?.includes(q)
    ).slice(0, 8));
  }, [search, products]);

  const taxRate = selectedDept?.tax_rate ?? 17;
  const subtotal = cartItems.reduce((s, i) => s + i.lineTotal, 0);
  const taxAmount = ((subtotal - discount) * taxRate) / 100;
  const total = subtotal - discount + taxAmount;

  const handleUnitSelect = (product: any, unit: UnitOption) => {
    const priceBase = (product.unit_type === "WEIGHT" || product.unit_type === "LITRE")
      ? (product.price_per_kg || product.base_price)
      : product.base_price;
    const unitPrice = priceBase * unit.multiplier;

    setCartItems(prev => {
      const existing = prev.find(i => i.productId === product.id && i.unitLabel === unit.label);
      if (existing) {
        return prev.map(i => i.productId === product.id && i.unitLabel === unit.label
          ? { ...i, qty: i.qty + 1, lineTotal: (i.qty + 1) * i.unitPrice }
          : i
        );
      }
      return [...prev, {
        productId: product.id, productName: product.name, unitLabel: unit.label,
        qty: 1, unitPrice, lineTotal: unitPrice, unitType: product.unit_type,
        basePrice: product.base_price, requiresPrescription: product.requires_prescription,
        controlledSubstance: product.controlled_substance,
      }];
    });
    setSelectedProduct(null);
    setSearch("");
    searchRef.current?.focus();
  };

  const updateQty = (productId: string, unitLabel: string, delta: number) => {
    setCartItems(prev => prev.map(i => {
      if (i.productId === productId && i.unitLabel === unitLabel) {
        const newQty = i.qty + delta;
        if (newQty <= 0) return null as any;
        return { ...i, qty: newQty, lineTotal: newQty * i.unitPrice };
      }
      return i;
    }).filter(Boolean));
  };

  const processPayment = async () => {
    if (!cartItems.length || !selectedDept) return;
    setProcessing(true);
    try {
      const inv = await api.processSale({
        department_id: selectedDept.id,
        customer_name: customerName || undefined,
        items: cartItems.map(i => ({
          product_id: i.productId, product_name: i.productName, unit_label: i.unitLabel,
          qty: i.qty, unit_price: i.unitPrice, line_total: i.lineTotal,
        })),
        subtotal, tax_amount: taxAmount, discount, total,
        payment_method: paymentMethod, notes: notes || undefined,
      });
      setLastInvoiceId(inv.id);
      setCartItems([]); setCustomerName(""); setNotes(""); setDiscount(0); setSearch("");
    } catch (err: any) {
      alert(err.message || "Failed to process payment");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div>
      <TopBar title="POS Terminal" subtitle="Search products, add to cart, process payment" />
      <div className="flex gap-4 h-[calc(100vh-140px)]">
        {/* Left panel */}
        <div className="flex-1 flex flex-col gap-3 min-w-0">
          {/* Dept tabs */}
          <div className="flex gap-2 flex-wrap">
            {departments.map(dept => (
              <button key={dept.id} onClick={() => { setSelectedDept(dept); setCartItems([]); setSearch(""); }}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${selectedDept?.id === dept.id ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-700 border-gray-200 hover:border-blue-400"}`}>
                {dept.name}
                <span className="ml-1.5 text-xs opacity-70">{dept.type === "MEDICAL" ? "💊" : dept.type === "UTILITY" ? "🛒" : "🍽️"}</span>
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative">
            <input ref={searchRef} type="text" value={search} onChange={e => setSearch(e.target.value)}
              onFocus={() => setSelectedProduct(null)}
              placeholder="🔍 Search by name, generic name or barcode…"
              className="w-full border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-sm" />
            {filtered.length > 0 && (
              <div className="absolute top-full left-0 right-0 z-20 bg-white border border-gray-200 rounded-lg shadow-lg mt-1 max-h-72 overflow-y-auto">
                {filtered.map(product => (
                  <button key={product.id} onClick={() => { setSelectedProduct(product); setSearch(product.name); setFiltered([]); }}
                    className="w-full text-left px-4 py-2.5 hover:bg-blue-50 border-b border-gray-50 last:border-0">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{product.name}</p>
                        {product.generic_name && <p className="text-xs text-gray-500">{product.generic_name}</p>}
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-blue-600">{formatCurrency(product.base_price)}</p>
                        <p className={`text-xs ${product.stock_qty < 5 ? "text-red-500" : "text-gray-400"}`}>Stock: {product.stock_qty}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Unit selector */}
          {selectedProduct && (
            <div className="bg-white rounded-lg border border-blue-200 p-4 shadow-sm">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900">{selectedProduct.name}</h3>
                  {selectedProduct.generic_name && <p className="text-sm text-gray-500">{selectedProduct.generic_name}</p>}
                  {selectedProduct.controlled_substance && <span className="inline-block mt-1 px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded">⚠️ Controlled Substance</span>}
                  {selectedProduct.requires_prescription && <span className="inline-block mt-1 ml-1 px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded">📋 Prescription Required</span>}
                </div>
                <p className="text-sm text-gray-500">Stock: {selectedProduct.stock_qty}</p>
              </div>
              <p className="text-xs text-gray-500 mb-2">Select unit:</p>
              <UnitSelector unitType={selectedProduct.unit_type} basePrice={selectedProduct.base_price}
                pricePerKg={selectedProduct.price_per_kg}
                onSelect={unit => handleUnitSelect(selectedProduct, unit)} />
            </div>
          )}

          {/* Customer + payment */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 mt-auto space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Customer (optional)</label>
                <input type="text" value={customerName} onChange={e => setCustomerName(e.target.value)}
                  placeholder="Customer name"
                  className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Payment Method</label>
                <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}
                  className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500">
                  {["CASH","CARD","JAZZCASH","EASYPAISA","CREDIT"].map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
            </div>
            <input type="text" value={notes} onChange={e => setNotes(e.target.value)}
              placeholder="Notes (optional)"
              className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" />
          </div>

          {/* Success banner */}
          {lastInvoiceId && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                <span className="text-sm text-green-800 font-medium">Sale processed successfully!</span>
              </div>
              <div className="flex gap-2">
                <a href={api.receiptUrl(lastInvoiceId)} target="_blank" rel="noreferrer"
                  className="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700">
                  🖨 Print Receipt
                </a>
                <button onClick={() => setLastInvoiceId(null)}
                  className="px-3 py-1 bg-gray-200 text-gray-700 text-xs rounded hover:bg-gray-300">
                  Dismiss
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Cart */}
        <div className="w-80 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col p-4">
          <h2 className="text-sm font-semibold text-gray-700 mb-3 pb-2 border-b border-gray-100">
            Cart ({cartItems.length} items)
          </h2>
          <div className="flex-1 min-h-0">
            <Cart items={cartItems} onUpdateQty={updateQty} onRemove={(id, label) => setCartItems(p => p.filter(i => !(i.productId === id && i.unitLabel === label)))}
              subtotal={subtotal} taxAmount={taxAmount} discount={discount} total={total} onDiscountChange={setDiscount} />
          </div>
          <button onClick={processPayment} disabled={!cartItems.length || processing}
            className="mt-4 w-full py-3 bg-blue-600 text-white font-semibold rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
            {processing ? "Processing…" : `Process Payment — ${formatCurrency(total)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
