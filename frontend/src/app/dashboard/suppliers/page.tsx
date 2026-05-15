"use client";
import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import TopBar from "@/components/shared/TopBar";

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterDept, setFilterDept] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editSupplier, setEditSupplier] = useState<any>(null);
  const [form, setForm] = useState({ name:"", phone:"", email:"", address:"", department_id:"" });

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const params: any = {};
    if (filterDept) params.department_id = filterDept;
    const [s,d] = await Promise.all([api.getSuppliers(params), api.getDepartments()]);
    setSuppliers(s); setDepartments(d.filter((x:any)=>x.active)); setLoading(false);
  }, [filterDept]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openEdit = (s: any) => {
    setEditSupplier(s);
    setForm({ name:s.name, phone:s.phone||"", email:s.email||"", address:s.address||"", department_id:s.department_id });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (editSupplier) await api.updateSupplier(editSupplier.id, form);
    else await api.createSupplier(form);
    setShowModal(false); fetchAll();
  };

  return (
    <div>
      <TopBar title="Suppliers" subtitle={`${suppliers.length} suppliers`}
        actions={
          <div className="flex gap-3">
            <select value={filterDept} onChange={e=>setFilterDept(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">All Departments</option>
              {departments.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            <button onClick={()=>{setEditSupplier(null);setForm({name:"",phone:"",email:"",address:"",department_id:departments[0]?.id||""});setShowModal(true);}}
              className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700">+ Add Supplier</button>
          </div>
        }
      />
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? <div className="flex items-center justify-center h-48 text-gray-400"><p className="text-sm">Loading…</p></div> : (
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50 border-b border-gray-200">
              {["Supplier","Phone","Email","Department","Products",""].map(h=>(
                <th key={h} className={`px-5 py-3 text-xs font-semibold text-gray-500 uppercase ${h==="Products"?"text-right":"text-left"}`}>{h}</th>
              ))}
            </tr></thead>
            <tbody className="divide-y divide-gray-50">
              {suppliers.map(s=>(
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3"><p className="font-medium text-gray-900">{s.name}</p>{s.address&&<p className="text-xs text-gray-400">{s.address}</p>}</td>
                  <td className="px-5 py-3 text-gray-600">{s.phone||"—"}</td>
                  <td className="px-5 py-3 text-gray-600">{s.email||"—"}</td>
                  <td className="px-5 py-3 text-gray-600 text-xs">{s.department?.name}</td>
                  <td className="px-5 py-3 text-right text-gray-600">{s.product_count||0}</td>
                  <td className="px-5 py-3"><button onClick={()=>openEdit(s)} className="px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded">Edit</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {!loading&&suppliers.length===0&&<div className="text-center py-12 text-gray-400"><p className="text-3xl mb-2">🚚</p><p>No suppliers found</p></div>}
      </div>
      {showModal&&(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <h3 className="font-semibold text-gray-900 mb-4">{editSupplier?"Edit Supplier":"Add Supplier"}</h3>
            <div className="space-y-3">
              {[{k:"name",l:"Supplier Name *",t:"text"},{k:"phone",l:"Phone",t:"tel"},{k:"email",l:"Email",t:"email"},{k:"address",l:"Address",t:"text"}].map(({k,l,t})=>(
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
              <button onClick={handleSave} className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">{editSupplier?"Save Changes":"Add Supplier"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
