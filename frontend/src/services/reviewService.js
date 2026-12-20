import { apiClient } from "./apiClient";

export const reviewService = {
  async list(params = {}) {
    const response = await apiClient.get("/api/reviews", { params });
    return response.data;
  },

  async listByPackage(packageId, params = {}) {
    const response = await apiClient.get(`/api/reviews/package/${packageId}`, {
      params,
    });
    return response.data;
  },

  async markHelpful(id, userId) {
    const response = await apiClient.patch(`/api/reviews/${id}/helpful`, {
      userId,
    });
    return response.data;
  },

  async report(id, userId) {
    const response = await apiClient.patch(`/api/reviews/${id}/report`, {
      userId,
    });
    return response.data;
  },
};
