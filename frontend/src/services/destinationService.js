import { apiClient } from "./apiClient";

const normalize = (res) => {
  // Handle both { data, pagination } and legacy array
  if (Array.isArray(res)) return { data: res, pagination: null };
  return res;
};

export const destinationService = {
  async list(params = {}) {
    const response = await apiClient.get("/api/destinations", { params });
    return normalize(response.data);
  },

  async listDomestic(page = 1, limit = 24) {
    const response = await apiClient.get("/api/destinations", { params: { destinationType: "Domestic", page, limit } });
    return normalize(response.data);
  },

  async listInternational(page = 1, limit = 24) {
    const response = await apiClient.get("/api/destinations", { params: { destinationType: "International", page, limit } });
    return normalize(response.data);
  },

  async popular(params = {}) {
    const response = await apiClient.get("/api/destinations/popular", { params });
    return normalize(response.data);
  },

  async popularDomestic(page = 1, limit = 24) {
    const response = await apiClient.get("/api/destinations/popular", { params: { destinationType: "Domestic", page, limit } });
    return normalize(response.data);
  },

  async popularInternational(page = 1, limit = 24) {
    const response = await apiClient.get("/api/destinations/popular", { params: { destinationType: "International", page, limit } });
    return normalize(response.data);
  },

  async get(identifier) {
    const response = await apiClient.get(`/api/destinations/${identifier}`);
    return response.data;
  },

  async getById(id) {
    return this.get(id);
  },
};
