import { useEffect, useState } from "react";
import AdminSidebar from "../../components/admin/AdminSidebar";
import { Mail, Download, Search, RefreshCw, Calendar } from "lucide-react";
import { apiFetch } from "../../services/apiClient";

function NewsletterSubscribers() {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchSubscribers();
  }, []);

  const fetchSubscribers = async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/api/newsletter/subscribers");
      if (!res.ok) throw new Error("Failed to load subscribers");
      const data = await res.json();
      setSubscribers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch subscribers:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadExcel = () => {
    if (subscribers.length === 0) {
      alert("No data available to download.");
      return;
    }

    const dataToExport = subscribers.map((sub, index) => ({
      "S.No": index + 1,
      "Email Address": sub.email,
      "Subscribed At": new Date(sub.subscribed_at).toLocaleString(),
    }));

    // Build CSV content (opens correctly in Excel)
    const headers = Object.keys(dataToExport[0]);
    const csvRows = [
      headers.join(","),
      ...dataToExport.map((row) =>
        headers.map((h) => `"${String(row[h]).replace(/"/g, '""')}"`).join(",")
      ),
    ];
    const csvContent = "\uFEFF" + csvRows.join("\n"); // BOM for Excel UTF-8

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Newsletter_Subscribers.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredSubscribers = subscribers.filter(sub =>
    sub.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc" }}>
      <AdminSidebar />
      <div style={{ flex: 1, padding: "30px 40px" }}>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px" }}>
          <div>
            <h1 style={{ fontSize: "28px", fontWeight: "700", color: "#1e293b", margin: 0 }}>Newsletter Subscribers</h1>
            <p style={{ color: "#64748b", marginTop: "5px" }}>Manage your audience and export subscriber lists</p>
          </div>
          <div style={{ display: "flex", gap: "12px" }}>
            <button
              onClick={fetchSubscribers}
              style={refreshBtnStyle}
              title="Refresh List"
            >
              <RefreshCw size={18} />
            </button>
            <button
              onClick={handleDownloadExcel}
              style={downloadBtnStyle}
            >
              <Download size={18} />
              <span>Download Excel</span>
            </button>
          </div>
        </div>

        {/* SEARCH BAR */}
        <div style={searchContainer}>
          <Search size={18} color="#94a3b8" />
          <input
            type="text"
            placeholder="Search by email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={searchInput}
          />
          <div style={countBadge}>{filteredSubscribers.length} Subscribers</div>
        </div>

        {/* SUBSCRIBERS TABLE */}
        <div style={tableCard}>
          {loading ? (
            <div style={{ padding: "60px", textAlign: "center" }}>
              <div className="spinner" style={{ margin: "0 auto 15px" }}></div>
              <p style={{ color: "#64748b" }}>Loading subscribers...</p>
            </div>
          ) : (
            <table style={tableStyle}>
              <thead>
                <tr style={headerRowStyle}>
                  <th style={thStyle}>ID</th>
                  <th style={thStyle}>Email Address</th>
                  <th style={thStyle}>Date Subscribed</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubscribers.length === 0 ? (
                  <tr>
                    <td colSpan="3" style={{ padding: "60px", textAlign: "center", color: "#94a3b8" }}>
                      <Mail size={40} style={{ marginBottom: "15px", opacity: 0.3 }} />
                      <p>No subscribers found matching your search.</p>
                    </td>
                  </tr>
                ) : (
                  filteredSubscribers.map((sub) => (
                    <tr key={sub.id} style={trStyle}>
                      <td style={tdStyle}>
                        <span style={{ color: "#94a3b8", fontWeight: "600" }}>#{sub.id}</span>
                      </td>
                      <td style={tdStyle}>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                          <div style={mailIconBox}><Mail size={16} color="#2563eb" /></div>
                          <span style={{ fontWeight: "600", color: "#1e293b" }}>{sub.email}</span>
                        </div>
                      </td>
                      <td style={tdStyle}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#64748b" }}>
                          <Calendar size={14} />
                          {new Date(sub.subscribed_at).toLocaleDateString(undefined, {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

// PREMIUM STYLES
const tableCard = {
  background: "#fff",
  borderRadius: "24px",
  boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.04), 0 4px 6px -2px rgba(0, 0, 0, 0.02)",
  border: "1px solid #f1f5f9",
  overflow: "hidden"
};
const tableStyle = { width: "100%", borderCollapse: "collapse", textAlign: "left" };
const headerRowStyle = { background: "#f8fafc", borderBottom: "1px solid #f1f5f9" };
const thStyle = { padding: "18px 24px", fontSize: "13px", fontWeight: "700", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em" };
const tdStyle = { padding: "20px 24px", fontSize: "14px", borderBottom: "1px solid #f1f5f9" };
const trStyle = { transition: "background 0.2s" };

const mailIconBox = {
  width: "32px",
  height: "32px",
  borderRadius: "8px",
  background: "rgba(37, 99, 235, 0.1)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center"
};

const searchContainer = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  background: "white",
  padding: "12px 20px",
  borderRadius: "16px",
  marginBottom: "24px",
  border: "1px solid #e2e8f0",
  boxShadow: "0 2px 4px rgba(0,0,0,0.02)"
};

const searchInput = {
  flex: 1,
  border: "none",
  outline: "none",
  fontSize: "15px",
  color: "#1e293b"
};

const countBadge = {
  background: "#f1f5f9",
  color: "#475569",
  padding: "6px 14px",
  borderRadius: "100px",
  fontSize: "12px",
  fontWeight: "700"
};

const downloadBtnStyle = {
  background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
  color: "white",
  padding: "12px 20px",
  border: "none",
  borderRadius: "14px",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  gap: "10px",
  fontWeight: "700",
  boxShadow: "0 8px 15px -3px rgba(37, 99, 235, 0.4)",
  transition: "transform 0.2s"
};

const refreshBtnStyle = {
  background: "white",
  color: "#64748b",
  width: "48px",
  height: "48px",
  border: "1px solid #e2e8f0",
  borderRadius: "14px",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  transition: "all 0.2s"
};

export default NewsletterSubscribers;