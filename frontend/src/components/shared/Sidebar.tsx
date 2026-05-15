"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: "📊", roles: ["ADMIN","MANAGER","CASHIER","VIEWER"] },
  { href: "/dashboard/pos", label: "POS Terminal", icon: "🛒", roles: ["ADMIN","MANAGER","CASHIER"] },
  { href: "/dashboard/inventory", label: "Inventory", icon: "📦", roles: ["ADMIN","MANAGER"] },
  { href: "/dashboard/invoices", label: "Invoices", icon: "🧾", roles: ["ADMIN","MANAGER"] },
  { href: "/dashboard/customers", label: "Customers", icon: "👥", roles: ["ADMIN","MANAGER"] },
  { href: "/dashboard/restaurant", label: "Restaurant", icon: "🍽️", roles: ["ADMIN","MANAGER","CASHIER"] },
  { href: "/dashboard/suppliers", label: "Suppliers", icon: "🚚", roles: ["ADMIN","MANAGER"] },
  { href: "/dashboard/expenses", label: "Expenses", icon: "💸", roles: ["ADMIN","MANAGER"] },
  { href: "/dashboard/reports", label: "Reports", icon: "📈", roles: ["ADMIN","MANAGER","VIEWER"] },
  { href: "/dashboard/settings", label: "Settings", icon: "⚙️", roles: ["ADMIN"] },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const role = user?.role || "VIEWER";

  return (
    <aside className="fixed left-0 top-0 h-full w-60 bg-gray-900 text-white flex flex-col z-40">
      <div className="px-5 py-4 border-b border-gray-700">
        <h1 className="text-lg font-bold text-white">BillingPro</h1>
        <p className="text-xs text-gray-400 mt-0.5">FastAPI + Next.js</p>
      </div>

      <nav className="flex-1 overflow-y-auto scrollbar-thin py-3">
        {NAV.filter(item => item.roles.includes(role)).map(item => {
          const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href}
              className={`flex items-center gap-3 px-5 py-2.5 text-sm transition-colors ${active ? "bg-blue-600 text-white" : "text-gray-300 hover:bg-gray-800 hover:text-white"}`}>
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="px-5 py-4 border-t border-gray-700">
        <p className="text-xs text-gray-400">Signed in as</p>
        <p className="text-sm font-medium text-white truncate">{user?.name}</p>
        <span className="inline-block mt-1 px-2 py-0.5 bg-blue-700 text-xs rounded text-white">{role}</span>
        <button onClick={logout}
          className="block mt-3 text-xs text-gray-400 hover:text-red-400 transition-colors">
          Sign out →
        </button>
      </div>
    </aside>
  );
}
