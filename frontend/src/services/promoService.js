import { apiClient } from "./apiClient";

export const promoService = {
  async listAdmin(filters = {}, page = 1, limit = 20) {
    const params = Object.fromEntries(
      Object.entries({ ...filters, page, limit }).filter(
        ([, v]) => v !== "" && v !== undefined && v !== null
      )
    );
    const response = await apiClient.get("/api/promos/admin/all", { params });
    return response.data;
  },

  async getBySlug(slug) {
    const response = await apiClient.get(`/api/promos/${slug}`);
    return response.data;
  },

  async getById(id) {
    const response = await apiClient.get(`/api/promos/admin/${id}`);
    return response.data;
  },

  async create(formData) {
    const response = await apiClient.post("/api/promos", formData);
    return response.data;
  },

  async update(id, formData) {
    const response = await apiClient.put(`/api/promos/${id}`, formData);
    return response.data;
  },

  async remove(id) {
    const response = await apiClient.delete(`/api/promos/${id}`);
    return response.data;
  },
};
