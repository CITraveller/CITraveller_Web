import { apiClient } from "./apiClient";

export const packageService = {
  async list(filters = {}, page = 1, limit = 12) {
    const params = Object.fromEntries(
      Object.entries({ ...filters, page, limit }).filter(([, value]) => value !== "" && value !== undefined && value !== null)
    );
    const response = await apiClient.get("/api/packages", { params });
    // Support both paginated { data, pagination } and legacy array responses
    return response.data;
  },

  async listPaginated(filters = {}, page = 1, limit = 12) {
    const params = Object.fromEntries(
      Object.entries({ ...filters, page, limit }).filter(([, value]) => value !== "" && value !== undefined && value !== null)
    );
    const response = await apiClient.get("/api/packages", { params });
    const res = response.data;
    if (Array.isArray(res)) return { data: res, pagination: { page, limit, total: res.length, totalPages: 1, hasNext: false, hasPrev: false } };
    return res;
  },

  async listByCategory(type, filters = {}) {
    return this.list({ ...filters, category: type });
  },

  async getById(id) {
    const response = await apiClient.get(`/api/packages/${id}`);
    return response.data;
  },

  async listByDestination(destinationId, page = 1, limit = 12) {
    const response = await apiClient.get(`/api/packages/destination/${destinationId}`, { params: { page, limit } });
    const res = response.data;
    if (Array.isArray(res)) return { data: res, pagination: { page, limit, total: res.length, totalPages: 1, hasNext: false, hasPrev: false } };
    return res;
  },

  async create(formData) {
    const response = await apiClient.post("/api/packages", formData);
    return response.data;
  },

  async update(id, formData) {
    const response = await apiClient.put(`/api/packages/${id}`, formData);
    return response.data;
  },

  async remove(id) {
    const response = await apiClient.delete(`/api/packages/${id}`);
    return response.data;
  },
};
