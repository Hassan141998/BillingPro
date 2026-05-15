"use client";
import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import TopBar from "@/components/shared/TopBar";
import Link from "next/link";

const STATUS_STYLES: Record<string,string> = {
  FREE:"bg-green-50 border-green-200 hover:bg-green-100 text-green-800",
  OCCUPIED:"bg-blue-50 border-blue-200 hover:bg-blue-100 text-blue-800",
  BILLING:"bg-orange-50 border-orange-200 hover:bg-orange-100 text-orange-800",
};
const STATUS_ICONS: Record<string,string> = { FREE:"✓", OCCUPIED:"👤", BILLING:"💰" };

export default function RestaurantPage() {
  const [tables, setTables] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [selectedDept, setSelectedDept] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedTable, setSelectedTable] = useState<any>(null);

  const fetchTables = useCallback(async () => {
    const data = await api.getTables(selectedDept||undefined);
    setTables(Array.isArray(data)?data:[]); setLoading(false);
  }, [selectedDept]);

  useEffect(() => {
    api.getDepartments().then(d=>{
      const restaurants = d.filter((x:any)=>x.type==="RESTAURANT"&&x.active);
      setDepartments(restaurants);
      if (restaurants.length>0) setSelectedDept(restaurants[0].id);
    });
  }, []);

  useEffect(() => {
    if (selectedDept) { fetchTables(); }
    const iv = setInterval(fetchTables, 30000);
    return () => clearInterval(iv);
  }, [fetchTables, selectedDept]);

  const openOrder = async () => {
    if (!selectedTable) return;
    if (selectedTable.status==="FREE") {
      await api.openOrder(selectedTable.id);
      fetchTables();
    }
    setSelectedTable(null);
  };

  const updateStatus = async (orderId: string, status: string) => {
    await api.updateOrderStatus(orderId, status);
    fetchTables(); setSelectedTable(null);
  };

  const free = tables.filter(t=>t.status==="FREE").length;
  const occupied = tables.filter(t=>t.status!=="FREE").length;

  return (
    <div>
      <TopBar title="Restaurant" subtitle={`${free} free · ${occupied} occupied`}
        actions={
          <div className="flex gap-3">
            <Link href="/dashboard/restaurant/kitchen" className="px-4 py-2 bg-orange-600 text-white text-sm font-medium rounded-lg hover:bg-orange-700">🍳 Kitchen Display</Link>
            <button onClick={fetchTables} className="px-3 py-2 border border-gray-200 text-gray-600 text-sm rounded-lg hover:bg-gray-50">🔄 Refresh</button>
          </div>
        }
      />

      {departments.length>1&&(
        <div className="flex gap-2 mb-4">
          {departments.map(d=>(
            <button key={d.id} onClick={()=>setSelectedDept(d.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${selectedDept===d.id?"bg-blue-600 text-white border-blue-600":"bg-white text-gray-700 border-gray-200 hover:border-blue-400"}`}>
              {d.name}
            </button>
          ))}
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        {/* Legend */}
        <div className="flex gap-6 mb-6 p-4 bg-gray-50 rounded-lg">
          {[["FREE","bg-green-400"],["OCCUPIED","bg-blue-400"],["BILLING","bg-orange-400"]].map(([s,c])=>(
            <div key={s} className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${c} inline-block`}></span>
              <span className="text-sm text-gray-600">{s} ({tables.filter(t=>t.status===s).length})</span>
            </div>
          ))}
        </div>

        {loading ? <div className="flex items-center justify-center h-48 text-gray-400"><p className="text-sm">Loading tables…</p></div> : (
          <div className="grid grid-cols-5 gap-3">
            {tables.map(table=>(
              <button key={table.id} onClick={()=>setSelectedTable(table)}
                className={`p-4 rounded-xl border-2 transition-all text-left ${STATUS_STYLES[table.status]}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-lg">T{table.table_number}</span>
                  <span className="text-sm">{STATUS_ICONS[table.status]}</span>
                </div>
                <p className="text-xs opacity-70">{table.capacity} seats</p>
                <p className="text-xs font-medium mt-1 capitalize">{table.status.toLowerCase()}</p>
                {table.active_order&&<p className="text-xs mt-1 opacity-60">{table.active_order.status}</p>}
              </button>
            ))}
            {tables.length===0&&(
              <div className="col-span-5 text-center py-16 text-gray-400">
                <p className="text-4xl mb-3">🍽️</p><p>No tables configured</p>
                <p className="text-sm mt-1">Add tables in Settings</p>
              </div>
            )}
          </div>
        )}
      </div>
      <p className="text-xs text-gray-400 mt-3 text-center">🔄 Auto-refreshes every 30 seconds</p>

      {/* Table action modal */}
      {selectedTable&&(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900 text-lg">Table {selectedTable.table_number}</h3>
              <span className={`px-2 py-1 rounded text-xs font-medium ${selectedTable.status==="FREE"?"bg-green-100 text-green-700":selectedTable.status==="OCCUPIED"?"bg-blue-100 text-blue-700":"bg-orange-100 text-orange-700"}`}>
                {selectedTable.status}
              </span>
            </div>
            <p className="text-sm text-gray-500 mb-5">Capacity: {selectedTable.capacity} seats</p>
            <div className="space-y-2">
              {selectedTable.status==="FREE"&&(
                <button onClick={openOrder} className="w-full py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">🍽️ Open Order</button>
              )}
              {selectedTable.status==="OCCUPIED"&&selectedTable.active_order&&(
                <button onClick={()=>updateStatus(selectedTable.active_order.id,"KITCHEN")}
                  className="w-full py-2.5 bg-yellow-500 text-white rounded-lg text-sm font-medium hover:bg-yellow-600">👨‍🍳 Send to Kitchen</button>
              )}
              {selectedTable.status==="BILLING"&&(
                <Link href={`/dashboard/pos?table=${selectedTable.id}`}
                  className="w-full py-2.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 block text-center">💰 Process Payment</Link>
              )}
            </div>
            <button onClick={()=>setSelectedTable(null)} className="w-full mt-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
