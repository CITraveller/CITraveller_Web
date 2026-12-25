import { API_BASE_URL } from "../app/config";

const TOKEN_KEY = "citraveller_admin_token";
const ROLE_KEY  = "citraveller_admin_role";

export const authService = {
  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  },
  getRole() {
    return localStorage.getItem(ROLE_KEY) || null;
  },
  isAuthenticated() {
    return Boolean(localStorage.getItem(TOKEN_KEY));
  },
  isFullAdmin() {
    return this.getRole() === "admin";
  },
  isQuotationAdmin() {
    return this.getRole() === "quotation_admin";
  },
  isCouponManager() {
    return this.getRole() === "coupon_manager";
  },
  setToken(token) {
    if (token) localStorage.setItem(TOKEN_KEY, token);
  },
  setRole(role) {
    if (role) localStorage.setItem(ROLE_KEY, role);
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ROLE_KEY);
  },
  async login(credentials) {
    const response = await fetch(`${API_BASE_URL}/api/admin/login`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || "Login failed. Please check your credentials.");
    }
    this.setToken(data.token);
    this.setRole(data.admin?.role || "admin");
    return data;
  },
  async logout() {
    try {
      await fetch(`${API_BASE_URL}/api/admin/logout`, {
        method: "POST",
        credentials: "include",
        headers: this.getToken() ? { Authorization: `Bearer ${this.getToken()}` } : {},
      });
    } finally {
      this.clear();
    }
  },
  async me() {
    const response = await fetch(`${API_BASE_URL}/api/admin/me`, {
      credentials: "include",
      headers: this.getToken() ? { Authorization: `Bearer ${this.getToken()}` } : {},
    });
    if (!response.ok) throw new Error("Not authenticated");
    const data = await response.json();
    // Refresh role from server on every /me check
    if (data.admin?.role) this.setRole(data.admin.role);
    return data.admin;
  },
};
