import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../services/apiClient";
import { Search, BookOpen } from "lucide-react";
import Pagination from "../components/ui/Pagination";
import SeoHead from "../seo/SeoHead";
import { SITE_URL } from "../seo/destinationClusters";
import { breadcrumbSchema } from "../seo/schema";

const CATEGORIES = [
  "All","Adventure","Honeymoon","Family","Cultural","Beach","Hill Stations",
  "Heritage","Wildlife","Spiritual","Luxury","Budget","International",
];

const BLOGS_PER_PAGE = 10;

function BlogCard({ blog, fmt }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Link
      to={`/blogs/${blog.slug}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "block",
        textDecoration: "none",
        position: "relative",
        width: "100%",
        height: "300px",
        overflow: "hidden",
        cursor: "pointer",
        borderRadius: "8px",
        boxShadow: hovered
          ? "0 12px 32px rgba(0,0,0,0.22)"
          : "0 2px 12px rgba(0,0,0,0.10)",
        transition: "box-shadow 0.3s ease",
      }}
    >
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `url(${blog.image || "https://placehold.co/600x400?text=CITraveller"})`,
        backgroundSize: "cover", backgroundPosition: "center",
        transform: hovered ? "scale(1.05)" : "scale(1)",
        transition: "transform 0.6s ease",
      }} />
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(to bottom, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.50) 45%, rgba(0,0,0,0.82) 100%)",
      }} />
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column",
        justifyContent: "flex-end", padding: "20px 18px",
      }}>
        {blog.category && (
          <p style={{ margin: "0 0 8px", fontSize: "10px", fontWeight: "700", color: "#FFA500", letterSpacing: "2px", textTransform: "uppercase" }}>
            {blog.category}
            {blog.read_time && <span style={{ color: "rgba(255,255,255,0.5)", margin: "0 6px" }}>|</span>}
            {blog.read_time && <span style={{ color: "rgba(255,255,255,0.7)" }}>{blog.read_time.toUpperCase()}</span>}
          </p>
        )}
        <h2 style={{
          margin: "0 0 8px", fontSize: "clamp(14px, 1.6vw, 18px)", fontWeight: "800", color: "#fff",
          lineHeight: "1.25", fontFamily: "'Georgia','Times New Roman',serif",
          display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
        }}>
          {blog.title}
        </h2>
        {blog.description && (
          <p style={{
            margin: "0 0 12px", fontSize: "12px", color: "rgba(255,255,255,0.78)", lineHeight: "1.55",
            display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
          }}>
            {blog.description}
          </p>
        )}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{
            display: "inline-block", padding: "6px 14px",
            border: "1.5px solid rgba(255,255,255,0.75)", borderRadius: "3px",
            color: "#fff", fontSize: "10px", fontWeight: "700", letterSpacing: "1.5px", textTransform: "uppercase",
            background: hovered ? "rgba(255,255,255,0.15)" : "transparent", transition: "background 0.2s",
          }}>
            Read More
          </span>
          {(blog.author || blog.created_at) && (
            <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)", margin: 0, textAlign: "right" }}>
              {blog.author && `${blog.author}`}
              {blog.author && blog.created_at && " · "}
              {fmt(blog.created_at)}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}

export default function Blogs() {
  const [blogs, setBlogs]             = useState([]);
  const [filtered, setFiltered]       = useState([]);
  const [search, setSearch]           = useState("");
  const [category, setCategory]       = useState("All");
  const [sort, setSort]               = useState("latest");
  const [loading, setLoading]         = useState(true);
  const [fetchError, setFetchError]   = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage]               = useState(1);

  useEffect(() => {
    apiFetch("/api/blogs")
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((d) => {
        const list = Array.isArray(d) ? d : Array.isArray(d?.blogs) ? d.blogs : [];
        setBlogs(list);
        setFiltered(list);
      })
      .catch((err) => {
        console.error(err);
        setFetchError("Unable to load blog articles right now. Please try again shortly.");
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let temp = [...blogs];
    if (category !== "All") temp = temp.filter(b => b.category === category);
    if (search.trim()) {
      const q = search.toLowerCase();
      temp = temp.filter(b => b.title?.toLowerCase().includes(q) || b.description?.toLowerCase().includes(q));
    }
    if (sort === "oldest") temp.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    else temp.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    setFiltered(temp);
    setPage(1);
  }, [blogs, category, search, sort]);

  const fmt = d => d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
  const clearFilters = () => { setCategory("All"); setSort("latest"); setSearch(""); };

  const totalPages = Math.ceil(filtered.length / BLOGS_PER_PAGE);
  const startIndex = (page - 1) * BLOGS_PER_PAGE;
  const paginated  = filtered.slice(startIndex, startIndex + BLOGS_PER_PAGE);

  const handlePageChange = n => {
    setPage(n);
    window.scrollTo({ top: 360, behavior: "smooth" });
  };

  return (
    <div style={{ minHeight: "100vh", background: "#fff" }}>
      <SeoHead
        title="Travel Blogs, Destination Guides and Trip Planning Tips"
        description="Read destination guides, trip costs, itineraries, honeymoon planning tips and expert travel ideas from CITraveller."
        path="/blogs"
        image={`${SITE_URL}/og-hero.jpg`}
        imageAlt="CITraveller Travel Blogs and Destination Guides"
        type="website"
        schema={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Blogs", path: "/blogs" },
          ]),
        ]}
      />

      {/* HERO */}
      <section style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)", padding: "80px 16px 64px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "-60px", right: "-60px", width: "300px", height: "300px", borderRadius: "50%", background: "radial-gradient(circle, rgba(255,165,0,0.12), transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "relative", maxWidth: "600px", margin: "0 auto" }}>
          <span style={{ display: "inline-block", marginBottom: "16px", padding: "6px 18px", borderRadius: "999px", background: "rgba(255,165,0,0.15)", border: "1px solid rgba(255,165,0,0.3)", color: "#FFA500", fontSize: "11px", fontWeight: "700", letterSpacing: "3px", textTransform: "uppercase" }}>
            Travel Stories
          </span>
          <h1 style={{ margin: "0 0 16px", fontSize: "clamp(28px, 5vw, 52px)", fontWeight: "800", color: "#fff", lineHeight: "1.15", fontFamily: "'Georgia',serif" }}>
            Travel Inspiration &{" "}
            <span style={{ background: "linear-gradient(135deg, #FFD700, #FFA500)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Stories</span>
          </h1>
          <p style={{ margin: "0 auto", maxWidth: "480px", fontSize: "16px", color: "rgba(255,255,255,0.65)", lineHeight: "1.7" }}>
            Expert tips, destination guides, and travel stories to inspire your next journey across India and beyond.
          </p>
        </div>
      </section>

      {/* MOBILE FILTER TOGGLE */}
      <div className="mobile-filter-toggle" style={{ display: "none", padding: "12px 16px", background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
        <button onClick={() => setShowFilters(!showFilters)} style={{ width: "100%", padding: "12px", border: "1px solid #e2e8f0", borderRadius: "8px", background: "#fff", fontSize: "14px", fontWeight: "600", cursor: "pointer", color: "#1e293b" }}>
          {showFilters ? "Hide Filters ▲" : "Show Filters ▼"} · {filtered.length} articles
        </button>
      </div>

      {/* PAGE BODY */}
      <div className="blogs-layout" style={{ maxWidth: "1400px", margin: "0 auto", padding: "48px 24px 80px", display: "grid", gridTemplateColumns: "260px 1fr", gap: "40px", alignItems: "start" }}>

        {/* SIDEBAR */}
        <aside className={`blogs-sidebar${showFilters ? " is-open" : ""}`} style={{ position: "sticky", top: "24px" }}>
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "28px 24px", boxShadow: "0 2px 16px rgba(0,0,0,0.06)" }}>
            <div style={{ marginBottom: "24px" }}>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#1e293b", marginBottom: "8px" }}>Search</label>
              <div style={{ position: "relative" }}>
                <Search size={14} color="#94a3b8" style={{ position: "absolute", left: "11px", top: "50%", transform: "translateY(-50%)" }} />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search blogs..."
                  style={{ width: "100%", padding: "10px 12px 10px 34px", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "13px", outline: "none", background: "#fff", color: "#1e293b", boxSizing: "border-box" }}
                  onFocus={e => e.target.style.borderColor = "#94a3b8"}
                  onBlur={e => e.target.style.borderColor = "#cbd5e1"}
                />
              </div>
            </div>

            <p style={{ margin: "0 0 16px", fontSize: "15px", fontWeight: "700", color: "#1e293b" }}>Filters</p>

            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#374151", marginBottom: "8px" }}>Sort By</label>
              <select value={sort} onChange={e => setSort(e.target.value)}
                style={{ width: "100%", padding: "10px 12px", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "13px", background: "#fff", outline: "none", cursor: "pointer", color: "#1e293b" }}>
                <option value="latest">Latest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>

            <div style={{ marginBottom: "28px" }}>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#374151", marginBottom: "8px" }}>Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)}
                style={{ width: "100%", padding: "10px 12px", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "13px", background: "#fff", outline: "none", cursor: "pointer", color: "#1e293b" }}>
                {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat === "All" ? "All Categories" : cat}</option>)}
              </select>
            </div>

            <button onClick={clearFilters}
              style={{ width: "100%", padding: "12px", border: "2px solid #1e293b", borderRadius: "999px", background: "#fff", color: "#1e293b", fontSize: "14px", fontWeight: "700", cursor: "pointer" }}
              onMouseEnter={e => { e.currentTarget.style.background = "#1e293b"; e.currentTarget.style.color = "#fff"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.color = "#1e293b"; }}
            >Clear Filters</button>

            <p style={{ margin: "20px 0 0", textAlign: "center", fontSize: "13px", color: "#94a3b8" }}>
              <strong style={{ color: "#1e293b" }}>{filtered.length}</strong> {filtered.length === 1 ? "article" : "articles"} found
            </p>
          </div>
        </aside>

        {/* BLOG GRID */}
        <main>
          {loading ? (
            <div className="blog-grid">
              {[...Array(6)].map((_, i) => (
                <div key={i} style={{ height: "300px", borderRadius: "8px", background: "#f1f5f9", animation: "pulse 1.5s ease infinite" }} />
              ))}
            </div>
          ) : fetchError ? (
            <div style={{ textAlign: "center", padding: "80px 20px", background: "#f8fafc", borderRadius: "12px" }}>
              <BookOpen size={48} color="#cbd5e1" style={{ marginBottom: "16px" }} />
              <h3 style={{ margin: "0 0 8px", color: "#0f172a", fontWeight: "700" }}>Unable to load articles</h3>
              <p style={{ margin: 0, color: "#64748b" }}>{fetchError}</p>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "80px 20px", background: "#f8fafc", borderRadius: "12px" }}>
              <BookOpen size={48} color="#cbd5e1" style={{ marginBottom: "16px" }} />
              <h3 style={{ margin: "0 0 8px", color: "#0f172a", fontWeight: "700" }}>No blogs found</h3>
              <p style={{ margin: 0, color: "#64748b" }}>Try a different category or search term</p>
            </div>
          ) : (
            <>
              {/* Page info */}
              <p style={{ margin: "0 0 20px", fontSize: "13px", color: "#64748b", fontWeight: "500" }}>
                Showing{" "}
                <strong style={{ color: "#1e293b" }}>
                  {startIndex + 1}–{Math.min(startIndex + BLOGS_PER_PAGE, filtered.length)}
                </strong>{" "}
                of <strong style={{ color: "#1e293b" }}>{filtered.length}</strong> articles
                {totalPages > 1 && (
                  <span style={{ color: "#94a3b8" }}> · Page {page} of {totalPages}</span>
                )}
              </p>

              {/* 3-column grid */}
              <div className="blog-grid">
                {paginated.map(blog => (
                  <BlogCard key={blog.id} blog={blog} fmt={fmt} />
                ))}
              </div>

              {/* Numbered pagination */}
              <Pagination page={page} totalPages={totalPages} onPage={handlePageChange} />
            </>
          )}
        </main>
      </div>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.5} }

        .blog-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }

        @media (max-width: 1100px) {
          .blog-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 768px) {
          .blogs-layout {
            grid-template-columns: 1fr !important;
            padding: 16px 16px 60px !important;
            gap: 20px !important;
          }
          .blogs-sidebar {
            position: static !important;
          }
          .blogs-sidebar:not(.is-open) {
            display: none !important;
          }
          .mobile-filter-toggle {
            display: block !important;
          }
          .blog-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
