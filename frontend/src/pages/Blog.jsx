import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../services/apiClient";
import { Search, BookOpen } from "lucide-react";

const CATEGORIES = [
  "All","Adventure","Honeymoon","Family","Cultural","Beach","Hill Stations",
  "Heritage","Wildlife","Spiritual","Luxury","Budget","International",
];

function BlogCard({ blog, fmt, navigate }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onClick={() => navigate(`/blogs/${blog.slug}`, { replace: false })}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        width: "100%",
        height: "420px",
        overflow: "hidden",
        cursor: "pointer",
        borderRadius: "4px",
      }}
    >
      {/* Full bleed background image */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `url(${blog.image || "https://placehold.co/900x600?text=CITraveller"})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        transform: hovered ? "scale(1.04)" : "scale(1)",
        transition: "transform 0.6s ease",
      }} />

      {/* Dark overlay */}
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.55) 50%, rgba(0,0,0,0.75) 100%)",
      }} />

      {/* Content centered */}
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: "40px 48px", textAlign: "center",
      }}>
        {/* Category tag */}
        {blog.category && (
          <p style={{
            margin: "0 0 16px", fontSize: "12px", fontWeight: "600",
            color: "rgba(255,255,255,0.85)", letterSpacing: "2px",
            textTransform: "uppercase",
          }}>
            {blog.category}
            {blog.read_time && <span style={{ margin: "0 8px", opacity: 0.5 }}>|</span>}
            {blog.read_time && blog.read_time.toUpperCase()}
          </p>
        )}

        {/* Title */}
        <h2 style={{
          margin: "0 0 16px",
          fontSize: "clamp(22px, 3vw, 34px)",
          fontWeight: "800",
          color: "#fff",
          lineHeight: "1.2",
          fontFamily: "'Georgia', 'Times New Roman', serif",
          maxWidth: "580px",
        }}>
          {blog.title}
        </h2>

        {/* Description */}
        {blog.description && (
          <p style={{
            margin: "0 0 28px",
            fontSize: "15px",
            color: "rgba(255,255,255,0.82)",
            lineHeight: "1.65",
            maxWidth: "480px",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}>
            {blog.description}
          </p>
        )}

        {/* Read more button */}
        <button style={{
          display: "inline-flex", alignItems: "center", gap: "8px",
          padding: "12px 28px",
          border: "2px solid rgba(255,255,255,0.85)",
          borderRadius: "4px",
          background: "transparent",
          color: "#fff",
          fontSize: "13px", fontWeight: "700",
          letterSpacing: "1.5px", textTransform: "uppercase",
          cursor: "pointer",
          transition: "all 0.2s",
          backdropFilter: hovered ? "blur(4px)" : "none",
          backgroundColor: hovered ? "rgba(255,255,255,0.12)" : "transparent",
        }}>
          + READ MORE
        </button>

        {/* Author & date at bottom */}
        {(blog.author || blog.created_at) && (
          <p style={{
            position: "absolute", bottom: "20px",
            fontSize: "12px", color: "rgba(255,255,255,0.5)",
            margin: 0, letterSpacing: "0.5px",
          }}>
            {blog.author && `by ${blog.author}`}
            {blog.author && blog.created_at && " · "}
            {fmt(blog.created_at)}
          </p>
        )}
      </div>
    </div>
  );
}

export default function Blog() {
  const [blogs, setBlogs]       = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch]     = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort]         = useState("latest");
  const [loading, setLoading]   = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    apiFetch("/api/blogs")
      .then(r => r.json())
      .then(d => { if (d.success) { setBlogs(d.blogs); setFiltered(d.blogs); } })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let temp = [...blogs];
    if (category !== "All") temp = temp.filter(b => b.category === category);
    if (search.trim()) {
      const q = search.toLowerCase();
      temp = temp.filter(b =>
        b.title?.toLowerCase().includes(q) || b.description?.toLowerCase().includes(q)
      );
    }
    if (sort === "oldest") temp.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    else temp.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    setFiltered(temp);
  }, [blogs, category, search, sort]);

  const fmt = (d) =>
    d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";

  const clearFilters = () => {
    setCategory("All");
    setSort("latest");
    setSearch("");
  };

  return (
    <div style={{ minHeight: "100vh", background: "#fff" }}>

      {/* HERO */}
      <section style={{
        background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
        padding: "80px 16px 64px", textAlign: "center",
        position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", top: "-60px", right: "-60px", width: "300px", height: "300px", borderRadius: "50%", background: "radial-gradient(circle, rgba(255,165,0,0.12), transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "relative", maxWidth: "600px", margin: "0 auto" }}>
          <span style={{ display: "inline-block", marginBottom: "16px", padding: "6px 18px", borderRadius: "999px", background: "rgba(255,165,0,0.15)", border: "1px solid rgba(255,165,0,0.3)", color: "#FFA500", fontSize: "11px", fontWeight: "700", letterSpacing: "3px", textTransform: "uppercase" }}>
            Travel Stories
          </span>
          <h1 style={{ margin: "0 0 16px", fontSize: "clamp(32px, 5vw, 52px)", fontWeight: "800", color: "#fff", lineHeight: "1.15", fontFamily: "'Georgia', serif" }}>
            Travel Inspiration &{" "}
            <span style={{ background: "linear-gradient(135deg, #FFD700, #FFA500)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Stories</span>
          </h1>
          <p style={{ margin: "0 auto", maxWidth: "480px", fontSize: "17px", color: "rgba(255,255,255,0.65)", lineHeight: "1.7" }}>
            Expert tips, destination guides, and travel stories to inspire your next journey across India and beyond.
          </p>
        </div>
      </section>

      {/* PAGE BODY */}
      <div style={{
        maxWidth: "1280px", margin: "0 auto",
        padding: "48px 24px 80px",
        display: "grid",
        gridTemplateColumns: "300px 1fr",
        gap: "40px",
        alignItems: "start",
      }}>

        {/* ── LEFT SIDEBAR ── */}
        <aside style={{ position: "sticky", top: "24px" }}>
          <div style={{
            background: "#fff",
            border: "1px solid #e2e8f0",
            borderRadius: "12px",
            padding: "28px 24px",
            boxShadow: "0 2px 16px rgba(0,0,0,0.06)",
          }}>

            {/* Search */}
            <div style={{ marginBottom: "24px" }}>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#1e293b", marginBottom: "8px" }}>
                Search
              </label>
              <div style={{ position: "relative" }}>
                <Search size={14} color="#94a3b8" style={{ position: "absolute", left: "11px", top: "50%", transform: "translateY(-50%)" }} />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search blogs..."
                  style={{
                    width: "100%", padding: "10px 12px 10px 34px",
                    border: "1px solid #cbd5e1", borderRadius: "8px",
                    fontSize: "13px", outline: "none", background: "#fff",
                    color: "#1e293b", boxSizing: "border-box",
                  }}
                  onFocus={e => e.target.style.borderColor = "#94a3b8"}
                  onBlur={e => e.target.style.borderColor = "#cbd5e1"}
                />
              </div>
            </div>

            {/* Sort / Filters label */}
            <p style={{ margin: "0 0 16px", fontSize: "15px", fontWeight: "700", color: "#1e293b" }}>Filters</p>

            {/* Sort dropdown */}
            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#374151", marginBottom: "8px" }}>
                Sort By
              </label>
              <select
                value={sort}
                onChange={e => setSort(e.target.value)}
                style={{
                  width: "100%", padding: "10px 12px",
                  border: "1px solid #cbd5e1", borderRadius: "8px",
                  fontSize: "13px", background: "#fff",
                  outline: "none", cursor: "pointer", color: "#1e293b",
                }}
              >
                <option value="latest">Latest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>

            {/* Category dropdown */}
            <div style={{ marginBottom: "28px" }}>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#374151", marginBottom: "8px" }}>
                Category
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                style={{
                  width: "100%", padding: "10px 12px",
                  border: "1px solid #cbd5e1", borderRadius: "8px",
                  fontSize: "13px", background: "#fff",
                  outline: "none", cursor: "pointer", color: "#1e293b",
                }}
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat === "All" ? "All Categories" : cat}</option>
                ))}
              </select>
            </div>

            {/* Clear filters */}
            <button
              onClick={clearFilters}
              style={{
                width: "100%", padding: "12px",
                border: "2px solid #1e293b", borderRadius: "999px",
                background: "#fff", color: "#1e293b",
                fontSize: "14px", fontWeight: "700",
                cursor: "pointer", transition: "all 0.2s",
              }}
              onMouseEnter={e => { e.currentTarget.style.background = "#1e293b"; e.currentTarget.style.color = "#fff"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.color = "#1e293b"; }}
            >
              Clear Filters
            </button>

            {/* Count */}
            <p style={{ margin: "20px 0 0", textAlign: "center", fontSize: "13px", color: "#94a3b8" }}>
              <strong style={{ color: "#1e293b" }}>{filtered.length}</strong> {filtered.length === 1 ? "article" : "articles"} found
            </p>
          </div>
        </aside>

        {/* ── BLOG LIST ── */}
        <main>
          {loading ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              {[...Array(3)].map((_, i) => (
                <div key={i} style={{ height: "420px", borderRadius: "4px", background: "#f1f5f9", animation: "pulse 1.5s ease infinite" }} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "80px 20px", background: "#f8fafc", borderRadius: "12px" }}>
              <BookOpen size={48} color="#cbd5e1" style={{ marginBottom: "16px" }} />
              <h3 style={{ margin: "0 0 8px", color: "#0f172a", fontWeight: "700" }}>No blogs found</h3>
              <p style={{ margin: 0, color: "#64748b" }}>Try a different category or search term</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              {filtered.map(blog => (
                <BlogCard key={blog.id} blog={blog} fmt={fmt} navigate={navigate} />
              ))}
            </div>
          )}
        </main>
      </div>

      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}`}</style>
    </div>
  );
}
