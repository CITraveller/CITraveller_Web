import { apiClient } from "./apiClient";

export const inquiryService = {
  async create(payload) {
    const response = await apiClient.post("/api/inquiries", payload);
    return response.data;
  },
};
