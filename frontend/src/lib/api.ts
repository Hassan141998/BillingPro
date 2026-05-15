const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("access_token");
}

export function setToken(token: string) {
  localStorage.setItem("access_token", token);
}

export function clearToken() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("current_user");
}

export function getCurrentUser() {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("current_user");
  return raw ? JSON.parse(raw) : null;
}

export function setCurrentUser(user: any) {
  localStorage.setItem("current_user", JSON.stringify(user));
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (res.status === 401) {
    clearToken();
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Request failed");
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: any) => request<T>(path, { method: "POST", body: JSON.stringify(body) }),
  patch: <T>(path: string, body: any) => request<T>(path, { method: "PATCH", body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),

  // Auth
  login: async (email: string, password: string) => {
    const data = await request<{ access_token: string; user: any }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setToken(data.access_token);
    setCurrentUser(data.user);
    return data;
  },

  logout: () => {
    clearToken();
    window.location.href = "/login";
  },

  // Departments
  getDepartments: () => api.get<any[]>("/departments"),
  createDepartment: (data: any) => api.post<any>("/departments", data),
  updateDepartment: (id: string, data: any) => api.patch<any>(`/departments/${id}`, data),
  deleteDepartment: (id: string) => api.delete<any>(`/departments/${id}`),

  // Products
  getProducts: (params?: Record<string, string>) => {
    const q = params ? "?" + new URLSearchParams(params).toString() : "";
    return api.get<any[]>(`/products${q}`);
  },
  createProduct: (data: any) => api.post<any>("/products", data),
  updateProduct: (id: string, data: any) => api.patch<any>(`/products/${id}`, data),
  deleteProduct: (id: string) => api.delete<any>(`/products/${id}`),

  // POS
  processSale: (data: any) => api.post<any>("/pos", data),

  // Invoices
  getInvoices: (params?: Record<string, string>) => {
    const q = params ? "?" + new URLSearchParams(params).toString() : "";
    return api.get<any>(`/invoices${q}`);
  },
  cancelInvoice: (id: string, reason?: string) => api.patch<any>(`/invoices/${id}/cancel`, { reason }),

  // Customers
  getCustomers: (params?: Record<string, string>) => {
    const q = params ? "?" + new URLSearchParams(params).toString() : "";
    return api.get<any[]>(`/customers${q}`);
  },
  createCustomer: (data: any) => api.post<any>("/customers", data),
  updateCustomer: (id: string, data: any) => api.patch<any>(`/customers/${id}`, data),

  // Suppliers
  getSuppliers: (params?: Record<string, string>) => {
    const q = params ? "?" + new URLSearchParams(params).toString() : "";
    return api.get<any[]>(`/suppliers${q}`);
  },
  createSupplier: (data: any) => api.post<any>("/suppliers", data),
  updateSupplier: (id: string, data: any) => api.patch<any>(`/suppliers/${id}`, data),

  // Expenses
  getExpenses: (params?: Record<string, string>) => {
    const q = params ? "?" + new URLSearchParams(params).toString() : "";
    return api.get<any[]>(`/expenses${q}`);
  },
  createExpense: (data: any) => api.post<any>("/expenses", data),

  // Users
  getUsers: () => api.get<any[]>("/users"),
  createUser: (data: any) => api.post<any>("/users", data),
  updateUser: (id: string, data: any) => api.patch<any>(`/users/${id}`, data),

  // Reports
  getReport: (type: string, params?: Record<string, string>) => {
    const q = params ? "?" + new URLSearchParams(params).toString() : "";
    return api.get<any>(`/reports/${type}${q}`);
  },

  // Restaurant
  getTables: (departmentId?: string) => {
    const q = departmentId ? `?department_id=${departmentId}` : "";
    return api.get<any[]>(`/restaurant/tables${q}`);
  },
  getKitchenOrders: () => api.get<any[]>("/restaurant/kitchen"),
  openOrder: (tableId: string) => api.post<any>("/restaurant/open-order", { table_id: tableId }),
  updateOrderStatus: (orderId: string, status: string) =>
    api.patch<any>("/restaurant/order-status", { order_id: orderId, status }),

  // Stock
  adjustStock: (data: any) => api.post<any>("/stock-movements", data),

  // Receipt PDF URL
  receiptUrl: (invoiceId: string) => `${API_BASE}/receipt/${invoiceId}?token=${getToken()}`,
};
