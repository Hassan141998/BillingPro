"use client";
import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import TopBar from "@/components/shared/TopBar";
import DeptBadge from "@/components/shared/DeptBadge";
import { formatCurrency, formatDateTime } from "@/lib/utils";

const STATUS_COLORS: Record<string,string> = { PAID:"bg-green-100 text-green-700", PENDING:"bg-yellow-100 text-yellow-700", CANCELLED:"bg-red-100 text-red-600" };
const PM_ICONS: Record<string,string> = { CASH:"💵", CARD:"💳", JAZZCASH:"📱", EASYPAISA:"📲", CREDIT:"🏦" };

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [departments, setDepartments] = useState<any[]>([]);
  const [cancelModal, setCancelModal] = useState<any>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [filters, setFilters] = useState({ departmentId:"", status:"", paymentMethod:"", from:"", to:"" });
  const setF = (k:string,v:string) => setFilters(f=>({...f,[k]:v}));

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    const params: any = { page: page.toString(), limit: "20" };
    if (filters.departmentId) params.department_id = filters.departmentId;
    if (filters.status) params.status = filters.status;
    if (filters.paymentMethod) params.payment_method = filters.paymentMethod;
    if (filters.from) params.from = filters.from;
    if (filters.to) params.to = filters.to;
    const data = await api.getInvoices(params);
    setInvoices(data.invoices || []); setTotal(data.total || 0);
    setLoading(false);
  }, [page, filters]);

  useEffect(() => { fetchInvoices(); }, [fetchInvoices]);
  useEffect(() => { api.getDepartments().then(d=>setDepartments(d.filter((x:any)=>x.active))); }, []);

  const handleCancel = async () => {
    if (!cancelModal) return;
    await api.cancelInvoice(cancelModal.id, cancelReason);
    setCancelModal(null); setCancelReason(""); fetchInvoices();
  };

  const totalPages = Math.ceil(total / 20);

  return (
    <div>
      <TopBar title="Invoices" subtitle={`${total} total records`} />
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4 shadow-sm">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <select value={filters.departmentId} onChange={e=>setF("departmentId",e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">All Departments</option>
            {departments.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <select value={filters.status} onChange={e=>setF("status",e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">All Status</option>
            {["PAID","PENDING","CANCELLED"].map(s=><option key={s}>{s}</option>)}
          </select>
          <select value={filters.paymentMethod} onChange={e=>setF("paymentMethod",e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">All Payment</option>
            {["CASH","CARD","JAZZCASH","EASYPAISA","CREDIT"].map(m=><option key={m}>{m}</option>)}
          </select>
          <input type="date" value={filters.from} onChange={e=>setF("from",e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <input type="date" value={filters.to} onChange={e=>setF("to",e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? <div className="flex items-center justify-center h-48 text-gray-400"><p className="text-sm">Loading…</p></div> : (
          <>
            <table className="w-full text-sm">
              <thead><tr className="bg-gray-50 border-b border-gray-200">
                {["Invoice #","Department","Customer","Cashier","Total","Payment","Status","Date",""].map(h=>(
                  <th key={h} className={`px-5 py-3 text-xs font-semibold text-gray-500 uppercase ${h==="Total"?"text-right":"text-left"}`}>{h}</th>
                ))}
              </tr></thead>
              <tbody className="divide-y divide-gray-50">
                {invoices.map(inv=>(
                  <tr key={inv.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3 font-mono text-xs text-gray-600">{inv.invoice_number}</td>
                    <td className="px-5 py-3"><DeptBadge type={inv.department?.type} /></td>
                    <td className="px-5 py-3 text-gray-600">{inv.customer?.name||"—"}</td>
                    <td className="px-5 py-3 text-gray-600">{inv.cashier?.name}</td>
                    <td className="px-5 py-3 text-right font-semibold text-gray-900">{formatCurrency(inv.total)}</td>
                    <td className="px-5 py-3 text-sm">{PM_ICONS[inv.payment_method]} {inv.payment_method}</td>
                    <td className="px-5 py-3"><span className={`px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLORS[inv.status]}`}>{inv.status}</span></td>
                    <td className="px-5 py-3 text-gray-400 text-xs">{formatDateTime(inv.created_at)}</td>
                    <td className="px-5 py-3">
                      <div className="flex gap-1">
                        <a href={api.receiptUrl(inv.id)} target="_blank" rel="noreferrer" className="px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 rounded">🖨️</a>
                        {inv.status!=="CANCELLED"&&<button onClick={()=>setCancelModal(inv)} className="px-2 py-1 text-xs text-red-500 hover:bg-red-50 rounded">Cancel</button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {invoices.length===0&&<div className="text-center py-12 text-gray-400"><p className="text-3xl mb-2">🧾</p><p>No invoices found</p></div>}
            {totalPages>1&&(
              <div className="px-5 py-4 border-t border-gray-100 flex items-center justify-between">
                <p className="text-sm text-gray-500">Showing {(page-1)*20+1}–{Math.min(page*20,total)} of {total}</p>
                <div className="flex gap-2">
                  <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1} className="px-3 py-1 border rounded text-sm disabled:opacity-40 hover:bg-gray-50">← Prev</button>
                  <span className="px-3 py-1 text-sm text-gray-600">{page}/{totalPages}</span>
                  <button onClick={()=>setPage(p=>Math.min(totalPages,p+1))} disabled={page===totalPages} className="px-3 py-1 border rounded text-sm disabled:opacity-40 hover:bg-gray-50">Next →</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
      {cancelModal&&(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-1">Cancel Invoice</h3>
            <p className="text-sm text-gray-500 mb-4">Cancel <span className="font-mono font-medium">{cancelModal.invoice_number}</span>? Stock will be restored.</p>
            <div><label className="block text-xs font-medium text-gray-600 mb-1">Reason (optional)</label>
              <input type="text" value={cancelReason} onChange={e=>setCancelReason(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="e.g. Customer returned" />
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={()=>setCancelModal(null)} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Keep Invoice</button>
              <button onClick={handleCancel} className="flex-1 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700">Cancel Invoice</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
