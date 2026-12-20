import { apiClient, apiFetch } from "./apiClient";

export const homeSectionService = {
  async getAll() {
    const response = await apiClient.get("/api/home-sections");
    return response.data;
  },

  async update(sectionKey, payload) {
    const fd = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      if (value !== undefined && value !== null) fd.append(key, value);
    });
    const response = await apiFetch(`/api/home-sections/${sectionKey}`, {
      method: "PUT",
      body: fd,
    });
    if (!response.ok) {
      const json = await response.json().catch(() => ({}));
      throw new Error(json.error || "Home section could not be saved.");
    }
    return response.json();
  },
};
