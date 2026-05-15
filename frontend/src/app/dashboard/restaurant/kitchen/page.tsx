"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/utils";

export default function KitchenPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const data = await api.getKitchenOrders();
      setOrders(Array.isArray(data)?data:[]);
    } catch{}
    setLoading(false);
  };

  useEffect(() => { fetchOrders(); const iv=setInterval(fetchOrders,10000); return ()=>clearInterval(iv); }, []);

  const updateStatus = async (orderId: string, status: string) => {
    await api.updateOrderStatus(orderId, status);
    fetchOrders();
  };

  const kitchen = orders.filter(o=>o.status==="KITCHEN");
  const ready = orders.filter(o=>o.status==="READY");

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-gray-400">
      <div className="text-center"><div className="animate-spin text-4xl mb-3">🍳</div><p>Loading…</p></div>
    </div>
  );

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">👨‍🍳 Kitchen Display</h1>
        <p className="text-sm text-gray-500 mt-0.5">Active orders — mark ready when prepared</p>
      </div>
      <div className="grid grid-cols-2 gap-6">
        {/* In Kitchen */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
            <h2 className="font-semibold text-gray-700">In Kitchen ({kitchen.length})</h2>
          </div>
          <div className="space-y-3">
            {kitchen.map(order=>(
              <div key={order.id} className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="font-bold text-lg text-yellow-800">Table {order.table?.table_number}</span>
                    <p className="text-xs text-yellow-600 mt-0.5">{formatDateTime(order.created_at)}</p>
                  </div>
                  <button onClick={()=>updateStatus(order.id,"READY")}
                    className="px-3 py-1.5 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 font-medium">
                    Mark Ready ✓
                  </button>
                </div>
                <div className="space-y-1">
                  {(order.invoice_items||[]).map((item:any,idx:number)=>(
                    <div key={idx} className="flex items-center gap-2 text-sm">
                      <span className="w-6 h-6 bg-yellow-200 text-yellow-800 rounded-full flex items-center justify-center text-xs font-bold">{item.qty}</span>
                      <span className="text-gray-800">{item.product_name}<span className="text-gray-400 ml-1">({item.unit_label})</span></span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {kitchen.length===0&&(
              <div className="text-center py-10 text-gray-400 bg-gray-50 rounded-xl">
                <p className="text-3xl mb-2">👨‍🍳</p><p className="text-sm">No active kitchen orders</p>
              </div>
            )}
          </div>
        </div>

        {/* Ready */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-3 h-3 rounded-full bg-green-400"></div>
            <h2 className="font-semibold text-gray-700">Ready to Serve ({ready.length})</h2>
          </div>
          <div className="space-y-3">
            {ready.map(order=>(
              <div key={order.id} className="bg-green-50 border border-green-200 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="font-bold text-lg text-green-800">Table {order.table?.table_number}</span>
                    <p className="text-xs text-green-600 mt-0.5">Ready</p>
                  </div>
                  <span className="text-2xl">🔔</span>
                </div>
                <div className="space-y-1">
                  {(order.invoice_items||[]).map((item:any,idx:number)=>(
                    <div key={idx} className="flex items-center gap-2 text-sm">
                      <span className="w-6 h-6 bg-green-200 text-green-800 rounded-full flex items-center justify-center text-xs font-bold">{item.qty}</span>
                      <span className="text-gray-800">{item.product_name}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {ready.length===0&&(
              <div className="text-center py-10 text-gray-400 bg-gray-50 rounded-xl">
                <p className="text-3xl mb-2">🍽️</p><p className="text-sm">No orders ready</p>
              </div>
            )}
          </div>
        </div>

        <div className="col-span-2 text-center">
          <p className="text-xs text-gray-400">🔄 Auto-refreshes every 10 seconds</p>
        </div>
      </div>
    </div>
  );
}
