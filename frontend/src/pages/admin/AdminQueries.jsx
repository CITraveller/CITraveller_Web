import { useEffect, useState } from "react";
import AdminSidebar from "../../components/admin/AdminSidebar";
import { FaTrash, FaEnvelope, FaPhone, FaMapMarkerAlt, FaCommentDots, FaCheckCircle, FaClock } from "react-icons/fa";
import { apiFetch } from "../../services/apiClient";

function AdminQueries() {
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchQueries = async () => {
    try {
      const res = await apiFetch("/api/queries");
      if (!res.ok) throw new Error("Failed to load queries");
      const data = await res.json();
      setQueries(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const deleteQuery = async (id) => {
    if (!window.confirm("Delete this query?")) return;
    try {
      const res = await apiFetch(`/api/queries/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete query");
      setQueries(prev => prev.filter(q => q.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const resolveQuery = async (id) => {
    try {
      const res = await apiFetch(`/api/queries/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "resolved" })
      });
      if (!res.ok) throw new Error("Failed to update query");
      setQueries(prev => prev.map(q => q.id === id ? { ...q, status: "resolved" } : q));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchQueries(); }, []);

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc" }}>
      <AdminSidebar />

      <div style={{ flex: 1, padding: "40px" }}>
        {/* HEADER */}
        <div style={{ marginBottom: "32px" }}>
          <h1 style={{ fontSize: "28px", fontWeight: "800", color: "#0f172a", margin: 0 }}>
            Expert Queries
          </h1>
          <p style={{ color: "#64748b", margin: "6px 0 0" }}>
            {queries.length} {queries.length === 1 ? "query" : "queries"} received
          </p>
        </div>

        {loading ? (
          <p style={{ color: "#64748b" }}>Loading...</p>
        ) : queries.length === 0 ? (
          <div style={{
            background: "#fff", borderRadius: "16px", padding: "60px",
            textAlign: "center", border: "1px solid #f1f5f9"
          }}>
            <FaCommentDots style={{ fontSize: "48px", color: "#cbd5e1", marginBottom: "16px" }} />
            <p style={{ color: "#94a3b8", fontSize: "16px" }}>No queries yet</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {queries.map(q => (
              <div key={q.id} style={{
                background: "#fff",
                borderRadius: "16px",
                padding: "24px 28px",
                border: "1px solid #f1f5f9",
                boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: "20px"
              }}>
                <div style={{ flex: 1 }}>
                  {/* Name + Badge */}
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                    <div style={{
                      width: "42px", height: "42px", borderRadius: "50%",
                      background: "#eff6ff", color: "#2563eb",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontWeight: "700", fontSize: "16px"
                    }}>
                      {q.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: "700", color: "#0f172a", fontSize: "16px" }}>{q.name}</div>
                      <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                        {new Date(q.created_at).toLocaleString("en-IN", {
                          day: "numeric", month: "short", year: "numeric",
                          hour: "2-digit", minute: "2-digit"
                        })}
                      </div>
                    </div>
                    <div style={{ marginLeft: "auto", display: "flex", gap: "8px", alignItems: "center" }}>
                      {q.destination && (
                        <span style={{
                          background: "#f8fafc", color: "#64748b", border: "1px solid #e2e8f0",
                          padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "600"
                        }}>
                          <FaMapMarkerAlt style={{ marginRight: "4px" }} />{q.destination}
                        </span>
                      )}
                      
                      {q.status === 'resolved' ? (
                        <span style={{
                          background: "#f0fdf4", color: "#16a34a",
                          padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "600",
                          display: "flex", alignItems: "center", gap: "4px"
                        }}>
                          <FaCheckCircle /> Resolved
                        </span>
                      ) : (
                        <span style={{
                          background: "#fffbeb", color: "#d97706",
                          padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "600",
                          display: "flex", alignItems: "center", gap: "4px"
                        }}>
                          <FaClock /> Pending
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div style={{ display: "flex", gap: "24px", marginBottom: "14px", flexWrap: "wrap" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: "6px", color: "#475569", fontSize: "14px" }}>
                      <FaEnvelope style={{ color: "#94a3b8" }} /> {q.email}
                    </span>
                    {q.phone && (
                      <span style={{ display: "flex", alignItems: "center", gap: "6px", color: "#475569", fontSize: "14px" }}>
                        <FaPhone style={{ color: "#94a3b8" }} /> {q.phone}
                      </span>
                    )}
                  </div>

                  {/* Query */}
                  <div style={{
                    background: "#f8fafc", borderRadius: "10px", padding: "14px 16px",
                    color: "#374151", fontSize: "14px", lineHeight: "1.6",
                    borderLeft: "3px solid #f59e0b"
                  }}>
                    <FaCommentDots style={{ color: "#f59e0b", marginRight: "8px" }} />
                    {q.query}
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: "flex", flexDirection: "column", gap: "10px", flexShrink: 0 }}>
                  {q.status !== 'resolved' && (
                    <button
                      onClick={() => resolveQuery(q.id)}
                      style={{
                        background: "#f0fdf4", border: "1px solid #bbf7d0", color: "#15803d",
                        borderRadius: "10px", padding: "10px 14px", cursor: "pointer",
                        fontSize: "14px", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px"
                      }}
                    >
                      <FaCheckCircle /> Resolve
                    </button>
                  )}
                  <button
                    onClick={() => deleteQuery(q.id)}
                    style={{
                      background: "#fef2f2", border: "1px solid #fee2e2", color: "#ef4444",
                      borderRadius: "10px", padding: "10px 14px", cursor: "pointer",
                      fontSize: "14px", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px"
                    }}
                  >
                    <FaTrash /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminQueries;
