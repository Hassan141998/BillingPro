"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import TopBar from "@/components/shared/TopBar";

type DeptType = "MEDICAL" | "UTILITY" | "RESTAURANT";
const ICONS: Record<DeptType, string> = { MEDICAL: "💊", UTILITY: "🛒", RESTAURANT: "🍽️" };
const LABELS: Record<DeptType, string> = { MEDICAL: "Medical Store", UTILITY: "Grocery / Utility", RESTAURANT: "Restaurant" };

export default function SettingsPage() {
  const [tab, setTab] = useState<"departments"|"users">("departments");
  const [departments, setDepartments] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDeptModal, setShowDeptModal] = useState(false);
  const [editDept, setEditDept] = useState<any>(null);
  const [deptForm, setDeptForm] = useState({ name: "", type: "MEDICAL" as DeptType, tax_rate: "17" });
  const [deptSaving, setDeptSaving] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [editUser, setEditUser] = useState<any>(null);
  const [userForm, setUserForm] = useState({ name: "", email: "", password: "", role: "CASHIER", department_id: "" });
  const [userSaving, setUserSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  const fetchDepts = useCallback(async () => {
    setLoading(true);
    const d = await api.getDepartments();
    setDepartments(d); setLoading(false);
  }, []);

  const fetchUsers = useCallback(async () => {
    const u = await api.getUsers();
    setUsers(u);
  }, []);

  useEffect(() => { fetchDepts(); }, [fetchDepts]);
  useEffect(() => { if (tab === "users") fetchUsers(); }, [tab, fetchUsers]);

  const saveDept = async () => {
    setDeptSaving(true);
    const payload = { name: deptForm.name, type: deptForm.type, tax_rate: parseFloat(deptForm.tax_rate) || 17 };
    try {
      if (editDept) await api.updateDepartment(editDept.id, payload);
      else await api.createDepartment(payload);
      setShowDeptModal(false); fetchDepts();
    } catch (e: any) { alert(e.message); }
    finally { setDeptSaving(false); }
  };

  const deleteDept = async (id: string) => {
    const res = await api.deleteDepartment(id);
    setMsg(res.message || "Done"); setDeleteId(null); fetchDepts();
    setTimeout(() => setMsg(""), 3000);
  };

  const saveUser = async () => {
    setUserSaving(true);
    const payload: any = { name: userForm.name, email: userForm.email, role: userForm.role, department_id: userForm.department_id || null };
    if (userForm.password) payload.password = userForm.password;
    try {
      if (editUser) await api.updateUser(editUser.id, payload);
      else await api.createUser(payload);
      setShowUserModal(false); fetchUsers();
    } catch (e: any) { alert(e.message); }
    finally { setUserSaving(false); }
  };

  return (
    <div>
      <TopBar title="Settings" subtitle="Admin only — system configuration" />

      {msg && <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">✓ {msg}</div>}

      <div className="flex gap-1 mb-5 bg-white rounded-xl border border-gray-200 p-1 shadow-sm w-fit">
        {(["departments","users"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${tab === t ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}>
            {t === "departments" ? "🏪 Departments" : "👤 Users"}
          </button>
        ))}
      </div>

      {/* Departments */}
      {tab === "departments" && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500">Add, rename, or delete departments. Each has its own products and tax rate.</p>
            <button onClick={() => { setEditDept(null); setDeptForm({ name: "", type: "MEDICAL", tax_rate: "17" }); setShowDeptModal(true); }}
              className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700">
              + Add Department
            </button>
          </div>
          {loading ? <p className="text-center text-gray-400 py-12">Loading…</p> : (
            <div className="grid gap-4">
              {departments.map(dept => (
                <div key={dept.id} className={`bg-white rounded-xl border shadow-sm p-5 ${dept.active ? "border-gray-200" : "border-gray-100 opacity-60"}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{ICONS[dept.type as DeptType]}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-gray-900 text-lg">{dept.name}</h3>
                          {!dept.active && <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs rounded-full">Inactive</span>}
                        </div>
                        <p className="text-sm text-gray-500">{LABELS[dept.type as DeptType]}</p>
                        <div className="flex gap-4 mt-1 text-xs text-gray-400">
                          <span>GST: <strong className="text-gray-700">{dept.tax_rate}%</strong></span>
                          {dept.counts && <>
                            <span>{dept.counts.products} products</span>
                            <span>{dept.counts.users} users</span>
                            <span>{dept.counts.invoices} invoices</span>
                          </>}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => api.updateDepartment(dept.id, { active: !dept.active }).then(fetchDepts)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${dept.active ? "border-gray-200 text-gray-600 hover:bg-gray-50" : "border-green-200 text-green-700 bg-green-50"}`}>
                        {dept.active ? "Deactivate" : "Activate"}
                      </button>
                      <button onClick={() => { setEditDept(dept); setDeptForm({ name: dept.name, type: dept.type, tax_rate: dept.tax_rate.toString() }); setShowDeptModal(true); }}
                        className="px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50">✏️ Edit</button>
                      <button onClick={() => setDeleteId(dept.id)}
                        className="px-3 py-1.5 text-xs font-medium rounded-lg border border-red-200 text-red-600 hover:bg-red-50">🗑️ Delete</button>
                    </div>
                  </div>
                </div>
              ))}
              {departments.length === 0 && (
                <div className="text-center py-16 text-gray-400 bg-white rounded-xl border border-gray-200">
                  <p className="text-4xl mb-3">🏪</p>
                  <p className="font-medium text-gray-600">No departments yet</p>
                  <button onClick={() => { setEditDept(null); setShowDeptModal(true); }}
                    className="mt-4 px-5 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700">
                    + Add First Department
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Users */}
      {tab === "users" && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500">Manage staff accounts and roles.</p>
            <button onClick={() => { setEditUser(null); setUserForm({ name: "", email: "", password: "", role: "CASHIER", department_id: departments[0]?.id || "" }); setShowUserModal(true); }}
              className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700">+ Add User</button>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  {["User","Role","Department","Status",""].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3"><p className="font-medium text-gray-900">{u.name}</p><p className="text-xs text-gray-400">{u.email}</p></td>
                    <td className="px-5 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${u.role === "ADMIN" ? "bg-purple-100 text-purple-700" : u.role === "MANAGER" ? "bg-blue-100 text-blue-700" : u.role === "CASHIER" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-gray-500 text-xs">{u.department?.name || "All"}</td>
                    <td className="px-5 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${u.active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>{u.active ? "Active" : "Inactive"}</span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => { setEditUser(u); setUserForm({ name: u.name, email: u.email, password: "", role: u.role, department_id: u.department_id || "" }); setShowUserModal(true); }}
                          className="px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded">Edit</button>
                        <button onClick={() => api.updateUser(u.id, { active: !u.active }).then(fetchUsers)}
                          className={`px-2 py-1 text-xs rounded ${u.active ? "text-red-500 hover:bg-red-50" : "text-green-600 hover:bg-green-50"}`}>
                          {u.active ? "Deactivate" : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && <div className="text-center py-12 text-gray-400"><p className="text-3xl mb-2">👤</p><p>No users found</p></div>}
          </div>
        </div>
      )}

      {/* Dept Modal */}
      {showDeptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <h3 className="font-semibold text-gray-900 mb-5 text-lg">{editDept ? "Edit Department" : "Add Department"}</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Department Name *</label>
                <input type="text" value={deptForm.name} onChange={e => setDeptForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Main Medical Store"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Department Type *</label>
                <div className="grid grid-cols-3 gap-2">
                  {(["MEDICAL","UTILITY","RESTAURANT"] as DeptType[]).map(type => (
                    <button key={type} type="button" onClick={() => setDeptForm(f => ({ ...f, type }))}
                      className={`py-3 rounded-xl border-2 text-center transition-all ${deptForm.type === type ? "border-blue-600 bg-blue-50" : "border-gray-200 hover:border-gray-300"}`}>
                      <div className="text-2xl mb-1">{ICONS[type]}</div>
                      <div className="text-xs font-medium text-gray-700">{type === "MEDICAL" ? "Medical" : type === "UTILITY" ? "Grocery" : "Restaurant"}</div>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">GST / Tax Rate (%)</label>
                <input type="number" min="0" max="100" step="0.5" value={deptForm.tax_rate}
                  onChange={e => setDeptForm(f => ({ ...f, tax_rate: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <p className="text-xs text-gray-400 mt-1">Standard Pakistan GST is 17%</p>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowDeptModal(false)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
              <button onClick={saveDept} disabled={!deptForm.name.trim() || deptSaving}
                className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
                {deptSaving ? "Saving…" : editDept ? "Save Changes" : "Add Department"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-2">Delete Department?</h3>
            <p className="text-sm text-gray-500 mb-5">If it has invoices, it will be deactivated instead to preserve history.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
              <button onClick={() => deleteDept(deleteId)} className="flex-1 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* User Modal */}
      {showUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <h3 className="font-semibold text-gray-900 mb-4">{editUser ? "Edit User" : "Add User"}</h3>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Full Name *</label>
                  <input type="text" value={userForm.name} onChange={e => setUserForm(f => ({ ...f, name: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Email *</label>
                  <input type="email" value={userForm.email} onChange={e => setUserForm(f => ({ ...f, email: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Password {editUser ? "(blank = keep)" : "*"}</label>
                <input type="password" value={userForm.password} onChange={e => setUserForm(f => ({ ...f, password: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Role</label>
                  <select value={userForm.role} onChange={e => setUserForm(f => ({ ...f, role: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    {["ADMIN","MANAGER","CASHIER","VIEWER"].map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Department</label>
                  <select value={userForm.department_id} onChange={e => setUserForm(f => ({ ...f, department_id: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="">All Departments</option>
                    {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowUserModal(false)} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
              <button onClick={saveUser} disabled={!userForm.name || !userForm.email || userSaving}
                className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
                {userSaving ? "Saving…" : editUser ? "Save Changes" : "Add User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
