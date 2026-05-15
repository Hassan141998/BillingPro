"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import TopBar from "@/components/shared/TopBar";
import DeptBadge from "@/components/shared/DeptBadge";
import { formatCurrency, formatDate, isLowStock, isExpiringSoon, isExpired, getDaysUntilExpiry } from "@/lib/utils";

const UNIT_TYPES = ["TABLET", "WEIGHT", "PIECE", "LITRE", "PLATE"];

function ProductModal({ product, departments, suppliers, onClose, onSave }: any) {
  const [form, setForm] = useState({
    name: product?.name || "", generic_name: product?.generic_name || "",
    category: product?.category || "", department_id: product?.department_id || departments[0]?.id || "",
    base_price: product?.base_price?.toString() || "", price_per_kg: product?.price_per_kg?.toString() || "",
    unit_type: product?.unit_type || "PIECE", stock_qty: product?.stock_qty?.toString() || "0",
    reorder_level: product?.reorder_level?.toString() || "10", batch_number: product?.batch_number || "",
    expiry_date: product?.expiry_date ? new Date(product.expiry_date).toISOString().split("T")[0] : "",
    supplier_id: product?.supplier?.id || "", barcode: product?.barcode || "",
    requires_prescription: product?.requires_prescription || false, controlled_substance: product?.controlled_substance || false,
    cost_price: product?.cost_price?.toString() || "",
  });
  const [saving, setSaving] = useState(false);
  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true);
    try {
      await onSave({
        ...form, base_price: parseFloat(form.base_price), stock_qty: parseFloat(form.stock_qty),
        reorder_level: parseFloat(form.reorder_level),
        price_per_kg: form.price_per_kg ? parseFloat(form.price_per_kg) : undefined,
        cost_price: form.cost_price ? parseFloat(form.cost_price) : undefined,
        expiry_date: form.expiry_date || undefined, supplier_id: form.supplier_id || undefined,
      });
      onClose();
    } catch (err: any) { alert(err.message || "Failed to save"); }
    finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">{product ? "Edit Product" : "Add Product"}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {[
              { key:"name", label:"Product Name *", type:"text", col:2 },
              { key:"generic_name", label:"Generic Name", type:"text" },
              { key:"category", label:"Category", type:"text" },
              { key:"base_price", label:"Base Price (Rs) *", type:"number" },
              { key:"cost_price", label:"Cost Price (Rs)", type:"number" },
              { key:"stock_qty", label:"Stock Quantity", type:"number" },
              { key:"reorder_level", label:"Reorder Level", type:"number" },
              { key:"batch_number", label:"Batch Number", type:"text" },
              { key:"expiry_date", label:"Expiry Date", type:"date" },
              { key:"barcode", label:"Barcode", type:"text" },
            ].map(({ key, label, type, col }) => (
              <div key={key} className={col === 2 ? "col-span-2" : ""}>
                <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
                <input required={key === "name" || key === "base_price"} type={type} value={(form as any)[key]}
                  onChange={e => set(key, e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            ))}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Department *</label>
              <select value={form.department_id} onChange={e => set("department_id", e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                {departments.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Unit Type *</label>
              <select value={form.unit_type} onChange={e => set("unit_type", e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                {UNIT_TYPES.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            {(form.unit_type === "WEIGHT" || form.unit_type === "LITRE") && (
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Price per KG/Litre</label>
                <input type="number" step="0.01" value={form.price_per_kg} onChange={e => set("price_per_kg", e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Supplier</label>
              <select value={form.supplier_id} onChange={e => set("supplier_id", e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">— None —</option>
                {suppliers.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-6 pt-2">
            {[["requires_prescription","Requires Prescription"],["controlled_substance","Controlled Substance"]].map(([k,label]) => (
              <label key={k} className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={(form as any)[k]} onChange={e => set(k, e.target.checked)} className="w-4 h-4 rounded" />
                <span className="text-sm text-gray-700">{label}</span>
              </label>
            ))}
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={saving} className="px-5 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50">
              {saving ? "Saving…" : product ? "Save Changes" : "Add Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function InventoryPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [stockModal, setStockModal] = useState<any>(null);
  const [stockQty, setStockQty] = useState("");
  const [stockNote, setStockNote] = useState("");

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const params: any = {};
    if (filterDept) params.department_id = filterDept;
    if (search) params.search = search;
    const [p, d, s] = await Promise.all([api.getProducts(params), api.getDepartments(), api.getSuppliers()]);
    setProducts(p); setDepartments(d.filter((x: any) => x.active)); setSuppliers(s);
    setLoading(false);
  }, [filterDept, search]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleSave = async (data: any) => {
    if (editProduct) await api.updateProduct(editProduct.id, data);
    else await api.createProduct(data);
    fetchAll();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    await api.deleteProduct(id); fetchAll();
  };

  const handleStockAdjust = async () => {
    if (!stockModal || !stockQty) return;
    await api.adjustStock({ product_id: stockModal.id, qty_change: parseFloat(stockQty), note: stockNote || "Manual adjustment" });
    setStockModal(null); setStockQty(""); setStockNote(""); fetchAll();
  };

  const lowCount = products.filter(p => p.stock_qty <= p.reorder_level).length;
  const expCount = products.filter(p => isExpiringSoon(p.expiry_date)).length;

  return (
    <div>
      <TopBar title="Inventory" subtitle={`${products.length} products`}
        actions={<button onClick={() => { setEditProduct(null); setShowModal(true); }} className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700">+ Add Product</button>} />

      <div className="flex gap-3 mb-4 flex-wrap">
        {lowCount > 0 && <span className="px-3 py-1.5 bg-red-50 text-red-700 border border-red-200 rounded-lg text-sm font-medium">⚠️ {lowCount} Low Stock</span>}
        {expCount > 0 && <span className="px-3 py-1.5 bg-orange-50 text-orange-700 border border-orange-200 rounded-lg text-sm font-medium">🗓 {expCount} Expiring Soon</span>}
      </div>

      <div className="flex gap-3 mb-4">
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search products…"
          className="flex-1 border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
        <select value={filterDept} onChange={e => setFilterDept(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">All Departments</option>
          {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? <div className="flex items-center justify-center h-48 text-gray-400"><p className="text-sm">Loading…</p></div> : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {["Product","Category","Dept","Price","Stock","Expiry","Status",""].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map(p => {
                const low = isLowStock(p.stock_qty, p.reorder_level);
                const exp = isExpiringSoon(p.expiry_date);
                const expired = isExpired(p.expiry_date);
                const daysLeft = getDaysUntilExpiry(p.expiry_date);
                return (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{p.name}</p>
                      {p.generic_name && <p className="text-xs text-gray-400">{p.generic_name}</p>}
                    </td>
                    <td className="px-4 py-3 text-gray-600 text-xs">{p.category || "—"}</td>
                    <td className="px-4 py-3"><DeptBadge type={p.department?.type} /></td>
                    <td className="px-4 py-3 text-right">
                      <p className="font-medium">{formatCurrency(p.base_price)}</p>
                      <p className="text-xs text-gray-400">{p.unit_type}</p>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={`font-semibold ${low ? "text-red-600" : "text-gray-900"}`}>{p.stock_qty}</span>
                      <p className="text-xs text-gray-400">min:{p.reorder_level}</p>
                    </td>
                    <td className="px-4 py-3">
                      {p.expiry_date ? (
                        <>
                          <p className={`text-xs font-medium ${expired ? "text-red-600" : exp ? "text-orange-600" : "text-gray-600"}`}>{formatDate(p.expiry_date)}</p>
                          <p className="text-xs text-gray-400">{expired ? "Expired" : `${daysLeft}d left`}</p>
                        </>
                      ) : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        {expired && <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-full">Expired</span>}
                        {!expired && exp && <span className="px-2 py-0.5 bg-orange-100 text-orange-700 text-xs rounded-full">Expiring</span>}
                        {low && <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-full">Low Stock</span>}
                        {!expired && !exp && !low && <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">OK</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => setStockModal(p)} className="px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 rounded">📦</button>
                        <button onClick={() => { setEditProduct(p); setShowModal(true); }} className="px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded">Edit</button>
                        <button onClick={() => handleDelete(p.id)} className="px-2 py-1 text-xs text-red-500 hover:bg-red-50 rounded">Del</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        {!loading && products.length === 0 && <div className="text-center py-12 text-gray-400"><p className="text-4xl mb-3">📦</p><p>No products found</p></div>}
      </div>

      {showModal && <ProductModal product={editProduct} departments={departments} suppliers={suppliers}
        onClose={() => { setShowModal(false); setEditProduct(null); }} onSave={handleSave} />}

      {stockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-1">Adjust Stock</h3>
            <p className="text-sm text-gray-500 mb-4">{stockModal.name} — Current: {stockModal.stock_qty}</p>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Qty to Add (negative to remove)</label>
                <input type="number" step="0.01" value={stockQty} onChange={e => setStockQty(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="e.g. 50" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Note</label>
                <input type="text" value={stockNote} onChange={e => setStockNote(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Received from supplier" />
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => setStockModal(null)} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
              <button onClick={handleStockAdjust} className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">Update Stock</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
