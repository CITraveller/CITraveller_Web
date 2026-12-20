import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "../../components/admin/AdminSidebar";
import { Edit, Trash2, Plus, Calendar, MapPin, Eye, Loader2 } from "lucide-react";
import { destinationService } from "../../services/destinationService";
import { packageService } from "../../services/packageService";
import { useDebounce } from "../../hooks/useDebounce";

const spinStyle = document.createElement("style");
spinStyle.textContent = "@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}";
if (!document.head.querySelector("[data-pkg-spin]")) {
  spinStyle.setAttribute("data-pkg-spin", "1");
  document.head.appendChild(spinStyle);
}

const PAGE_SIZE = 20;

function PackageManagement() {
  const [packages, setPackages] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [selectedDestinationId, setSelectedDestinationId] = useState("");
  const [search, setSearch] = useState("");
  const [liveCount, setLiveCount] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const navigate = useNavigate();

  const debouncedSearch = useDebounce(search, 350);

  useEffect(() => {
    destinationService
      .list({ limit: 200 })
      .then(({ data }) => setDestinations(Array.isArray(data) ? data : []))
      .catch(() => setDestinations([]));
  }, []);

  const buildFilters = useCallback(
    () => ({
      search: debouncedSearch,
      ...(selectedDestinationId ? { destinationId: selectedDestinationId } : {}),
    }),
    [debouncedSearch, selectedDestinationId]
  );

  const loadPage = useCallback(
    async (pageNum, reset = false) => {
      setLoading(true);
      try {
        const { data, pagination } = await packageService.listPaginated(
          buildFilters(),
          pageNum,
          PAGE_SIZE
        );
        const rows = Array.isArray(data) ? data : [];
        setPackages((prev) => (reset ? rows : [...prev, ...rows]));
        setHasMore(pagination ? pageNum < pagination.totalPages : false);
        if (pagination?.total !== undefined && reset) {
          setLiveCount(pagination.total);
        }
      } catch (err) {
        console.error("Fetch error:", err);
        if (reset) setPackages([]);
      } finally {
        setLoading(false);
        setInitialLoading(false);
      }
    },
    [buildFilters]
  );

  useEffect(() => {
    setPage(1);
    setPackages([]);
    setInitialLoading(true);
    loadPage(1, true);
  }, [debouncedSearch, selectedDestinationId, loadPage]);

  const loadMore = () => {
    if (loading || !hasMore) return;
    const next = page + 1;
    setPage(next);
    loadPage(next, false);
  };

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this package? This will also delete all associated reviews and bookings."
      )
    ) {
      return;
    }
    try {
      await packageService.remove(id);
      setPackages((prev) => prev.filter((p) => p.id !== id));
      setLiveCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error("Delete request error:", err);
      alert("Error: Network or server is down");
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc" }}>
      <AdminSidebar />
      <div style={{ flex: 1, padding: "30px 40px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
          }}
        >
          <div>
            <h1 style={{ fontSize: "28px", fontWeight: "700", color: "#1e293b", margin: 0 }}>
              Package Management
            </h1>
            <p style={{ color: "#64748b", marginTop: "5px" }}>
              Server-side search across all packages
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/admin/add-package")}
            style={{
              background: "#2563eb",
              color: "white",
              padding: "12px 24px",
              border: "none",
              borderRadius: "10px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontWeight: "600",
              boxShadow: "0 4px 14px 0 rgba(37, 99, 235, 0.39)",
            }}
          >
            <Plus size={20} /> Add New Package
          </button>
        </div>

        <div
          style={{
            marginBottom: "24px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            flexWrap: "wrap",
            gap: "16px",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              flexDirection: "column",
              padding: "20px 40px",
              borderRadius: "16px",
              background: "white",
              boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
              borderLeft: "6px solid #3b82f6",
            }}
          >
            <h3 style={{ margin: 0, fontSize: "32px", fontWeight: "700", color: "#1e293b" }}>
              {liveCount}
            </h3>
            <p style={{ margin: "5px 0 0", color: "#64748b", fontWeight: "500" }}>
              {debouncedSearch || selectedDestinationId ? "Matching packages" : "Live packages"}
            </p>
          </div>

          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <label style={{ fontSize: "14px", fontWeight: "600", color: "#475569" }}>Search</label>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Title, destination, type…"
                style={{
                  padding: "10px 16px",
                  borderRadius: "10px",
                  border: "1px solid #e2e8f0",
                  background: "white",
                  minWidth: "220px",
                }}
              />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <label style={{ fontSize: "14px", fontWeight: "600", color: "#475569" }}>
                Filter by destination
              </label>
              <select
                value={selectedDestinationId}
                onChange={(e) => setSelectedDestinationId(e.target.value)}
                style={{
                  padding: "10px 16px",
                  borderRadius: "10px",
                  border: "1px solid #e2e8f0",
                  background: "white",
                  minWidth: "200px",
                }}
              >
                <option value="">All destinations</option>
                {destinations.map((dest) => (
                  <option key={dest.id} value={dest.id}>
                    {dest.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div
          style={{
            background: "white",
            borderRadius: "16px",
            boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
            overflow: "hidden",
          }}
        >
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
            <thead>
              <tr style={{ background: "#f1f5f9", borderBottom: "1px solid #e2e8f0" }}>
                <th style={thStyle}>Package detail</th>
                <th style={thStyle}>Slug</th>
                <th style={thStyle}>Destination</th>
                <th style={thStyle}>Duration</th>
                <th style={thStyle}>Price</th>
                <th style={{ ...thStyle, textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {initialLoading ? (
                <tr>
                  <td colSpan={6} style={{ padding: "40px", textAlign: "center", color: "#64748b" }}>
                    Loading packages…
                  </td>
                </tr>
              ) : packages.length > 0 ? (
                packages.map((p) => (
                  <tr key={p.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={tdStyle}>
                      <div style={{ fontWeight: "600", color: "#1e293b", fontSize: "16px" }}>{p.title}</div>
                      <div style={{ color: "#94a3b8", fontSize: "12px", marginTop: "4px" }}>ID: #{p.id}</div>
                    </td>
                    <td style={tdStyle}>
                      <code style={{ fontSize: 12 }}>{p.slug || "—"}</code>
                    </td>
                    <td style={tdStyle}>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#475569" }}>
                        <MapPin size={14} color="#64748b" /> {p.destination || "N/A"}
                      </div>
                    </td>
                    <td style={tdStyle}>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#475569" }}>
                        <Calendar size={14} color="#64748b" /> {p.days}D / {p.nights}N
                      </div>
                    </td>
                    <td style={tdStyle}>
                      <div style={{ fontWeight: "600", color: "#0f172a" }}>
                        ₹ {Number(p.price).toLocaleString("en-IN")}
                      </div>
                    </td>
                    <td style={{ ...tdStyle, textAlign: "right" }}>
                      <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                        <button
                          type="button"
                          onClick={() => window.open(`/package/${p.slug || p.id}`, "_blank")}
                          style={actionBtnStyle("#f1f5f9", "#64748b")}
                          title="View"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/admin/edit-package/${p.id}`)}
                          style={actionBtnStyle("#f1f5f9", "#2563eb")}
                          title="Edit"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p.id)}
                          style={actionBtnStyle("#fee2e2", "#ef4444")}
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} style={{ padding: "40px", textAlign: "center", color: "#64748b" }}>
                    No packages found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {hasMore && (
          <div style={{ display: "flex", justifyContent: "center", marginTop: 20 }}>
            <button
              type="button"
              onClick={loadMore}
              disabled={loading}
              style={{
                padding: "10px 24px",
                borderRadius: 10,
                border: "1px solid #e2e8f0",
                background: "#fff",
                cursor: loading ? "wait" : "pointer",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              {loading ? <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> : null}
              Load more
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const thStyle = {
  padding: "16px 24px",
  color: "#475569",
  fontWeight: "600",
  fontSize: "13px",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
};
const tdStyle = { padding: "16px 24px" };
const actionBtnStyle = (bg, color) => ({
  background: bg,
  color,
  width: "36px",
  height: "36px",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
});

export default PackageManagement;
