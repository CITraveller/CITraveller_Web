import { useEffect, useState } from "react";
import AdminSidebar from "../../components/admin/AdminSidebar";
import { Search, Phone, Mail, MapPin, Users, Calendar, Trash2, RefreshCw } from "lucide-react";
import { apiFetch } from "../../services/apiClient";

const STATUS_CONFIG = {
  new:       { label: "New",       color: "#0ea5e9", bg: "#e0f2fe" },
  contacted: { label: "Contacted", color: "#f59e0b", bg: "#fef3c7" },
  converted: { label: "Converted", color: "#22c55e", bg: "#dcfce7" },
  closed:    { label: "Closed",    color: "#94a3b8", bg: "#f1f5f9" },
};

const NEXT_STATUS = {
  new: "contacted",
  contacted: "converted",
  converted: "closed",
  closed: "new",
};

const NEXT_LABEL = {
  new: "Mark Contacted",
  contacted: "Mark Converted",
  converted: "Mark Closed",
  closed: "Reopen",
};

function AdminInquiries() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [stats, setStats] = useState({ total: 0, new_leads: 0, contacted: 0, converted: 0 });

  const fetchInquiries = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (filterStatus !== "all") params.append("status", filterStatus);
      const res = await apiFetch(`/api/inquiries?${params}`);
      if (!res.ok) throw new Error("Failed to load inquiries");
      const data = await res.json();
      setInquiries(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await apiFetch("/api/inquiries/stats");
      if (!res.ok) throw new Error("Failed to load inquiry stats");
      const data = await res.json();
      setStats(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchInquiries();
    fetchStats();
  }, [filterStatus]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchInquiries();
  };

  const updateStatus = async (id, status) => {
    try {
      const res = await apiFetch(`/api/inquiries/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update inquiry");
      fetchInquiries();
      fetchStats();
    } catch (e) {
      console.error(e);
    }
  };

  const deleteInquiry = async (id) => {
    if (!window.confirm("Delete this inquiry?")) return;
    try {
      const res = await apiFetch(`/api/inquiries/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete inquiry");
      fetchInquiries();
      fetchStats();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc" }}>
      <AdminSidebar />

      <div style={{ flex: 1, padding: "32px", overflowX: "auto" }}>
        {/* Header */}
        <div style={{ marginBottom: "28px" }}>
          <h1 style={{ fontSize: "26px", fontWeight: "800", color: "#0f172a", margin: 0 }}>Inquiries & Leads</h1>
          <p style={{ color: "#64748b", margin: "4px 0 0", fontSize: "14px" }}>Manage all customer inquiries and track conversion</p>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "16px", marginBottom: "28px" }}>
          {[
            { label: "Total Leads", value: stats.total, color: "#6366f1", bg: "#eef2ff" },
            { label: "New",         value: stats.new_leads, color: "#0ea5e9", bg: "#e0f2fe" },
            { label: "Contacted",   value: stats.contacted, color: "#f59e0b", bg: "#fef3c7" },
            { label: "Converted",   value: stats.converted, color: "#22c55e", bg: "#dcfce7" },
          ].map(s => (
            <div key={s.label} style={{ background: "#fff", borderRadius: "14px", padding: "18px 20px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", borderLeft: `4px solid ${s.color}` }}>
              <div style={{ fontSize: "11px", fontWeight: "700", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "6px" }}>{s.label}</div>
              <div style={{ fontSize: "28px", fontWeight: "800", color: s.color }}>{s.value || 0}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div style={{ display: "flex", gap: "12px", marginBottom: "20px", flexWrap: "wrap", alignItems: "center" }}>
          <form onSubmit={handleSearch} style={{ display: "flex", gap: "8px", flex: 1, minWidth: "240px" }}>
            <div style={{ position: "relative", flex: 1 }}>
              <Search size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by name or phone..."
                style={{ width: "100%", padding: "10px 12px 10px 36px", border: "1px solid #e2e8f0", borderRadius: "10px", fontSize: "14px", boxSizing: "border-box", outline: "none" }}
              />
            </div>
            <button type="submit" style={{ padding: "10px 18px", background: "#0ea5e9", color: "#fff", border: "none", borderRadius: "10px", fontWeight: "700", fontSize: "14px", cursor: "pointer" }}>
              Search
            </button>
          </form>

          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            {["all", "new", "contacted", "converted", "closed"].map(s => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                style={{
                  padding: "8px 14px",
                  borderRadius: "8px",
                  border: "1px solid",
                  borderColor: filterStatus === s ? "#0ea5e9" : "#e2e8f0",
                  background: filterStatus === s ? "#0ea5e9" : "#fff",
                  color: filterStatus === s ? "#fff" : "#475569",
                  fontWeight: "600",
                  fontSize: "13px",
                  cursor: "pointer",
                  textTransform: "capitalize",
                }}
              >
                {s === "all" ? "All" : STATUS_CONFIG[s]?.label}
              </button>
            ))}
          </div>

          <button onClick={() => { fetchInquiries(); fetchStats(); }} style={{ padding: "10px", border: "1px solid #e2e8f0", background: "#fff", borderRadius: "10px", cursor: "pointer", color: "#64748b" }}>
            <RefreshCw size={16} />
          </button>
        </div>

        {/* Table */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "60px", color: "#94a3b8" }}>Loading inquiries...</div>
        ) : inquiries.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px", background: "#fff", borderRadius: "16px", color: "#94a3b8" }}>
            <div style={{ fontSize: "40px", marginBottom: "12px" }}>📭</div>
            <p style={{ fontWeight: "600", fontSize: "16px" }}>No inquiries found</p>
          </div>
        ) : (
          <div style={{ background: "#fff", borderRadius: "16px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", overflow: "hidden" }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                    {["Lead", "Contact", "Trip Details", "Budget", "Status", "Date", "Actions"].map(h => (
                      <th key={h} style={{ padding: "14px 16px", textAlign: "left", fontWeight: "700", color: "#475569", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.05em", whiteSpace: "nowrap" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {inquiries.map((inq, i) => {
                    const sc = STATUS_CONFIG[inq.status] || STATUS_CONFIG.new;
                    const isDealBannerLead = String(inq.message || "").toLowerCase().includes("captured from deals banner");
                    return (
                      <tr key={inq.id} style={{ borderBottom: "1px solid #f1f5f9", background: i % 2 === 0 ? "#fff" : "#fafafa" }}>
                        {/* Lead */}
                        <td style={{ padding: "14px 16px" }}>
                          <div style={{ fontWeight: "700", color: "#0f172a" }}>{inq.name}</div>
                          {inq.package_title && (
                            <div style={{ fontSize: "12px", color: "#0ea5e9", marginTop: "3px" }}>📦 {inq.package_title}</div>
                          )}
                          {inq.destination && !inq.package_title && (
                            <div style={{ fontSize: "12px", color: "#64748b", marginTop: "3px", display: "flex", alignItems: "center", gap: "4px" }}>
                              <MapPin size={11} /> {inq.destination}
                            </div>
                          )}
                          {isDealBannerLead && (
                            <div style={{ display: "inline-flex", marginTop: "6px", padding: "3px 8px", borderRadius: "999px", background: "#fff7ed", color: "#ea580c", fontSize: "11px", fontWeight: 800 }}>
                              Captured from Deals banner
                            </div>
                          )}
                        </td>

                        {/* Contact */}
                        <td style={{ padding: "14px 16px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#0f172a", fontWeight: "600" }}>
                            <Phone size={13} color="#22c55e" />
                            <a href={`tel:${inq.phone}`} style={{ color: "#0f172a", textDecoration: "none" }}>{inq.phone}</a>
                          </div>
                          {inq.email && (
                            <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "4px", color: "#64748b", fontSize: "12px" }}>
                              <Mail size={11} /> {inq.email}
                            </div>
                          )}
                        </td>

                        {/* Trip Details */}
                        <td style={{ padding: "14px 16px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#475569" }}>
                            <Users size={13} /> {inq.travellers} {inq.travellers == 1 ? "person" : "people"}
                          </div>
                          {inq.travel_date && (
                            <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "#94a3b8", marginTop: "4px" }}>
                              <Calendar size={11} /> {inq.travel_date}
                            </div>
                          )}
                          {inq.message && (
                            <div style={{ fontSize: "12px", color: "#94a3b8", marginTop: "4px", maxWidth: "180px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={inq.message}>
                              💬 {inq.message}
                            </div>
                          )}
                        </td>

                        {/* Budget */}
                        <td style={{ padding: "14px 16px", fontSize: "13px", color: "#475569" }}>
                          {inq.budget || <span style={{ color: "#cbd5e1" }}>—</span>}
                        </td>

                        {/* Status */}
                        <td style={{ padding: "14px 16px" }}>
                          <span style={{ display: "inline-block", padding: "4px 10px", borderRadius: "6px", background: sc.bg, color: sc.color, fontWeight: "700", fontSize: "12px" }}>
                            {sc.label}
                          </span>
                        </td>

                        {/* Date */}
                        <td style={{ padding: "14px 16px", fontSize: "12px", color: "#94a3b8", whiteSpace: "nowrap" }}>
                          {new Date(inq.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </td>

                        {/* Actions */}
                        <td style={{ padding: "14px 16px" }}>
                          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                            <button
                              onClick={() => updateStatus(inq.id, NEXT_STATUS[inq.status])}
                              style={{ padding: "6px 10px", background: sc.bg, color: sc.color, border: "none", borderRadius: "7px", fontSize: "12px", fontWeight: "700", cursor: "pointer", whiteSpace: "nowrap" }}
                            >
                              {NEXT_LABEL[inq.status]}
                            </button>
                            <button
                              onClick={() => deleteInquiry(inq.id)}
                              style={{ padding: "6px 8px", background: "#fee2e2", color: "#ef4444", border: "none", borderRadius: "7px", cursor: "pointer", display: "flex", alignItems: "center" }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminInquiries;
