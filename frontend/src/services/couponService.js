import { apiClient } from "./apiClient";

export const couponService = {
  // ── Public ──────────────────────────────────────────────────────────────
  async checkAvailability(packageId) {
    const response = await apiClient.get(`/api/coupons/package/${packageId}`);
    return response.data; // { available: boolean }
  },

  async apply(code, packageId) {
    const response = await apiClient.post("/api/coupons/apply", {
      code,
      package_id: packageId,
    });
    return response.data;
  },

  // ── Admin ───────────────────────────────────────────────────────────────
  async list() {
    const response = await apiClient.get("/api/coupons");
    return response.data;
  },

  async create(payload) {
    const response = await apiClient.post("/api/coupons", payload);
    return response.data;
  },

  async update(id, payload) {
    const response = await apiClient.put(`/api/coupons/${id}`, payload);
    return response.data;
  },

  async remove(id) {
    const response = await apiClient.delete(`/api/coupons/${id}`);
    return response.data;
  },

  async getRedemptions(id) {
    const response = await apiClient.get(`/api/coupons/${id}/redemptions`);
    return response.data;
  },
};
