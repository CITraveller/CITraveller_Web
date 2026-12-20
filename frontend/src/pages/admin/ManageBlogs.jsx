import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "../../components/admin/AdminSidebar";
import { apiFetch } from "../../services/apiClient";
import { Plus, Search, Edit2, Trash2, Eye, BookOpen, FileText, Send } from "lucide-react";

const CATEGORIES = [
  "All","Adventure","Honeymoon","Family","Cultural","Beach","Hill Stations",
  "Heritage","Wildlife","Spiritual","Luxury","Budget","International",
];

export default function ManageBlogs() {
  const [blogs, setBlogs]           = useState([]);
  const [filtered, setFiltered]     = useState([]);
  const [search, setSearch]         = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter]     = useState("All");
  const [loading, setLoading]       = useState(true);
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null, title: "" });
  const [toast, setToast]           = useState({ show: false, msg: "", type: "success" });
  const navigate = useNavigate();

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const res  = await apiFetch("/api/blogs/admin");
      const data = await res.json();
      if (data.success) { setBlogs(data.blogs); setFiltered(data.blogs); }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchBlogs(); }, []);

  useEffect(() => {
    let temp = [...blogs];
    if (search.trim()) {
      const q = search.toLowerCase();
      temp = temp.filter(b =>
        b.title?.toLowerCase().includes(q) ||
        b.category?.toLowerCase().includes(q) ||
        b.author?.toLowerCase().includes(q)
      );
    }
    if (categoryFilter !== "All") temp = temp.filter(b => b.category === categoryFilter);
    if (statusFilter !== "All")   temp = temp.filter(b => b.status === statusFilter);
    setFiltered(temp);
  }, [search, categoryFilter, statusFilter, blogs]);

  const showToast = (msg, type = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type: "success" }), 3000);
  };

  const handleDelete = async () => {
    try {
      await apiFetch(`/api/blogs/${deleteModal.id}`, { method: "DELETE" });
      setDeleteModal({ show: false, id: null, title: "" });
      showToast("Blog deleted successfully");
      fetchBlogs();
    } catch { showToast("Failed to delete blog", "error"); }
  };

  const fmt = (d) => d ? new Date(d).toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric" }) : "—";

  const stats = [
    { label: "Total", value: blogs.length, color: "#FFA500", bg: "#fff8e7", icon: BookOpen },
    { label: "Published", value: blogs.filter(b => b.status === "published").length, color: "#10b981", bg: "#f0fdf4", icon: Send },
    { label: "Drafts", value: blogs.filter(b => b.status === "draft").length, color: "#64748b", bg: "#f1f5f9", icon: FileText },
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc", fontFamily: "'Inter', system-ui, sans-serif" }}>
      <AdminSidebar />
      <div style={{ flex: 1, padding: "32px 40px", overflowY: "auto" }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "28px", flexWrap: "wrap", gap: "16px" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: "26px", fontWeight: "800", color: "#0f172a" }}>Blog Management</h1>
            <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: "14px" }}>Create, edit and manage all blog posts</p>
          </div>
          <button onClick={() => navigate("/admin/blogs/create")} style={{
            display: "flex", alignItems: "center", gap: "8px",
            padding: "12px 20px", borderRadius: "12px", border: "none",
            background: "linear-gradient(135deg, #FFD700, #FFA500)",
            color: "#0f172a", fontSize: "14px", fontWeight: "700",
            cursor: "pointer", boxShadow: "0 4px 12px rgba(255,165,0,0.3)",
          }}>
            <Plus size={18} /> New Blog Post
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", marginBottom: "24px" }}>
          {stats.map(({ label, value, color, bg, icon: Icon }) => (
            <div key={label} style={{ padding: "20px 24px", borderRadius: "16px", background: bg, border: `1px solid ${color}22`, display: "flex", alignItems: "center", gap: "16px" }}>
              <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: color + "22", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon size={20} color={color} />
              </div>
              <div>
                <div style={{ fontSize: "26px", fontWeight: "800", color: "#0f172a", lineHeight: 1 }}>{value}</div>
                <div style={{ fontSize: "13px", color: "#64748b", marginTop: "4px" }}>{label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div style={{ display: "flex", gap: "12px", marginBottom: "20px", flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: 1, minWidth: "200px" }}>
            <Search size={16} color="#94a3b8" style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)" }} />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search title, author, category..."
              style={{ width: "100%", padding: "10px 14px 10px 40px", borderRadius: "12px", border: "1.5px solid #e2e8f0", fontSize: "14px", outline: "none", background: "#fff", boxSizing: "border-box" }} />
          </div>
          <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}
            style={{ padding: "10px 16px", borderRadius: "12px", border: "1.5px solid #e2e8f0", fontSize: "14px", background: "#fff", outline: "none" }}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            style={{ padding: "10px 16px", borderRadius: "12px", border: "1.5px solid #e2e8f0", fontSize: "14px", background: "#fff", outline: "none" }}>
            <option value="All">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        {/* Blog List */}
        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {[...Array(4)].map((_, i) => (
              <div key={i} style={{ background: "#fff", borderRadius: "16px", padding: "16px", display: "flex", gap: "16px", border: "1px solid #e2e8f0" }}>
                <div style={{ width: "96px", height: "72px", borderRadius: "12px", background: "#f1f5f9", flexShrink: 0 }} />
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "8px", justifyContent: "center" }}>
                  <div style={{ height: "14px", background: "#f1f5f9", borderRadius: "6px", width: "60%" }} />
                  <div style={{ height: "12px", background: "#f1f5f9", borderRadius: "6px", width: "40%" }} />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ background: "#fff", borderRadius: "20px", padding: "60px 20px", textAlign: "center", border: "1px solid #e2e8f0" }}>
            <BookOpen size={40} color="#cbd5e1" style={{ marginBottom: "12px" }} />
            <p style={{ margin: 0, color: "#64748b", fontWeight: "600" }}>No blogs found</p>
            <p style={{ margin: "6px 0 0", color: "#94a3b8", fontSize: "14px" }}>Try adjusting your search or filters</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {filtered.map(blog => (
              <div key={blog.id} style={{
                background: "#fff", borderRadius: "16px", border: "1px solid #e2e8f0",
                padding: "16px", display: "flex", alignItems: "center", gap: "16px",
                transition: "box-shadow 0.2s",
              }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = "0 4px 20px rgba(0,0,0,0.08)"}
                onMouseLeave={e => e.currentTarget.style.boxShadow = ""}
              >
                <div style={{ width: "96px", height: "72px", borderRadius: "12px", overflow: "hidden", flexShrink: 0, background: "#f1f5f9" }}>
                  <img src={blog.image || "https://placehold.co/96x72?text=Blog"} alt={blog.title}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    onError={e => { e.target.src = "https://placehold.co/96x72?text=Blog"; }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px", flexWrap: "wrap" }}>
                    <span style={{ fontWeight: "700", color: "#0f172a", fontSize: "15px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "400px" }}>{blog.title}</span>
                    <span style={{
                      fontSize: "11px", fontWeight: "600", padding: "3px 10px", borderRadius: "999px",
                      background: blog.status === "published" ? "#dcfce7" : "#fef3c7",
                      color: blog.status === "published" ? "#16a34a" : "#92400e",
                    }}>
                      {blog.status === "published" ? "● Published" : "○ Draft"}
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                    {blog.category && <span style={{ fontSize: "12px", background: "#fff8e7", color: "#92400e", padding: "2px 10px", borderRadius: "999px", fontWeight: "600" }}>{blog.category}</span>}
                    {blog.author && <span style={{ fontSize: "12px", color: "#64748b" }}>by {blog.author}</span>}
                    <span style={{ fontSize: "12px", color: "#94a3b8" }}>{fmt(blog.created_at)}</span>
                    {blog.read_time && <span style={{ fontSize: "12px", color: "#94a3b8" }}>⏱ {blog.read_time}</span>}
                  </div>
                  {blog.description && <p style={{ margin: "6px 0 0", fontSize: "13px", color: "#94a3b8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{blog.description}</p>}
                </div>
                <div style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
                  <button onClick={() => window.open(`/blogs/${blog.id}`, "_blank")}
                    style={{ width: "36px", height: "36px", borderRadius: "10px", border: "1px solid #e2e8f0", background: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
                    title="Preview"><Eye size={16} color="#64748b" /></button>
                  <button onClick={() => navigate(`/admin/blogs/edit/${blog.id}`)}
                    style={{ width: "36px", height: "36px", borderRadius: "10px", border: "1px solid #bfdbfe", background: "#eff6ff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
                    title="Edit"><Edit2 size={16} color="#3b82f6" /></button>
                  <button onClick={() => setDeleteModal({ show: true, id: blog.id, title: blog.title })}
                    style={{ width: "36px", height: "36px", borderRadius: "10px", border: "1px solid #fecaca", background: "#fef2f2", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
                    title="Delete"><Trash2 size={16} color="#ef4444" /></button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Delete Modal */}
        {deleteModal.show && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, padding: "16px" }}>
            <div style={{ background: "#fff", borderRadius: "20px", padding: "32px", maxWidth: "420px", width: "100%", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
              <div style={{ width: "52px", height: "52px", borderRadius: "50%", background: "#fef2f2", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                <Trash2 size={24} color="#ef4444" />
              </div>
              <h3 style={{ margin: "0 0 8px", textAlign: "center", fontSize: "18px", fontWeight: "700", color: "#0f172a" }}>Delete Blog?</h3>
              <p style={{ margin: "0 0 24px", textAlign: "center", fontSize: "14px", color: "#64748b" }}>
                "<strong>{deleteModal.title}</strong>" will be permanently deleted.
              </p>
              <div style={{ display: "flex", gap: "12px" }}>
                <button onClick={() => setDeleteModal({ show: false, id: null, title: "" })}
                  style={{ flex: 1, padding: "12px", borderRadius: "12px", border: "1px solid #e2e8f0", background: "#fff", fontSize: "14px", fontWeight: "600", cursor: "pointer" }}>
                  Cancel
                </button>
                <button onClick={handleDelete}
                  style={{ flex: 1, padding: "12px", borderRadius: "12px", border: "none", background: "#ef4444", color: "#fff", fontSize: "14px", fontWeight: "700", cursor: "pointer" }}>
                  Yes, Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Toast */}
        {toast.show && (
          <div style={{
            position: "fixed", bottom: "24px", right: "24px",
            padding: "14px 20px", borderRadius: "12px",
            background: toast.type === "error" ? "#ef4444" : "#10b981",
            color: "#fff", fontSize: "14px", fontWeight: "600",
            boxShadow: "0 8px 24px rgba(0,0,0,0.15)", zIndex: 100,
          }}>{toast.msg}</div>
        )}
      </div>
    </div>
  );
}
