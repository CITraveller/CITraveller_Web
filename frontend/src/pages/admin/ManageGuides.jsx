import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Compass, Edit, ExternalLink, Plus, Trash2 } from "lucide-react";
import AdminSidebar from "../../components/admin/AdminSidebar";
import { guideService } from "../../services/guideService";
import { uploadUrl } from "../../utils/imageUrl";
import "../../styles/admin/AdminAddPackage.css";
import "../../styles/admin/AdminPromo.css";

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
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const loadGuides = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await guideService.listAdmin();
      setGuides(data);
    } catch (err) {
      setError(err.message || "Could not load travel guides.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGuides();
  }, []);

  const handleDelete = async (guide) => {
    if (!window.confirm(`Delete travel guide "${guide.h1 || guide.title}"?`)) return;
    try {
      await guideService.remove(guide.id);
      setGuides((prev) => prev.filter((g) => g.id !== guide.id));
    } catch (err) {
      setError(err.message || "Could not delete guide.");
    }
  };

  const filtered = guides.filter((g) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      String(g.title || "").toLowerCase().includes(q) ||
      String(g.h1 || "").toLowerCase().includes(q) ||
      String(g.slug || "").toLowerCase().includes(q) ||
      String(g.destinationName || "").toLowerCase().includes(q) ||
      String(g.category || "").toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#F5F0E8" }}>
      <AdminSidebar />
      <div className="aap-root" style={{ flex: 1, overflow: "auto" }}>
        <div className="aap-topbar">
          <div>
            <h1 className="aap-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Compass size={22} /> Travel Guides &amp; SEO Pages
            </h1>
            <p className="aap-section-note" style={{ margin: "4px 0 0" }}>
              Create and edit destination itineraries, trip cost guides, and seasonal travel pages (/guides/:slug).
            </p>
          </div>
          <button
            type="button"
            className="aap-submit-btn"
            onClick={() => navigate("/admin/guides/create")}
          >
            <Plus size={16} /> Create Travel Guide
          </button>
        </div>

        <div className="aap-form" style={{ marginTop: 18 }}>
          {error ? <div className="aap-error">{error}</div> : null}

          <section className="aap-section">
            <div className="destination-admin-section-head" style={{ marginBottom: 16 }}>
              <h3 className="aap-section-title" style={{ margin: 0 }}>
                All Travel Guides ({filtered.length})
              </h3>
              <input
                className="aap-input"
                style={{ maxWidth: 280 }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title, slug, destination..."
              />
            </div>

            {loading ? (
              <p className="aap-section-note">Loading travel guides...</p>
            ) : filtered.length === 0 ? (
              <p className="aap-section-note">
                No travel guides found. Click &ldquo;Create Travel Guide&rdquo; to publish your first guide.
              </p>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
                  gap: 16,
                }}
              >
                {filtered.map((guide) => (
                  <article
                    key={guide.id}
                    className="destination-admin-section"
                    style={{ display: "flex", flexDirection: "column", gap: 10 }}
                  >
                    {guide.coverImage ? (
                      <img
                        src={resolveImg(guide.coverImage)}
                        alt={guide.coverImageAlt || guide.h1 || guide.title}
                        style={{
                          width: "100%",
                          height: 140,
                          objectFit: "cover",
                          borderRadius: 10,
                          border: "1px solid #e2e8f0",
                        }}
                      />
                    ) : null}

                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                      <span
                        style={{
                          padding: "3px 9px",
                          borderRadius: 999,
                          fontSize: 11.5,
                          fontWeight: 700,
                          background: guide.isPublished ? "#dcfce7" : "#f1f5f9",
                          color: guide.isPublished ? "#166534" : "#475569",
                        }}
                      >
                        {guide.isPublished ? "Published" : "Draft"}
                      </span>
                      {guide.category ? (
                        <span
                          style={{
                            padding: "3px 9px",
                            borderRadius: 999,
                            fontSize: 11.5,
                            fontWeight: 600,
                            background: "#fef3c7",
                            color: "#92400e",
                          }}
                        >
                          {guide.category}
                        </span>
                      ) : null}
                      {guide.destinationName ? (
                        <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>
                          • {guide.destinationName}
                        </span>
                      ) : null}
                    </div>

                    <strong style={{ fontSize: 15.5, color: "#0f172a", lineHeight: 1.35 }}>
                      {guide.h1 || guide.title}
                    </strong>

                    <code style={{ fontSize: 12, color: "#475569", wordBreak: "break-all" }}>
                      /guides/{guide.slug}
                    </code>

                    <div className="aap-submit-row" style={{ marginTop: "auto", paddingTop: 6 }}>
                      <Link
                        to={`/admin/guides/edit/${guide.id}`}
                        className="aap-back-btn"
                        style={{ textDecoration: "none" }}
                      >
                        <Edit size={14} /> Edit
                      </Link>
                      <a
                        href={`/guides/${guide.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="aap-back-btn"
                        style={{ textDecoration: "none" }}
                      >
                        <ExternalLink size={14} /> View
                      </a>
                      <button
                        type="button"
                        className="aap-back-btn"
                        onClick={() => handleDelete(guide)}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
