import { apiClient } from "./apiClient";

export const categoryService = {
  async list() {
    const response = await apiClient.get("/api/categories");
    return response.data;
  },

  async create(formData) {
    const response = await apiClient.post("/api/categories", formData);
    return response.data;
  },

  async remove(id) {
    const response = await apiClient.delete(`/api/categories/${id}`);
    return response.data;
  },
};
