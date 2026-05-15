"use client";
import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import TopBar from "@/components/shared/TopBar";
import { formatCurrency } from "@/lib/utils";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editCustomer, setEditCustomer] = useState<any>(null);
  const [form, setForm] = useState({ name:"", phone:"", email:"", credit_limit:"0", department_id:"" });

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const params: any = {};
    if (search) params.search = search;
    if (filterDept) params.department_id = filterDept;
    const [c, d] = await Promise.all([api.getCustomers(params), api.getDepartments()]);
    setCustomers(c); setDepartments(d.filter((x:any)=>x.active)); setLoading(false);
  }, [search, filterDept]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openAdd = () => {
    setEditCustomer(null);
    setForm({ name:"", phone:"", email:"", credit_limit:"0", department_id: departments[0]?.id||"" });
    setShowModal(true);
  };

  const openEdit = (c: any) => {
    setEditCustomer(c);
    setForm({ name:c.name, phone:c.phone||"", email:c.email||"", credit_limit:c.credit_limit.toString(), department_id:c.department_id });
    setShowModal(true);
  };

  const handleSave = async () => {
    const payload = { ...form, credit_limit: parseFloat(form.credit_limit)||0 };
    if (editCustomer) await api.updateCustomer(editCustomer.id, payload);
    else await api.createCustomer(payload);
    setShowModal(false); fetchAll();
  };

  return (
    <div>
      <TopBar title="Customers" subtitle={`${customers.length} customers`}
        actions={<button onClick={openAdd} className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700">+ Add Customer</button>} />
      <div className="flex gap-3 mb-4">
        <input type="text" value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 Search by name or phone…"
          className="flex-1 border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
        <select value={filterDept} onChange={e=>setFilterDept(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">All Departments</option>
          {departments.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? <div className="flex items-center justify-center h-48 text-gray-400"><p className="text-sm">Loading…</p></div> : (
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50 border-b border-gray-200">
              {["Name","Phone","Department","Credit Limit","Balance Due","Loyalty Pts","Invoices",""].map(h=>(
                <th key={h} className={`px-5 py-3 text-xs font-semibold text-gray-500 uppercase ${["Credit Limit","Balance Due","Loyalty Pts","Invoices"].includes(h)?"text-right":"text-left"}`}>{h}</th>
              ))}
            </tr></thead>
            <tbody className="divide-y divide-gray-50">
              {customers.map(c=>{
                const overdue = c.balance_due > c.credit_limit && c.credit_limit > 0;
                return (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3"><p className="font-medium text-gray-900">{c.name}</p>{c.email&&<p className="text-xs text-gray-400">{c.email}</p>}</td>
                    <td className="px-5 py-3 text-gray-600">{c.phone||"—"}</td>
                    <td className="px-5 py-3 text-gray-600 text-xs">{c.department?.name}</td>
                    <td className="px-5 py-3 text-right text-gray-600">{formatCurrency(c.credit_limit)}</td>
                    <td className="px-5 py-3 text-right">
                      <span className={`font-medium ${overdue?"text-red-600":c.balance_due>0?"text-orange-600":"text-gray-600"}`}>{formatCurrency(c.balance_due)}</span>
                      {overdue&&<span className="block text-xs text-red-500">OVERDUE</span>}
                    </td>
                    <td className="px-5 py-3 text-right text-blue-600 font-medium">{c.loyalty_points}</td>
                    <td className="px-5 py-3 text-right text-gray-500">{c.invoice_count||0}</td>
                    <td className="px-5 py-3"><button onClick={()=>openEdit(c)} className="px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded">Edit</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        {!loading&&customers.length===0&&<div className="text-center py-12 text-gray-400"><p className="text-3xl mb-2">👥</p><p>No customers found</p></div>}
      </div>
      {showModal&&(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <h3 className="font-semibold text-gray-900 mb-4">{editCustomer?"Edit Customer":"Add Customer"}</h3>
            <div className="space-y-3">
              {[{k:"name",l:"Name *",t:"text"},{k:"phone",l:"Phone",t:"tel"},{k:"email",l:"Email",t:"email"},{k:"credit_limit",l:"Credit Limit (Rs)",t:"number"}].map(({k,l,t})=>(
                <div key={k}><label className="block text-xs font-medium text-gray-600 mb-1">{l}</label>
                  <input type={t} value={(form as any)[k]} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              ))}
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Department</label>
                <select value={form.department_id} onChange={e=>setForm(f=>({...f,department_id:e.target.value}))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  {departments.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={()=>setShowModal(false)} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
              <button onClick={handleSave} className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">{editCustomer?"Save Changes":"Add Customer"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
