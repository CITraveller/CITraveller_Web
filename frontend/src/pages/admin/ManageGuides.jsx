import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Compass,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  MapPin,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import AdminSidebar from "../../components/admin/AdminSidebar";
import { guideService } from "../../services/guideService";
import { uploadUrl } from "../../utils/imageUrl";

function resolveImg(src) {
  if (!src) return "";
  if (/^https?:\/\//i.test(src)) return src;
  if (src.startsWith("/uploads/")) return uploadUrl(src.replace(/^\/uploads\//, ""));
  return uploadUrl(src);
}

export default function ManageGuides() {
  const navigate = useNavigate();
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all | published | draft

  const showToast = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 3000);
  };

  const loadGuides = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await guideService.listAdmin();
      setGuides(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Could not load travel guides.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGuides();
  }, []);

  const handleTogglePublish = async (guide) => {
    const nextState = !guide.isPublished;
    setBusyId(guide.id);
    setError("");
    try {
      const updated = await guideService.setPublished(guide.id, nextState);
      setGuides((prev) =>
        prev.map((g) => (g.id === guide.id ? { ...g, ...updated, isPublished: nextState } : g))
      );
      showToast(
        nextState
          ? `"${guide.h1 || guide.title}" is now Published.`
          : `"${guide.h1 || guide.title}" has been Unpublished (saved as Draft).`
      );
    } catch (err) {
      setError(err.message || "Could not update publish status.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (guide) => {
    const name = guide.h1 || guide.title || guide.slug;
    if (
      !window.confirm(
        `Permanently delete "${name}"?\n\nTip: If you only want to hide it from visitors, click "Unpublish" instead.`
      )
    ) {
      return;
    }
    setBusyId(guide.id);
    setError("");
    try {
      await guideService.remove(guide.id);
      setGuides((prev) => prev.filter((g) => g.id !== guide.id));
      showToast(`Deleted "${name}".`);
    } catch (err) {
      setError(err.message || "Could not delete travel guide.");
    } finally {
      setBusyId(null);
    }
  };

  const counts = useMemo(() => {
    const pub = guides.filter((g) => g.isPublished !== false).length;
    return { all: guides.length, published: pub, draft: guides.length - pub };
  }, [guides]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return guides.filter((g) => {
      const isPub = g.isPublished !== false;
      if (statusFilter === "published" && !isPub) return false;
      if (statusFilter === "draft" && isPub) return false;
      if (!q) return true;
      return (
        String(g.title || "").toLowerCase().includes(q) ||
        String(g.h1 || "").toLowerCase().includes(q) ||
        String(g.slug || "").toLowerCase().includes(q) ||
        String(g.destinationName || "").toLowerCase().includes(q) ||
        String(g.category || "").toLowerCase().includes(q)
      );
    });
  }, [guides, search, statusFilter]);

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc", fontFamily: "'Inter', system-ui, sans-serif" }}>
      <AdminSidebar />

      <div style={{ flex: 1, overflowY: "auto", padding: "28px 36px 56px" }}>
        {/* Clean High-Contrast Page Header */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            marginBottom: 24,
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: 16,
            padding: "20px 24px",
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: "#0f172a", display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ width: 38, height: 38, borderRadius: 10, background: "#fef3c7", color: "#b45309", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                <Compass size={20} />
              </span>
              Travel Guides
            </h1>
            <p style={{ margin: "6px 0 0", fontSize: 13.5, color: "#64748b" }}>
              Create, edit, unpublish, or delete your destination itineraries, trip cost guides, and seasonal travel pages.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/admin/guides/create")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "12px 20px",
              borderRadius: 12,
              border: "none",
              background: "linear-gradient(135deg, #FFD700, #FFA500)",
              color: "#0f172a",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: "0 4px 14px rgba(245, 158, 11, 0.28)",
            }}
          >
            <Plus size={17} /> Create Travel Guide
          </button>
        </div>

        {/* Feedback Banners */}
        {error ? (
          <div style={{ marginBottom: 16, padding: "12px 16px", borderRadius: 12, background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", fontSize: 14, fontWeight: 600 }}>
            {error}
          </div>
        ) : null}
        {toast ? (
          <div style={{ marginBottom: 16, padding: "12px 16px", borderRadius: 12, background: "#ecfdf5", border: "1px solid #bbf7d0", color: "#15803d", fontSize: 14, fontWeight: 600 }}>
            {toast}
          </div>
        ) : null}

        {/* Filter Tabs + Search Bar */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 20,
          }}
        >
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {[
              { id: "all", label: `All (${counts.all})` },
              { id: "published", label: `Published (${counts.published})` },
              { id: "draft", label: `Unpublished / Draft (${counts.draft})` },
            ].map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  style={{
                    padding: "8px 14px",
                    borderRadius: 999,
                    border: active ? "1.5px solid #0f172a" : "1px solid #cbd5e1",
                    background: active ? "#0f172a" : "#ffffff",
                    color: active ? "#ffffff" : "#475569",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div style={{ position: "relative", minWidth: 260, flex: "0 1 320px" }}>
            <Search size={16} color="#94a3b8" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, destination, URL..."
              style={{
                width: "100%",
                padding: "10px 14px 10px 38px",
                borderRadius: 12,
                border: "1px solid #cbd5e1",
                background: "#ffffff",
                color: "#0f172a",
                fontSize: 13.5,
                boxSizing: "border-box",
                outline: "none",
              }}
            />
          </div>
        </div>

        {/* Guides Grid */}
        {loading ? (
          <div style={{ padding: 48, textAlign: "center", background: "#fff", borderRadius: 16, border: "1px solid #e2e8f0", color: "#64748b" }}>
            Loading travel guides...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 48, textAlign: "center", background: "#fff", borderRadius: 16, border: "1px solid #e2e8f0" }}>
            <p style={{ margin: "0 0 14px", fontSize: 15, color: "#475569", fontWeight: 600 }}>
              No travel guides match this filter.
            </p>
            <button
              type="button"
              onClick={() => navigate("/admin/guides/create")}
              style={{
                padding: "10px 18px",
                borderRadius: 10,
                border: "none",
                background: "#0f172a",
                color: "#ffffff",
                fontSize: 13.5,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              + Create Your First Travel Guide
            </button>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(330px, 1fr))",
              gap: 20,
            }}
          >
            {filtered.map((guide) => {
              const isPub = guide.isPublished !== false;
              const isBusy = busyId === guide.id;
              return (
                <article
                  key={guide.id}
                  style={{
                    background: "#ffffff",
                    border: "1px solid #e2e8f0",
                    borderRadius: 16,
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                    boxShadow: "0 1px 3px rgba(15, 23, 42, 0.04)",
                    opacity: isPub ? 1 : 0.88,
                  }}
                >
                  {/* Uniform Cover Banner (real photo or clean placeholder) */}
                  <div style={{ position: "relative", height: 156, background: "linear-gradient(135deg, #f1f5f9, #e2e8f0)", overflow: "hidden" }}>
                    {guide.coverImage ? (
                      <img
                        src={resolveImg(guide.coverImage)}
                        alt={guide.coverImageAlt || guide.h1 || guide.title}
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                      />
                    ) : (
                      <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, color: "#64748b" }}>
                        <Compass size={26} color="#94a3b8" />
                        <span style={{ fontSize: 12, fontWeight: 600 }}>No cover photo yet</span>
                      </div>
                    )}

                    {/* Status Badge */}
                    <span
                      style={{
                        position: "absolute",
                        top: 10,
                        left: 10,
                        padding: "4px 10px",
                        borderRadius: 999,
                        fontSize: 11.5,
                        fontWeight: 700,
                        background: isPub ? "#dcfce7" : "#f1f5f9",
                        color: isPub ? "#166534" : "#475569",
                        border: `1px solid ${isPub ? "#bbf7d0" : "#cbd5e1"}`,
                      }}
                    >
                      {isPub ? "● Published" : "○ Unpublished"}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div style={{ padding: "16px 18px 18px", display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                      {guide.category ? (
                        <span style={{ padding: "3px 10px", borderRadius: 999, fontSize: 11.5, fontWeight: 700, background: "#fef3c7", color: "#92400e" }}>
                          {guide.category}
                        </span>
                      ) : null}
                      {guide.destinationName ? (
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 600, color: "#475569" }}>
                          <MapPin size={12} color="#d97706" /> {guide.destinationName}
                        </span>
                      ) : null}
                    </div>

                    <h2 style={{ margin: 0, fontSize: 16.5, fontWeight: 700, color: "#0f172a", lineHeight: 1.38 }}>
                      {guide.h1 || guide.title}
                    </h2>

                    <code style={{ fontSize: 12, color: "#64748b", background: "#f8fafc", padding: "5px 8px", borderRadius: 6, border: "1px solid #f1f5f9", wordBreak: "break-all" }}>
                      /guides/{guide.slug}
                    </code>

                    {/* Action Buttons Row — High Contrast & Clearly Labeled */}
                    <div
                      style={{
                        marginTop: "auto",
                        paddingTop: 12,
                        borderTop: "1px solid #f1f5f9",
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: 8,
                      }}
                    >
                      <Link
                        to={`/admin/guides/edit/${guide.id}`}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 6,
                          padding: "9px 12px",
                          borderRadius: 10,
                          background: "#0f172a",
                          color: "#ffffff",
                          fontSize: 13,
                          fontWeight: 600,
                          textDecoration: "none",
                        }}
                      >
                        <Edit3 size={14} /> Edit Guide
                      </Link>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleTogglePublish(guide)}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 6,
                          padding: "9px 12px",
                          borderRadius: 10,
                          border: isPub ? "1px solid #cbd5e1" : "1px solid #86efac",
                          background: isPub ? "#f8fafc" : "#ecfdf5",
                          color: isPub ? "#334155" : "#15803d",
                          fontSize: 13,
                          fontWeight: 600,
                          cursor: isBusy ? "not-allowed" : "pointer",
                        }}
                      >
                        {isPub ? <EyeOff size={14} /> : <Eye size={14} />}
                        {isBusy ? "Updating..." : isPub ? "Unpublish" : "Publish"}
                      </button>

                      <a
                        href={`/guides/${guide.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 6,
                          padding: "8px 12px",
                          borderRadius: 10,
                          border: "1px solid #cbd5e1",
                          background: "#ffffff",
                          color: "#334155",
                          fontSize: 12.5,
                          fontWeight: 600,
                          textDecoration: "none",
                        }}
                      >
                        <ExternalLink size={13} /> View Live
                      </a>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDelete(guide)}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 6,
                          padding: "8px 12px",
                          borderRadius: 10,
                          border: "1px solid #fecaca",
                          background: "#fef2f2",
                          color: "#b91c1c",
                          fontSize: 12.5,
                          fontWeight: 600,
                          cursor: isBusy ? "not-allowed" : "pointer",
                        }}
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
