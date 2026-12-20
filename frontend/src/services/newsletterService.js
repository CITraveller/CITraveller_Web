import { apiClient } from "./apiClient";

export const newsletterService = {
  async subscribe(email) {
    const response = await apiClient.post("/api/newsletter/subscribe", { email });
    return response.data;
  },
};
