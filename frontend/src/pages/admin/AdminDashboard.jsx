import { useEffect, useState } from "react";
import AdminSidebar from "../../components/admin/AdminSidebar";
import { Globe, IndianRupee, TrendingUp, Clock, ChevronRight, ClipboardList, CheckCircle, PhoneCall } from "lucide-react";
import { Link } from "react-router-dom";
import "../../styles/admin/adminDashboard.css";
import { apiFetch } from "../../services/apiClient";

function AdminDashboard() {
  const [totalPackages, setTotalPackages] = useState(0);
  const [recentInquiries, setRecentInquiries] = useState([]);
  const [inquiryStats, setInquiryStats] = useState({ total: 0, new_leads: 0, contacted: 0, converted: 0 });
  const [topPackages, setTopPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [pkgRes, inqRes, statsRes] = await Promise.all([
          apiFetch("/api/packages"),
          apiFetch("/api/inquiries"),
          apiFetch("/api/inquiries/stats"),
        ]);
        if (!pkgRes.ok || !inqRes.ok || !statsRes.ok) {
          throw new Error("Dashboard data request failed");
        }
        const pkgRaw = await pkgRes.json();
        const inqRaw = await inqRes.json();
        const statsData = await statsRes.json();

        // API may return { data, pagination } or a plain array — normalise both
        const pkgData = Array.isArray(pkgRaw) ? pkgRaw : (pkgRaw?.data ?? []);
        const inqData = Array.isArray(inqRaw) ? inqRaw : (inqRaw?.data ?? []);

        setTotalPackages(pkgData.length);
        setRecentInquiries(inqData.slice(0, 6));
        setInquiryStats(statsData);

        // Top packages by review count as proxy
        const sorted = [...pkgData].sort((a, b) => (b.review_count || 0) - (a.review_count || 0)).slice(0, 5);
        setTopPackages(sorted);
      } catch (err) {
        console.error("Dashboard error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const STATUS_COLOR = { new: "#0ea5e9", contacted: "#f59e0b", converted: "#22c55e", closed: "#94a3b8" };
  const STATUS_BG    = { new: "#e0f2fe", contacted: "#fef3c7", converted: "#dcfce7", closed: "#f1f5f9" };

  return (
    <div style={{ display: "flex" }}>
      <AdminSidebar />
      <div className="dashboard-container">
        <header className="dashboard-header">
          <h2>Admin Dashboard</h2>
          <p>Lead Generation Overview</p>
        </header>

        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading dashboard...</p>
          </div>
        ) : (
          <>
            {/* STAT CARDS */}
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon"><Globe size={24} /></div>
                <h3>Total Packages</h3>
                <div className="stat-value">{totalPackages}</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon" style={{ background: "rgba(14,165,233,0.1)", color: "#0ea5e9" }}>
                  <ClipboardList size={24} />
                </div>
                <h3>Total Inquiries</h3>
                <div className="stat-value">{inquiryStats.total || 0}</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon" style={{ background: "rgba(245,158,11,0.1)", color: "#f59e0b" }}>
                  <PhoneCall size={24} />
                </div>
                <h3>New Leads</h3>
                <div className="stat-value">{inquiryStats.new_leads || 0}</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon" style={{ background: "rgba(34,197,94,0.1)", color: "#22c55e" }}>
                  <CheckCircle size={24} />
                </div>
                <h3>Converted</h3>
                <div className="stat-value">{inquiryStats.converted || 0}</div>
              </div>
            </div>

            <div className="content-grid">
              {/* RECENT INQUIRIES */}
              <section className="content-section">
                <div className="section-header">
                  <h3><Clock size={18} color="#0ea5e9" /> Recent Inquiries</h3>
                  <Link to="/admin/inquiries" className="view-all">View All <ChevronRight size={14} /></Link>
                </div>
                <div className="list-container">
                  {recentInquiries.length === 0 ? (
                    <p style={{ color: "#94a3b8", textAlign: "center", padding: "20px" }}>No inquiries yet.</p>
                  ) : recentInquiries.map(inq => (
                    <div key={inq.id} className="booking-item">
                      <div className="item-info">
                        <span className="item-title">{inq.name}</span>
                        <span className="item-subtitle">📞 {inq.phone}{inq.destination ? ` · ${inq.destination}` : ""}</span>
                      </div>
                      <span style={{ padding: "4px 10px", borderRadius: "6px", background: STATUS_BG[inq.status] || "#f1f5f9", color: STATUS_COLOR[inq.status] || "#64748b", fontSize: "12px", fontWeight: "700", textTransform: "capitalize" }}>
                        {inq.status}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* TOP PACKAGES */}
              <section className="content-section">
                <div className="section-header">
                  <h3><TrendingUp size={18} color="#22c55e" /> Top Packages</h3>
                  <Link to="/admin/packages" className="view-all">Manage <ChevronRight size={14} /></Link>
                </div>
                <div className="list-container">
                  {topPackages.length === 0 ? (
                    <p style={{ color: "#94a3b8", textAlign: "center", padding: "20px" }}>No packages yet.</p>
                  ) : topPackages.map((pkg, i) => (
                    <div key={i} className="tour-item">
                      <div className="item-info">
                        <span className="item-title">{pkg.title}</span>
                        <span className="item-subtitle">{pkg.destination} · {pkg.days} days</span>
                      </div>
                      <div className="tour-badge">₹{parseInt(pkg.price).toLocaleString("en-IN")}</div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
