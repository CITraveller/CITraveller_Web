import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import { apiFetch } from "../../services/apiClient";
import { ArrowLeft, CheckCircle, ExternalLink, Image as ImageIcon, Send } from "lucide-react";

const CATEGORIES = [
  "Adventure",
  "Honeymoon",
  "Family",
  "Cultural",
  "Beach",
  "Hill Stations",
  "Heritage",
  "Wildlife",
  "Spiritual",
  "Luxury",
  "Budget",
  "International",
];

const toBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

function computeReadTime(html = "") {
  const words = String(html).replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(2, Math.round(words / 200))} min read`;
}

export default function BlogComposer({ blogId = null }) {
  const isEdit = Boolean(blogId);
  const navigate = useNavigate();
  const quillRef = useRef(null);
  const quillInstance = useRef(null);
  const coverInputRef = useRef(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    tags: "",
    author: "CITraveller Editorial Team",
    readTime: "",
    status: "published",
  });
  const [slug, setSlug] = useState("");
  const [coverPreview, setCoverPreview] = useState("");
  const [coverBase64, setCoverBase64] = useState("");
  const [initialHtml, setInitialHtml] = useState("");
  const [dataLoaded, setDataLoaded] = useState(!isEdit);
  const [saving, setSaving] = useState(false);
  const [autoReadTime, setAutoReadTime] = useState("2 min read");
  const [toast, setToast] = useState({ show: false, msg: "", type: "success" });

  const showToast = (msg, type = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type: "success" }), 3500);
  };

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    apiFetch(`/api/blogs/${blogId}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active || !data.success || !data.blog) return;
        const b = data.blog;
        setForm({
          title: b.title || "",
          description: b.description || "",
          category: b.category || "",
          tags: b.tags || "",
          author: b.author || "CITraveller Editorial Team",
          readTime: b.read_time || "",
          status: b.status || "published",
        });
        setSlug(b.slug || "");
        if (b.image) {
          setCoverPreview(b.image);
          setCoverBase64(b.image);
        }
        setInitialHtml(b.content || "");
        setAutoReadTime(computeReadTime(b.content || ""));
      })
      .catch((err) => console.error(err))
      .finally(() => {
        if (active) setDataLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [blogId, isEdit]);

  useEffect(() => {
    if (!dataLoaded || quillInstance.current || !quillRef.current) return;
    const initQuill = () => {
      if (!window.Quill || !quillRef.current || quillInstance.current) return;
      const q = new window.Quill(quillRef.current, {
        modules: {
          toolbar: {
            container: [
              [{ header: [2, 3, false] }],
              ["bold", "italic", "underline"],
              [{ list: "ordered" }, { list: "bullet" }],
              ["blockquote", "link", "image"],
              ["clean"],
            ],
            handlers: {
              image: () => {
                const input = document.createElement("input");
                input.setAttribute("type", "file");
                input.setAttribute("accept", "image/*");
                input.click();
                input.onchange = () => {
                  const file = input.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = (e) => {
                    const range = q.getSelection(true);
                    q.insertEmbed(range.index, "image", e.target.result);
                    q.setSelection(range.index + 1);
                  };
                  reader.readAsDataURL(file);
                };
              },
            },
          },
          clipboard: { matchVisual: false },
        },
        theme: "snow",
        placeholder: "Start writing your travel story here... Use Heading 2 for each main section.",
      });
      if (initialHtml) {
        q.root.innerHTML = initialHtml;
      }
      q.on("text-change", () => {
        setAutoReadTime(computeReadTime(q.root.innerHTML));
      });
      quillInstance.current = q;
    };

    if (!document.getElementById("quill-css")) {
      const link = document.createElement("link");
      link.id = "quill-css";
      link.rel = "stylesheet";
      link.href = "https://cdn.jsdelivr.net/npm/quill@1.3.7/dist/quill.snow.css";
      document.head.appendChild(link);
    }
    if (!window.Quill) {
      if (!document.getElementById("quill-js")) {
        const script = document.createElement("script");
        script.id = "quill-js";
        script.src = "https://cdn.jsdelivr.net/npm/quill@1.3.7/dist/quill.min.js";
        script.onload = initQuill;
        document.head.appendChild(script);
      }
    } else {
      initQuill();
    }
  }, [dataLoaded, initialHtml]);

  const handleCoverChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const b64 = await toBase64(file);
    setCoverBase64(b64);
    setCoverPreview(b64);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const content = quillInstance.current?.root?.innerHTML || "";
    if (!form.title.trim()) {
      showToast("Please enter a blog title", "error");
      return;
    }
    if (!content || content === "<p><br></p>") {
      showToast("Please write some blog content before publishing", "error");
      return;
    }

    setSaving(true);
    try {
      const endpoint = isEdit ? `/api/blogs/${blogId}` : "/api/blogs";
      const method = isEdit ? "PUT" : "POST";
      const res = await apiFetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title.trim(),
          content,
          image: coverBase64 || "",
          description: form.description.trim(),
          category: form.category,
          tags: form.tags.trim(),
          author: form.author.trim() || "CITraveller Editorial Team",
          read_time: form.readTime.trim() || autoReadTime,
          status: form.status,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(isEdit ? "Blog updated successfully!" : "Blog published successfully!");
        setTimeout(() => navigate("/admin/blogs"), 1200);
      } else {
        showToast(data.message || "Could not save blog", "error");
      }
    } catch (err) {
      showToast("Network error: " + err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "10px 14px",
    borderRadius: "10px",
    border: "1px solid #cbd5e1",
    fontSize: "14px",
    outline: "none",
    background: "#ffffff",
    boxSizing: "border-box",
    fontFamily: "inherit",
    color: "#0f172a",
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc", fontFamily: "'Inter', system-ui, sans-serif" }}>
      <AdminSidebar />
      <div style={{ flex: 1, padding: "28px 36px", overflowY: "auto" }}>
        <style>{`
          .ql-editor { min-height: 360px; font-size: 16px; line-height: 1.8; font-family: inherit; color: #1e293b; }
          .ql-toolbar.ql-snow { border-radius: 12px 12px 0 0; border-color: #e2e8f0; background: #f8fafc; }
          .ql-container.ql-snow { border-radius: 0 0 12px 12px; border-color: #e2e8f0; background: #fff; }
          .ql-editor h2 { font-size: 1.45rem; font-weight: 700; color: #0f172a; margin-top: 1.2rem; }
          .ql-editor h3 { font-size: 1.15rem; font-weight: 700; color: #0f172a; }
          .ql-editor blockquote { border-left: 3px solid #f59e0b; padding-left: 14px; color: #475569; font-style: italic; }
          .blog-composer-grid { display: grid; grid-template-columns: minmax(0, 1fr) 310px; gap: 24px; align-items: start; max-width: 1180px; }
          @media (max-width: 960px) { .blog-composer-grid { grid-template-columns: 1fr; } }
        `}</style>

        {/* Top Bar */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 24, maxWidth: 1180 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              type="button"
              onClick={() => navigate("/admin/blogs")}
              style={{ width: 38, height: 38, borderRadius: 10, border: "1px solid #e2e8f0", background: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
              aria-label="Back to Blogs"
            >
              <ArrowLeft size={18} color="#475569" />
            </button>
            <div>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#0f172a" }}>
                {isEdit ? "Edit Blog Post" : "Write a New Blog Post"}
              </h1>
              <p style={{ margin: "2px 0 0", fontSize: 13, color: "#64748b" }}>
                Clean editorial writer — Table of Contents &amp; reading time are handled automatically
              </p>
            </div>
          </div>

          {isEdit && slug ? (
            <a
              href={`/blogs/${slug}`}
              target="_blank"
              rel="noreferrer"
              style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 10, border: "1px solid #e2e8f0", background: "#fff", color: "#0f172a", fontSize: 13, fontWeight: 600, textDecoration: "none" }}
            >
              <ExternalLink size={14} /> View Live Post
            </a>
          ) : null}
        </div>

        {toast.show ? (
          <div style={{
            maxWidth: 1180,
            marginBottom: 16,
            padding: "12px 16px",
            borderRadius: 12,
            background: toast.type === "error" ? "#fef2f2" : "#ecfdf5",
            border: `1px solid ${toast.type === "error" ? "#fecaca" : "#bbf7d0"}`,
            color: toast.type === "error" ? "#b91c1c" : "#15803d",
            fontSize: 14,
            fontWeight: 600,
          }}>
            {toast.msg}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="blog-composer-grid">
          {/* LEFT: WRITING WORKSPACE */}
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e2e8f0", padding: 22 }}>
              <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#334155", marginBottom: 6 }}>
                Article Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Top 5 Places to Visit in India This Monsoon"
                style={{ ...inputStyle, fontSize: 18, fontWeight: 700, padding: "12px 14px", marginBottom: 16 }}
              />

              <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#334155", marginBottom: 6 }}>
                Short Intro / Summary <span style={{ fontWeight: 400, color: "#64748b" }}>(shown under the title &amp; on blog cards)</span>
              </label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Write 1–2 engaging sentences introducing this article..."
                style={{ ...inputStyle, resize: "vertical" }}
              />
            </div>

            <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e2e8f0", padding: 22 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}>Article Body *</span>
                <span style={{ fontSize: 12, color: "#64748b", background: "#f1f5f9", padding: "4px 10px", borderRadius: 999 }}>
                  Tip: Use <strong>Heading 2</strong> for each main section to auto-build the Table of Contents
                </span>
              </div>
              <div ref={quillRef} />
            </div>
          </div>

          {/* RIGHT: SIMPLE PUBLISH SETTINGS */}
          <aside style={{ display: "flex", flexDirection: "column", gap: 16, position: "sticky", top: 20 }}>
            {/* Publish Card */}
            <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e2e8f0", padding: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}>Publish Settings</span>
                <span style={{ fontSize: 12, color: "#64748b" }}>{autoReadTime}</span>
              </div>

              <label style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#475569", marginBottom: 6 }}>Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                style={{ ...inputStyle, marginBottom: 14 }}
              >
                <option value="published">Published (Live on website)</option>
                <option value="draft">Draft (Hidden)</option>
              </select>

              <button
                type="submit"
                disabled={saving}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  padding: "12px 16px",
                  borderRadius: 12,
                  border: "none",
                  background: "linear-gradient(135deg, #FFD700, #FFA500)",
                  color: "#0f172a",
                  fontSize: 14.5,
                  fontWeight: 700,
                  cursor: saving ? "not-allowed" : "pointer",
                }}
              >
                {isEdit ? <CheckCircle size={16} /> : <Send size={16} />}
                {saving ? "Saving..." : isEdit ? "Save Changes" : "Publish Blog"}
              </button>
            </div>

            {/* Cover Photo */}
            <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e2e8f0", padding: 20 }}>
              <p style={{ margin: "0 0 10px", fontSize: 14, fontWeight: 700, color: "#0f172a" }}>Cover Photo</p>
              {coverPreview ? (
                <div>
                  <img
                    src={coverPreview}
                    alt="Cover preview"
                    style={{ width: "100%", height: 150, objectFit: "cover", borderRadius: 10, marginBottom: 10 }}
                  />
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      type="button"
                      onClick={() => coverInputRef.current?.click()}
                      style={{ flex: 1, padding: "8px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}
                    >
                      Change
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCoverBase64("");
                        setCoverPreview("");
                      }}
                      style={{ padding: "8px 12px", borderRadius: 8, border: "none", background: "#fee2e2", color: "#b91c1c", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => coverInputRef.current?.click()}
                  style={{
                    border: "2px dashed #cbd5e1",
                    borderRadius: 12,
                    padding: "24px 12px",
                    textAlign: "center",
                    cursor: "pointer",
                    background: "#f8fafc",
                  }}
                >
                  <ImageIcon size={24} color="#d97706" style={{ marginBottom: 6 }} />
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#334155" }}>Click to upload photo</p>
                  <p style={{ margin: "4px 0 0", fontSize: 11.5, color: "#64748b" }}>Wide landscape photo works best</p>
                </div>
              )}
              <input ref={coverInputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleCoverChange} />
            </div>

            {/* Category, Author, Tags */}
            <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e2e8f0", padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#475569", marginBottom: 6 }}>Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} style={inputStyle}>
                  <option value="">Choose category</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#475569", marginBottom: 6 }}>Author Name</label>
                <input
                  type="text"
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                  placeholder="CITraveller Editorial Team"
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#475569", marginBottom: 6 }}>Tags (comma separated)</label>
                <input
                  type="text"
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  placeholder="monsoon, kerala, travel tips"
                  style={inputStyle}
                />
              </div>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
