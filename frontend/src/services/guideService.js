import { apiFetch } from "./apiClient";

export const guideService = {
  async list() {
    const res = await apiFetch("/api/guides");
    if (!res.ok) throw new Error("Failed to load travel guides.");
    const json = await res.json();
    return Array.isArray(json) ? json : json.data || [];
  },

  async listAdmin() {
    const res = await apiFetch("/api/guides/admin/all");
    if (!res.ok) throw new Error("Failed to load travel guides.");
    const json = await res.json();
    return Array.isArray(json) ? json : json.data || [];
  },

  async get(slugOrId) {
    const res = await apiFetch(`/api/guides/${encodeURIComponent(slugOrId)}`);
    if (!res.ok) {
      const err = new Error("Travel guide not found.");
      err.status = res.status;
      throw err;
    }
    return res.json();
  },

  async create(payload) {
    const res = await apiFetch("/api/guides", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || "Could not create travel guide.");
    return json;
  },

  async update(id, payload) {
    const res = await apiFetch(`/api/guides/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || "Could not update travel guide.");
    return json;
  },

  async setPublished(id, isPublished) {
    const res = await apiFetch(`/api/guides/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: Boolean(isPublished) }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || "Could not update publish status.");
    return json;
  },

  async remove(id) {
    const res = await apiFetch(`/api/guides/${id}`, { method: "DELETE" });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || "Could not delete travel guide.");
    return json;
  },

  async uploadImage(file) {
    const fd = new FormData();
    fd.append("image", file);
    const res = await apiFetch("/api/guides/upload-image", {
      method: "POST",
      body: fd,
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.filename) {
      throw new Error(json.error || "Image upload failed.");
    }
    return json;
  },
};
