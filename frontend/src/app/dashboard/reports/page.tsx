"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import TopBar from "@/components/shared/TopBar";
import { formatCurrency } from "@/lib/utils";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

const TABS = [
  { id:"summary", label:"Sales Summary" },
  { id:"by-department", label:"By Department" },
  { id:"top-products", label:"Top Products" },
  { id:"tax", label:"Tax Report" },
  { id:"cashier", label:"Cashier Performance" },
  { id:"pnl", label:"Profit & Loss" },
];

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState("summary");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [from, setFrom] = useState(() => { const d=new Date(); d.setDate(1); return d.toISOString().split("T")[0]; });
  const [to, setTo] = useState(() => new Date().toISOString().split("T")[0]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const params: any = { from, to };
      const d = await api.getReport(activeTab, params);
      setData(d);
    } catch(e) { setData(null); }
    setLoading(false);
  };

  useEffect(() => { fetchReport(); }, [activeTab, from, to]);

  const exportExcel = async () => {
    const XLSX = await import("xlsx");
    let rows: any[] = [];
    const filename = `${activeTab}-${from}-${to}`;
    if (activeTab==="summary") rows=[data];
    else if (activeTab==="by-department") rows=data;
    else if (activeTab==="top-products") rows=data.map((d:any)=>({ Product:d.product_name, "Qty Sold":d.total_qty, Revenue:d.total_revenue }));
    else if (activeTab==="tax") rows=data.map((d:any)=>({ Department:d.department, Subtotal:d.subtotal, GST:d.tax_amount, Total:d.total }));
    else if (activeTab==="cashier") rows=data;
    else if (activeTab==="pnl") rows=[data];
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Report");
    XLSX.writeFile(wb, `${filename}.xlsx`);
  };

  return (
    <div>
      <TopBar title="Reports" subtitle="Business analytics"
        actions={
          <div className="flex gap-3 items-center">
            <input type="date" value={from} onChange={e=>setFrom(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <span className="text-gray-400 text-sm">to</span>
            <input type="date" value={to} onChange={e=>setTo(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <button onClick={exportExcel} className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700">📥 Excel</button>
          </div>
        }
      />

      <div className="flex gap-1 mb-5 bg-white rounded-xl border border-gray-200 p-1 shadow-sm overflow-x-auto">
        {TABS.map(tab=>(
          <button key={tab.id} onClick={()=>setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${activeTab===tab.id?"bg-blue-600 text-white":"text-gray-600 hover:bg-gray-100"}`}>
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 min-h-64">
        {loading ? (
          <div className="flex items-center justify-center h-48 text-gray-400">
            <div className="text-center"><div className="animate-spin text-3xl mb-2">📊</div><p className="text-sm">Generating…</p></div>
          </div>
        ) : !data ? null : (
          <>
            {/* SUMMARY */}
            {activeTab==="summary" && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label:"Total Revenue", value:formatCurrency(data.revenue||0), icon:"💰" },
                  { label:"Transactions", value:String(data.transactions||0), icon:"🧾" },
                  { label:"Avg Bill", value:formatCurrency(data.avg_bill||0), icon:"📊" },
                  { label:"GST Collected", value:formatCurrency(data.tax||0), icon:"🏛️" },
                ].map(({label,value,icon})=>(
                  <div key={label} className="bg-gray-50 rounded-xl p-4">
                    <p className="text-2xl mb-1">{icon}</p>
                    <p className="text-xl font-bold text-gray-900">{value}</p>
                    <p className="text-sm text-gray-500">{label}</p>
                  </div>
                ))}
              </div>
            )}

            {/* BY DEPARTMENT */}
            {activeTab==="by-department" && Array.isArray(data) && (
              <div>
                <h3 className="font-semibold text-gray-700 mb-4">Revenue by Department</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="name" tick={{fontSize:12}} />
                    <YAxis tickFormatter={v=>`Rs${(v/1000).toFixed(0)}k`} tick={{fontSize:12}} />
                    <Tooltip formatter={(v:any)=>formatCurrency(v)} />
                    <Legend />
                    <Bar dataKey="revenue" fill="#3b82f6" name="Revenue" radius={[4,4,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
                <div className="mt-4 space-y-2">
                  {data.map((d:any)=>(
                    <div key={d.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium text-gray-800">{d.name}</span>
                      <div className="flex gap-6 text-sm text-gray-500">
                        <span>{d.transactions} transactions</span>
                        <span className="font-semibold text-gray-900">{formatCurrency(d.revenue)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TOP PRODUCTS */}
            {activeTab==="top-products" && Array.isArray(data) && (
              <div>
                <h3 className="font-semibold text-gray-700 mb-4">Top 20 Products by Revenue</h3>
                <table className="w-full text-sm">
                  <thead><tr className="bg-gray-50">
                    {["#","Product","Qty Sold","Revenue"].map(h=>(
                      <th key={h} className={`px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase ${h==="Revenue"||h==="Qty Sold"?"text-right":"text-left"}`}>{h}</th>
                    ))}
                  </tr></thead>
                  <tbody className="divide-y divide-gray-50">
                    {data.map((item:any,idx:number)=>(
                      <tr key={item.product_id} className="hover:bg-gray-50">
                        <td className="px-4 py-2.5 text-gray-400 font-medium">{idx+1}</td>
                        <td className="px-4 py-2.5 font-medium text-gray-900">{item.product_name}</td>
                        <td className="px-4 py-2.5 text-right text-gray-600">{Number(item.total_qty).toFixed(2)}</td>
                        <td className="px-4 py-2.5 text-right font-semibold text-gray-900">{formatCurrency(item.total_revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAX */}
            {activeTab==="tax" && Array.isArray(data) && (
              <div>
                <h3 className="font-semibold text-gray-700 mb-4">GST / Tax Report</h3>
                <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-700">
                    Total GST Collected: <strong>{formatCurrency(data.reduce((s:number,i:any)=>s+i.tax_amount,0))}</strong>
                    &nbsp;on <strong>{formatCurrency(data.reduce((s:number,i:any)=>s+i.total,0))}</strong> revenue
                  </p>
                </div>
                <table className="w-full text-sm">
                  <thead><tr className="bg-gray-50">
                    {["Department","Subtotal","GST","Total"].map(h=>(
                      <th key={h} className={`px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase ${h!=="Department"?"text-right":"text-left"}`}>{h}</th>
                    ))}
                  </tr></thead>
                  <tbody className="divide-y divide-gray-50">
                    {data.map((item:any,idx:number)=>(
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-4 py-2.5 text-gray-600">{item.department}</td>
                        <td className="px-4 py-2.5 text-right text-gray-600">{formatCurrency(item.subtotal)}</td>
                        <td className="px-4 py-2.5 text-right text-orange-600 font-medium">{formatCurrency(item.tax_amount)}</td>
                        <td className="px-4 py-2.5 text-right font-semibold text-gray-900">{formatCurrency(item.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* CASHIER */}
            {activeTab==="cashier" && Array.isArray(data) && (
              <div>
                <h3 className="font-semibold text-gray-700 mb-4">Cashier Performance</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="cashier_name" tick={{fontSize:12}} />
                    <YAxis tickFormatter={v=>`Rs${(v/1000).toFixed(0)}k`} tick={{fontSize:12}} />
                    <Tooltip formatter={(v:any)=>formatCurrency(v)} />
                    <Bar dataKey="revenue" fill="#10b981" name="Revenue" radius={[4,4,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
                <div className="mt-4 space-y-2">
                  {data.map((c:any)=>(
                    <div key={c.cashier_name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium text-gray-800">{c.cashier_name}</span>
                      <div className="flex gap-6 text-sm text-gray-500">
                        <span>{c.transactions} transactions</span>
                        <span className="font-semibold text-gray-900">{formatCurrency(c.revenue)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* P&L */}
            {activeTab==="pnl" && data && (
              <div>
                <h3 className="font-semibold text-gray-700 mb-6">Profit & Loss Statement</h3>
                <div className="max-w-md space-y-2">
                  {[
                    { label:"Total Revenue", value:data.revenue, pos:true, bold:false },
                    { label:"Cost of Goods Sold", value:-data.cogs, pos:false, bold:false },
                    { label:"Gross Profit", value:data.gross_profit, pos:data.gross_profit>=0, bold:true },
                    { label:"Total Expenses", value:-data.total_expenses, pos:false, bold:false },
                    { label:"Net Profit", value:data.net_profit, pos:data.net_profit>=0, bold:true },
                  ].map(({label,value,pos,bold})=>(
                    <div key={label} className={`flex justify-between p-3 rounded-lg ${bold?"bg-gray-100 font-bold":"bg-gray-50"}`}>
                      <span className={`text-sm ${bold?"text-gray-900":"text-gray-600"}`}>{label}</span>
                      <span className={`text-sm font-semibold ${pos?"text-green-700":"text-red-600"}`}>
                        {pos?"+":""}{formatCurrency(Math.abs(value))}
                      </span>
                    </div>
                  ))}
                </div>
                {data.cogs===0&&<p className="mt-4 text-xs text-gray-400">ℹ️ COGS is 0 — add cost prices to products for accurate P&L.</p>}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
