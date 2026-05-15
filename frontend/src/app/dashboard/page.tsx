"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { formatCurrency, formatDate } from "@/lib/utils";
import DeptBadge from "@/components/shared/DeptBadge";
import Link from "next/link";

export default function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<any>(null);
  const [deptData, setDeptData] = useState<any[]>([]);
  const [recentInvoices, setRecentInvoices] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    Promise.all([
      api.getReport("summary", { from: today, to: today }),
      api.getReport("by-department", { from: today, to: today }),
      api.getInvoices({ limit: "8", page: "1" }),
      api.getProducts(),
    ]).then(([s, d, inv, p]) => {
      setSummary(s);
      setDeptData(d);
      setRecentInvoices(inv.invoices || []);
      setProducts(p);
    }).catch(() => {});
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
  const lowStockCount = products.filter((p: any) => p.stock_qty <= p.reorder_level).length;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Good {greeting}, {user?.name?.split(" ")[0]}! 👋</h1>
        <p className="text-gray-500 text-sm mt-1">{formatDate(new Date())}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Today's Revenue", value: formatCurrency(summary?.revenue || 0), icon: "💰", color: "blue", sub: `${summary?.transactions || 0} transactions` },
          { label: "Avg Bill", value: formatCurrency(summary?.avg_bill || 0), icon: "📊", color: "purple", sub: "per transaction" },
          { label: "GST Collected", value: formatCurrency(summary?.tax || 0), icon: "🏛️", color: "orange", sub: "today" },
          { label: "Low Stock", value: String(lowStockCount), icon: "⚠️", color: lowStockCount > 0 ? "red" : "green", sub: "products need reorder" },
        ].map(({ label, value, icon, color, sub }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl mb-3 ${
              color === "blue" ? "bg-blue-50" : color === "purple" ? "bg-purple-50" : color === "orange" ? "bg-orange-50" : color === "red" ? "bg-red-50" : "bg-green-50"
            }`}>{icon}</div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-sm font-medium text-gray-700 mt-0.5">{label}</p>
            <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
          </div>
        ))}
      </div>

      {/* Dept Revenue */}
      {deptData.length > 0 && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          {deptData.map((d: any) => (
            <div key={d.name} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
              <div className="flex items-center gap-2 mb-2">
                <DeptBadge type={d.type} />
                <span className="text-sm font-medium text-gray-700">{d.name}</span>
              </div>
              <p className="text-xl font-bold text-gray-900">{formatCurrency(d.revenue)}</p>
              <p className="text-xs text-gray-400">{d.transactions} transactions today</p>
            </div>
          ))}
        </div>
      )}

      {/* Recent Invoices */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Recent Transactions</h2>
          <Link href="/dashboard/invoices" className="text-sm text-blue-600 hover:underline">View all →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                {["Invoice", "Department", "Cashier", "Total", "Time"].map(h => (
                  <th key={h} className={`px-6 py-3 text-xs font-semibold text-gray-500 uppercase ${h === "Total" ? "text-right" : "text-left"}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recentInvoices.map((inv: any) => (
                <tr key={inv.id} className="hover:bg-gray-50">
                  <td className="px-6 py-3 font-mono text-xs text-gray-600">{inv.invoice_number}</td>
                  <td className="px-6 py-3"><DeptBadge type={inv.department?.type} /></td>
                  <td className="px-6 py-3 text-gray-600">{inv.cashier?.name}</td>
                  <td className="px-6 py-3 text-right font-semibold text-gray-900">{formatCurrency(inv.total)}</td>
                  <td className="px-6 py-3 text-gray-400 text-xs">{formatDate(inv.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {recentInvoices.length === 0 && (
            <div className="text-center py-10 text-gray-400">
              <p className="text-3xl mb-2">🧾</p>
              <p>No transactions yet today</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
