import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Edit, Trash2, Plus, ExternalLink, Loader2 } from "lucide-react";
import AdminSidebar from "../../components/admin/AdminSidebar";
import { promoService } from "../../services/promoService";
import { useDebounce } from "../../hooks/useDebounce";

const thStyle = {
  padding: "16px 24px",
  color: "#475569",
  fontWeight: 600,
  fontSize: 13,
  textTransform: "uppercase",
  letterSpacing: "0.05em",
};
const tdStyle = { padding: "16px 24px" };

export default function ManagePromos() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);

  const debouncedSearch = useDebounce(search, 350);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data, pagination: pg } = await promoService.listAdmin(
        { search: debouncedSearch, status },
        page,
        20
      );
      setRows(Array.isArray(data) ? data : []);
      setPagination(pg);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, page]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this promo page?")) return;
    try {
      await promoService.remove(id);
      load();
    } catch {
      alert("Could not delete promo page.");
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc" }}>
      <AdminSidebar />
      <div style={{ flex: 1, padding: "30px 40px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: "#1e293b" }}>Promo Pages</h1>
            <p style={{ color: "#64748b", marginTop: 6 }}>Build landing pages for campaigns — not only Bali</p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/admin/promos/create")}
            style={{
              background: "#2563eb",
              color: "#fff",
              padding: "12px 24px",
              border: "none",
              borderRadius: 10,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontWeight: 600,
            }}
          >
            <Plus size={20} /> New Promo Page
          </button>
        </div>

        <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title or slug…"
            style={{ padding: "10px 16px", borderRadius: 10, border: "1px solid #e2e8f0", minWidth: 220 }}
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            style={{ padding: "10px 16px", borderRadius: 10, border: "1px solid #e2e8f0" }}
          >
            <option value="">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        <div style={{ background: "#fff", borderRadius: 16, overflow: "hidden", boxShadow: "0 4px 12px rgb(0 0 0 / 8%)" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f1f5f9", borderBottom: "1px solid #e2e8f0" }}>
                <th style={thStyle}>Title</th>
                <th style={thStyle}>Slug / URL</th>
                <th style={thStyle}>Status</th>
                <th style={{ ...thStyle, textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} style={{ padding: 40, textAlign: "center", color: "#64748b" }}>
                    <Loader2 size={18} style={{ animation: "spin 1s linear infinite", verticalAlign: "middle" }} /> Loading…
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ padding: 40, textAlign: "center", color: "#64748b" }}>
                    No promo pages found
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={tdStyle}>
                      <strong>{row.title}</strong>
                      <div style={{ fontSize: 12, color: "#94a3b8" }}>#{row.id}</div>
                    </td>
                    <td style={tdStyle}>
                      <code>/promos/{row.slug}</code>
                    </td>
                    <td style={tdStyle}>
                      <span
                        style={{
                          padding: "4px 10px",
                          borderRadius: 20,
                          fontSize: 12,
                          fontWeight: 600,
                          background: row.status === "published" ? "#dcfce7" : "#fef3c7",
                          color: row.status === "published" ? "#166534" : "#92400e",
                        }}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td style={{ ...tdStyle, textAlign: "right" }}>
                      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                        {row.status === "published" && (
                          <button
                            type="button"
                            title="View live"
                            onClick={() => window.open(`/promos/${row.slug}`, "_blank")}
                            style={iconBtn("#f1f5f9", "#64748b")}
                          >
                            <ExternalLink size={18} />
                          </button>
                        )}
                        <button
                          type="button"
                          title="Preview"
                          onClick={() => navigate(`/admin/promos/edit/${row.id}`)}
                          style={iconBtn("#f1f5f9", "#2563eb")}
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          type="button"
                          title="Delete"
                          onClick={() => handleDelete(row.id)}
                          style={iconBtn("#fee2e2", "#ef4444")}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {pagination && pagination.totalPages > 1 && (
          <div style={{ display: "flex", justifyContent: "center", gap: 12, marginTop: 20 }}>
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </button>
            <span style={{ alignSelf: "center", color: "#64748b" }}>
              Page {page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={!pagination.hasNext}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function iconBtn(bg, color) {
  return {
    background: bg,
    color,
    width: 36,
    height: 36,
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  };
}
