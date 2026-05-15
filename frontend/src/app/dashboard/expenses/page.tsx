"use client";
import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import TopBar from "@/components/shared/TopBar";
import { formatCurrency, formatDate } from "@/lib/utils";

const CATEGORIES = ["Rent","Salary","Electricity","Gas","Internet","Maintenance","Transport","Marketing","Other"];

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filterDept, setFilterDept] = useState("");
  const [from, setFrom] = useState(()=>{ const d=new Date(); d.setDate(1); return d.toISOString().split("T")[0]; });
  const [to, setTo] = useState(()=>new Date().toISOString().split("T")[0]);
  const [form, setForm] = useState({ category:"Rent", amount:"", description:"", date:new Date().toISOString().split("T")[0], department_id:"" });

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const params: any = { from, to };
    if (filterDept) params.department_id = filterDept;
    const [e,d] = await Promise.all([api.getExpenses(params), api.getDepartments()]);
    setExpenses(e); setDepartments(d.filter((x:any)=>x.active));
    if (!form.department_id && d.length>0) setForm(f=>({...f,department_id:d[0].id}));
    setLoading(false);
  }, [from,to,filterDept]);

  useEffect(()=>{ fetchAll(); },[fetchAll]);

  const handleSave = async () => {
    await api.createExpense({...form,amount:parseFloat(form.amount)});
    setShowModal(false);
    setForm(f=>({...f,amount:"",description:""}));
    fetchAll();
  };

  const total = expenses.reduce((s,e)=>s+e.amount,0);
  const byCategory = expenses.reduce((acc:Record<string,number>,e)=>{ acc[e.category]=(acc[e.category]||0)+e.amount; return acc; },{});

  return (
    <div>
      <TopBar title="Expenses" subtitle={`Total: ${formatCurrency(total)}`}
        actions={<button onClick={()=>setShowModal(true)} className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700">+ Add Expense</button>} />

      <div className="flex gap-3 mb-4 flex-wrap">
        <input type="date" value={from} onChange={e=>setFrom(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <input type="date" value={to} onChange={e=>setTo(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <select value={filterDept} onChange={e=>setFilterDept(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">All Departments</option>
          {departments.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>

      {Object.keys(byCategory).length>0&&(
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
          {Object.entries(byCategory).map(([cat,amt])=>(
            <div key={cat} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
              <p className="text-sm font-medium text-gray-700">{cat}</p>
              <p className="text-xl font-bold text-gray-900 mt-1">{formatCurrency(amt as number)}</p>
            </div>
          ))}
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {loading?<div className="flex items-center justify-center h-48 text-gray-400"><p className="text-sm">Loading…</p></div>:(
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50 border-b border-gray-200">
              {["Date","Category","Description","Department","Amount"].map(h=>(
                <th key={h} className={`px-5 py-3 text-xs font-semibold text-gray-500 uppercase ${h==="Amount"?"text-right":"text-left"}`}>{h}</th>
              ))}
            </tr></thead>
            <tbody className="divide-y divide-gray-50">
              {expenses.map(e=>(
                <tr key={e.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 text-gray-500 text-xs">{formatDate(e.date)}</td>
                  <td className="px-5 py-3"><span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs">{e.category}</span></td>
                  <td className="px-5 py-3 text-gray-600">{e.description||"—"}</td>
                  <td className="px-5 py-3 text-gray-500 text-xs">{e.department?.name}</td>
                  <td className="px-5 py-3 text-right font-semibold text-gray-900">{formatCurrency(e.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {!loading&&expenses.length===0&&<div className="text-center py-12 text-gray-400"><p className="text-3xl mb-2">💸</p><p>No expenses found</p></div>}
      </div>

      {showModal&&(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Add Expense</h3>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
                  <select value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    {CATEGORIES.map(c=><option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div><label className="block text-xs font-medium text-gray-600 mb-1">Amount (Rs) *</label>
                  <input type="number" min="0" step="0.01" value={form.amount} onChange={e=>setForm(f=>({...f,amount:e.target.value}))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="0.00" />
                </div>
              </div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                <input type="text" value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="e.g. Monthly rent" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-medium text-gray-600 mb-1">Date</label>
                  <input type="date" value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div><label className="block text-xs font-medium text-gray-600 mb-1">Department</label>
                  <select value={form.department_id} onChange={e=>setForm(f=>({...f,department_id:e.target.value}))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    {departments.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={()=>setShowModal(false)} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
              <button onClick={handleSave} disabled={!form.amount||!form.department_id}
                className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">Add Expense</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
