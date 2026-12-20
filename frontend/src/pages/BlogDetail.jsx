import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { apiFetch } from "../services/apiClient";
import { ArrowLeft, Clock, Calendar, User, Share2, ChevronRight } from "lucide-react";
import SeoHead from "../seo/SeoHead";
import { uploadUrl } from "../utils/imageUrl";
import { blogPostingSchema, breadcrumbSchema } from "../seo/schema";

export default function BlogDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog]       = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    apiFetch(`/api/blogs/${slug}`)
      .then(r => r.json())
      .then(d => {
        if (d.success) {
          if (d.redirectSlug && d.redirectSlug !== slug) {
            navigate(`/blogs/${d.redirectSlug}`, { replace: true });
          }
          setBlog(d.blog);
          // fetch related blogs same category
          apiFetch(`/api/blogs?category=${encodeURIComponent(d.blog.category)}`)
            .then(r2 => r2.json())
            .then(d2 => {
              if (d2.success) setRelated(d2.blogs.filter(b => b.slug !== d.blog.slug).slice(0, 3));
            }).catch(() => {});
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug, navigate]);

  const fmt = (d) => d ? new Date(d).toLocaleDateString("en-GB", { day:"numeric", month:"long", year:"numeric" }) : "";

  const handleShare = () => {
    if (navigator.share) { navigator.share({ title: blog?.title, url: window.location.href }); }
    else { navigator.clipboard.writeText(window.location.href); }
  };

  if (loading) return (
    <div style={{ maxWidth: "820px", margin: "60px auto", padding: "0 16px" }}>
      {[240, 32, 24, 80, 80, 60].map((h, i) => (
        <div key={i} style={{ height: `${h}px`, background: "#f1f5f9", borderRadius: "16px", marginBottom: "20px", animation: "pulse 1.5s ease infinite" }} />
      ))}
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}`}</style>
    </div>
  );

  if (!blog) return (
    <div style={{ textAlign: "center", padding: "100px 20px" }}>
      <h2 style={{ color: "#0f172a" }}>Blog not found</h2>
      <button onClick={() => navigate("/blogs")} style={{ marginTop: "16px", padding: "12px 24px", borderRadius: "12px", background: "#FFA500", border: "none", fontWeight: "700", cursor: "pointer" }}>
        Back to Blogs
      </button>
    </div>
  );

  return (
    <div style={{ background: "#fff", minHeight: "100vh" }}>
      <SeoHead
        title={blog.title}
        description={blog.description || `Read ${blog.title} by CITraveller with practical destination planning tips.`}
        path={`/blogs/${blog.slug}`}
        image={uploadUrl(blog.image) || blog.image}
        imageAlt={blog.title}
        type="article"
        schema={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Blogs", path: "/blogs" },
            { name: blog.title, path: `/blogs/${blog.slug}` },
          ]),
          blogPostingSchema({
            title: blog.title,
            description: blog.description || blog.title,
            path: `/blogs/${blog.slug}`,
            image: uploadUrl(blog.image) || blog.image,
            author: blog.author,
            datePublished: blog.created_at,
          }),
        ]}
      />

      {/* HERO */}
      {blog.image && (
        <div style={{ width: "100%", height: "clamp(280px, 40vw, 480px)", background: `url(${blog.image}) center/cover no-repeat`, position: "relative" }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(15,23,42,0.3) 0%, rgba(15,23,42,0.7) 100%)" }} />
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "clamp(24px, 4vw, 48px)", maxWidth: "900px", margin: "0 auto" }}>
            {blog.category && (
              <span style={{ display: "inline-block", marginBottom: "12px", fontSize: "12px", fontWeight: "700", padding: "5px 14px", borderRadius: "999px", background: "#FFA500", color: "#000" }}>
                {blog.category}
              </span>
            )}
            <h1 style={{ margin: "0 0 12px", fontSize: "clamp(24px, 4vw, 42px)", fontWeight: "800", color: "#fff", lineHeight: "1.2" }}>
              {blog.title}
            </h1>
            <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", color: "rgba(255,255,255,0.7)", fontSize: "14px" }}>
              {blog.author && <span style={{ display: "flex", alignItems: "center", gap: "6px" }}><User size={14} />{blog.author}</span>}
              {blog.created_at && <span style={{ display: "flex", alignItems: "center", gap: "6px" }}><Calendar size={14} />{fmt(blog.created_at)}</span>}
              {blog.read_time && <span style={{ display: "flex", alignItems: "center", gap: "6px" }}><Clock size={14} />{blog.read_time}</span>}
            </div>
          </div>
        </div>
      )}

      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "clamp(24px, 4vw, 48px) 16px clamp(48px, 7vw, 96px)" }}>

        {/* Breadcrumb */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "32px", fontSize: "13px", color: "#94a3b8", flexWrap: "wrap" }}>
          <Link to="/" style={{ color: "#94a3b8", textDecoration: "none" }}>Home</Link>
          <ChevronRight size={14} />
          <Link to="/blogs" style={{ color: "#94a3b8", textDecoration: "none" }}>Blogs</Link>
          <ChevronRight size={14} />
          <span style={{ color: "#0f172a", fontWeight: "600", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "250px" }}>{blog.title}</span>
        </div>

        {/* No cover? Show meta here */}
        {!blog.image && (
          <div style={{ marginBottom: "32px" }}>
            {blog.category && <span style={{ display: "inline-block", marginBottom: "12px", fontSize: "12px", fontWeight: "700", padding: "5px 14px", borderRadius: "999px", background: "#fff8e7", color: "#92400e" }}>{blog.category}</span>}
            <h1 style={{ margin: "0 0 16px", fontSize: "clamp(28px, 4vw, 44px)", fontWeight: "800", color: "#0f172a", lineHeight: "1.2" }}>{blog.title}</h1>
            <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", color: "#64748b", fontSize: "14px" }}>
              {blog.author && <span style={{ display: "flex", alignItems: "center", gap: "6px" }}><User size={14} />{blog.author}</span>}
              {blog.created_at && <span style={{ display: "flex", alignItems: "center", gap: "6px" }}><Calendar size={14} />{fmt(blog.created_at)}</span>}
              {blog.read_time && <span style={{ display: "flex", alignItems: "center", gap: "6px" }}><Clock size={14} />{blog.read_time}</span>}
            </div>
          </div>
        )}

        {/* Content + Sidebar layout */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr clamp(220px, 25%, 280px)", gap: "48px", alignItems: "start" }}
          className="blog-detail-grid">
          {/* CONTENT */}
          <article>
            {blog.description && (
              <p style={{ fontSize: "19px", color: "#475569", lineHeight: "1.75", marginBottom: "32px", fontStyle: "italic", borderLeft: "3px solid #FFA500", paddingLeft: "20px" }}>
                {blog.description}
              </p>
            )}
            <div className="blog-content" dangerouslySetInnerHTML={{ __html: blog.content }} />

            {/* Tags */}
            {blog.tags && (
              <div style={{ marginTop: "40px", paddingTop: "24px", borderTop: "1px solid #f1f5f9", display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                <span style={{ fontSize: "13px", fontWeight: "600", color: "#64748b" }}>Tags:</span>
                {blog.tags.split(",").map(t => t.trim()).filter(Boolean).map(tag => (
                  <span key={tag} style={{ fontSize: "13px", padding: "4px 12px", borderRadius: "999px", background: "#f1f5f9", color: "#475569", fontWeight: "500" }}>
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Share + Back */}
            <div style={{ marginTop: "36px", display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <button onClick={() => navigate("/blogs")} style={{
                display: "flex", alignItems: "center", gap: "8px",
                padding: "12px 20px", borderRadius: "12px", border: "1.5px solid #e2e8f0",
                background: "#fff", fontSize: "14px", fontWeight: "600", cursor: "pointer", color: "#0f172a",
              }}>
                <ArrowLeft size={16} /> Back to Blogs
              </button>
              <button onClick={handleShare} style={{
                display: "flex", alignItems: "center", gap: "8px",
                padding: "12px 20px", borderRadius: "12px", border: "none",
                background: "linear-gradient(135deg, #FFD700, #FFA500)",
                fontSize: "14px", fontWeight: "700", cursor: "pointer", color: "#0f172a",
              }}>
                <Share2 size={16} /> Share Article
              </button>
            </div>
          </article>

          {/* SIDEBAR */}
          <aside style={{ position: "sticky", top: "24px", display: "flex", flexDirection: "column", gap: "24px" }}>
            {/* Author card */}
            {blog.author && (
              <div style={{ padding: "24px", borderRadius: "20px", border: "1px solid #e2e8f0", background: "#fff" }}>
                <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: "linear-gradient(135deg, #FFD700, #FFA500)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "12px" }}>
                  <span style={{ fontSize: "20px", fontWeight: "800", color: "#0f172a" }}>{blog.author[0].toUpperCase()}</span>
                </div>
                <p style={{ margin: "0 0 4px", fontWeight: "700", color: "#0f172a", fontSize: "15px" }}>{blog.author}</p>
                <p style={{ margin: 0, fontSize: "13px", color: "#94a3b8" }}>Author</p>
                {blog.read_time && <p style={{ margin: "10px 0 0", fontSize: "13px", color: "#64748b", display: "flex", alignItems: "center", gap: "6px" }}><Clock size={13} />{blog.read_time}</p>}
                {blog.created_at && <p style={{ margin: "6px 0 0", fontSize: "13px", color: "#64748b", display: "flex", alignItems: "center", gap: "6px" }}><Calendar size={13} />{fmt(blog.created_at)}</p>}
              </div>
            )}

            {/* Related blogs */}
            {related.length > 0 && (
              <div style={{ padding: "24px", borderRadius: "20px", border: "1px solid #e2e8f0", background: "#fff" }}>
                <h3 style={{ margin: "0 0 16px", fontSize: "16px", fontWeight: "700", color: "#0f172a" }}>Related Articles</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {related.map(r => (
                    <div key={r.id} onClick={() => navigate(`/blogs/${r.slug}`)} style={{ display: "flex", gap: "12px", cursor: "pointer" }}>
                      <div style={{ width: "64px", height: "56px", borderRadius: "10px", flexShrink: 0, background: `url(${r.image || "https://placehold.co/64x56?text=Blog"}) center/cover no-repeat` }} />
                      <div>
                        <p style={{ margin: "0 0 4px", fontSize: "13px", fontWeight: "600", color: "#0f172a", lineHeight: "1.4", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{r.title}</p>
                        {r.read_time && <span style={{ fontSize: "12px", color: "#94a3b8" }}>{r.read_time}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CTA */}
            <div style={{ padding: "24px", borderRadius: "20px", background: "linear-gradient(135deg, #0f172a, #1e293b)", textAlign: "center" }}>
              <p style={{ margin: "0 0 8px", fontSize: "16px", fontWeight: "700", color: "#fff" }}>Plan Your Trip</p>
              <p style={{ margin: "0 0 16px", fontSize: "13px", color: "rgba(255,255,255,0.65)", lineHeight: "1.6" }}>Inspired? Let our experts craft your perfect itinerary.</p>
              <Link to="/contact" style={{ display: "block", padding: "12px", borderRadius: "12px", background: "linear-gradient(135deg, #FFD700, #FFA500)", color: "#000", fontWeight: "700", fontSize: "14px", textDecoration: "none" }}>
                Get Free Plan
              </Link>
            </div>
          </aside>
        </div>
      </div>

      <style>{`
        .blog-detail-grid { display: grid; }
        @media (max-width: 768px) { .blog-detail-grid { grid-template-columns: 1fr !important; } }
        .blog-content { font-size: 16px; line-height: 1.85; color: #334155; }
        .blog-content h1 { font-size: clamp(22px, 3vw, 30px); font-weight: 800; color: #0f172a; margin: 32px 0 12px; }
        .blog-content h2 { font-size: clamp(18px, 2.5vw, 24px); font-weight: 700; color: #0f172a; margin: 28px 0 10px; }
        .blog-content h3 { font-size: 18px; font-weight: 700; color: #0f172a; margin: 24px 0 8px; }
        .blog-content p { margin: 0 0 18px; }
        .blog-content ul, .blog-content ol { padding-left: 24px; margin: 0 0 18px; }
        .blog-content li { margin-bottom: 8px; }
        .blog-content blockquote { border-left: 4px solid #FFA500; padding: 16px 20px; margin: 24px 0; background: #fffbeb; border-radius: 0 12px 12px 0; color: #64748b; font-style: italic; }
        .blog-content img { max-width: 100%; border-radius: 16px; margin: 16px 0; }
        .blog-content pre { background: #1e293b; color: #e2e8f0; padding: 20px; border-radius: 12px; overflow-x: auto; font-size: 14px; margin: 16px 0; }
        .blog-content a { color: #FFA500; font-weight: 600; }
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}
      `}</style>
    </div>
  );
}
