import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import DOMPurify from "dompurify";
import { apiFetch } from "../services/apiClient";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  List,
  MessageCircle,
  Share2,
} from "lucide-react";
import SeoHead from "../seo/SeoHead";
import { uploadUrl } from "../utils/imageUrl";
import { blogPostingSchema, breadcrumbSchema } from "../seo/schema";
import { buildWhatsAppUrl, trackContact } from "../utils/tracking";
import "./BlogDetail.css";

function slugifyHeading(text = "", index = 0) {
  const base = String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return base ? `${base}-${index + 1}` : `section-${index + 1}`;
}

function estimateReadTime(html = "") {
  const text = String(html).replace(/<[^>]+>/g, " ").trim();
  const words = text ? text.split(/\s+/).length : 0;
  return `${Math.max(2, Math.round(words / 200))} min read`;
}

function processBlogHtmlAndToc(rawHtml = "") {
  const clean = DOMPurify.sanitize(String(rawHtml || ""));
  if (!clean || typeof window === "undefined") {
    return { html: clean, toc: [] };
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(clean, "text/html");
  const headings = [...doc.body.querySelectorAll("h2, h3")];
  const toc = [];
  headings.forEach((h, idx) => {
    const label = (h.textContent || "").trim();
    if (!label) return;
    const id = h.getAttribute("id") || slugifyHeading(label, idx);
    h.setAttribute("id", id);
    toc.push({ id, label, level: h.tagName.toLowerCase() });
  });
  return { html: doc.body.innerHTML, toc };
}

export default function BlogDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    apiFetch(`/api/blogs/${slug}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          if (d.redirectSlug && d.redirectSlug !== slug) {
            navigate(`/blogs/${d.redirectSlug}`, { replace: true });
          }
          setBlog(d.blog);
          apiFetch(`/api/blogs?category=${encodeURIComponent(d.blog.category || "")}`)
            .then((r2) => r2.json())
            .then((d2) => {
              if (d2.success) {
                setRelated((d2.blogs || []).filter((b) => b.slug !== d.blog.slug).slice(0, 4));
              }
            })
            .catch(() => {});
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug, navigate]);

  const { html: safeHtml, toc } = useMemo(
    () => processBlogHtmlAndToc(blog?.content || ""),
    [blog?.content]
  );

  const fmt = (d) =>
    d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";

  const pageUrl = typeof window !== "undefined" ? window.location.href : "";

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(pageUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: blog?.title, url: pageUrl }).catch(() => {});
    } else {
      handleCopyLink();
    }
  };

  if (loading) {
    return (
      <div className="blog-ed-page">
        <div className="blog-ed-container" style={{ paddingTop: "110px", maxWidth: "860px" }}>
          {[36, 22, 340, 80, 80].map((h, i) => (
            <div
              key={i}
              style={{
                height: `${h}px`,
                background: "#f1f5f9",
                borderRadius: "14px",
                marginBottom: "18px",
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="blog-ed-page" style={{ textAlign: "center", paddingTop: "140px" }}>
        <h1 style={{ color: "#0f172a", marginBottom: "12px" }}>Article Not Found</h1>
        <p style={{ color: "#64748b", marginBottom: "20px" }}>
          This blog post may have been moved or unpublished.
        </p>
        <Link to="/blogs" className="blog-ed-back-btn">
          <ArrowLeft size={16} /> Back to Blogs
        </Link>
      </div>
    );
  }

  const coverSrc = blog.image ? (uploadUrl(blog.image) || blog.image) : "";
  const readTimeLabel = blog.read_time || estimateReadTime(blog.content);
  const waHref = buildWhatsAppUrl({ packageName: blog.title, pageUrl });

  return (
    <article className="blog-ed-page">
      <SeoHead
        title={blog.title}
        description={
          blog.description || `Read ${blog.title} by CITraveller with practical destination planning tips.`
        }
        path={`/blogs/${blog.slug}`}
        image={coverSrc}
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
            image: coverSrc,
            author: blog.author,
            datePublished: blog.created_at,
          }),
        ]}
      />

      {/* CLEAN EDITORIAL HEADER */}
      <header className="blog-ed-header">
        <div className="blog-ed-container">
          <nav className="blog-ed-breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <Link to="/blogs">Blogs</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span aria-current="page">{blog.title}</span>
          </nav>

          {blog.category ? <div className="blog-ed-category">{blog.category}</div> : null}

          <h1 className="blog-ed-title">{blog.title}</h1>

          <div className="blog-ed-meta-bar">
            <div className="blog-ed-meta-left">
              {blog.created_at ? (
                <span className="blog-ed-meta-item">
                  <Calendar size={14} aria-hidden="true" /> {fmt(blog.created_at)}
                </span>
              ) : null}
              <span className="blog-ed-meta-item">
                <Clock size={14} aria-hidden="true" /> {readTimeLabel}
              </span>
              {blog.author ? (
                <span className="blog-ed-meta-item">
                  Written by <strong>{blog.author}</strong>
                </span>
              ) : null}
            </div>

            <div className="blog-ed-share" aria-label="Share this article">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`${blog.title} — ${pageUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="blog-ed-share-btn"
              >
                <MessageCircle size={14} aria-hidden="true" /> WhatsApp
              </a>
              <button type="button" className="blog-ed-share-btn" onClick={handleCopyLink}>
                {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                {copied ? "Copied" : "Copy link"}
              </button>
              <button type="button" className="blog-ed-share-btn" onClick={handleShare}>
                <Share2 size={14} aria-hidden="true" /> Share
              </button>
            </div>
          </div>

          {coverSrc ? (
            <figure className="blog-ed-cover">
              <img src={coverSrc} alt={blog.title} width="1200" height="560" loading="eager" />
            </figure>
          ) : null}

          {blog.description ? <p className="blog-ed-lead">{blog.description}</p> : null}
        </div>
      </header>

      {/* MAIN 2-COLUMN EDITORIAL BODY */}
      <div className="blog-ed-container blog-ed-layout">
        <div>
          {/* Mobile Collapsible Table of Contents */}
          {toc.length > 1 ? (
            <div className="blog-ed-mobile-toc">
              <button
                type="button"
                className="blog-ed-mobile-toc-btn"
                onClick={() => setMobileTocOpen((o) => !o)}
                aria-expanded={mobileTocOpen}
              >
                <span>
                  <List size={16} aria-hidden="true" /> Table of Contents
                </span>
                <ChevronDown
                  size={17}
                  style={{ transform: mobileTocOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}
                  aria-hidden="true"
                />
              </button>
              {mobileTocOpen ? (
                <nav className="blog-ed-mobile-toc-list" aria-label="Article sections">
                  <ol>
                    {toc.map((item) => (
                      <li key={item.id}>
                        <a href={`#${item.id}`} onClick={() => setMobileTocOpen(false)}>
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              ) : null}
            </div>
          ) : null}

          <div className="blog-ed-prose" dangerouslySetInnerHTML={{ __html: safeHtml }} />

          {blog.tags ? (
            <div className="blog-ed-tags">
              <span className="blog-ed-tags-label">Tags:</span>
              {blog.tags
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean)
                .map((tag) => (
                  <span key={tag} className="blog-ed-tag">
                    #{tag}
                  </span>
                ))}
            </div>
          ) : null}

          <div className="blog-ed-footer-actions">
            <Link to="/blogs" className="blog-ed-back-btn">
              <ArrowLeft size={15} aria-hidden="true" /> Back to Blogs
            </Link>
            <button type="button" className="blog-ed-back-btn" onClick={handleShare}>
              <Share2 size={15} aria-hidden="true" /> Share Article
            </button>
          </div>
        </div>

        {/* STICKY RIGHT SIDEBAR */}
        <aside className="blog-ed-sidebar" aria-label="Article navigation and trip planning">
          {toc.length > 1 ? (
            <nav className="blog-ed-toc-card" aria-label="Table of contents">
              <h2 className="blog-ed-toc-title">
                <List size={15} aria-hidden="true" /> Table of Contents
              </h2>
              <ul className="blog-ed-toc-list">
                {toc.map((item) => (
                  <li key={item.id} style={item.level === "h3" ? { paddingLeft: "12px" } : undefined}>
                    <a href={`#${item.id}`}>{item.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}

          <div className="blog-ed-cta-card">
            <h3>Planning your next trip?</h3>
            <p>Talk to our travel experts and get a personalised itinerary crafted around your dates.</p>
            <Link to="/contact" className="blog-ed-cta-primary">
              Enquire Now <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="blog-ed-cta-wa"
              onClick={() => trackContact({ channel: "blog_sidebar_whatsapp", contentName: blog.title })}
            >
              <MessageCircle size={15} aria-hidden="true" /> Chat on WhatsApp
            </a>
          </div>

          {related.length > 0 ? (
            <div className="blog-ed-related-card">
              <h3>Related Articles</h3>
              <div className="blog-ed-related-list">
                {related.map((r) => (
                  <Link key={r.id || r.slug} to={`/blogs/${r.slug}`} className="blog-ed-related-item">
                    {r.image ? (
                      <img src={uploadUrl(r.image) || r.image} alt={r.title} loading="lazy" />
                    ) : null}
                    <div>
                      <strong>{r.title}</strong>
                      {r.read_time ? <span>{r.read_time}</span> : null}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </aside>
      </div>
    </article>
  );
}
