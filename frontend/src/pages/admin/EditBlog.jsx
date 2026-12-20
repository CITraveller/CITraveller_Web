import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminSidebar from "../../components/admin/AdminSidebar";
import { apiFetch } from "../../services/apiClient";
import { Image as ImageIcon, ArrowLeft, CheckCircle } from "lucide-react";

const CATEGORIES = [
  "Adventure","Honeymoon","Family","Cultural","Beach","Hill Stations",
  "Heritage","Wildlife","Spiritual","Luxury","Budget","International",
];

const toBase64 = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = reject;
  reader.readAsDataURL(file);
});

export default function EditBlog() {
  const { id } = useParams();
  const navigate = useNavigate();
  const quillRef = useRef(null);
  const quillInstance = useRef(null);
  const coverInputRef = useRef(null);

  const [form, setForm] = useState({ title: "", description: "", category: "", tags: "", author: "", readTime: "", status: "published" });
  const [coverPreview, setCoverPreview] = useState("");
  const [coverBase64, setCoverBase64] = useState("");
  const [blogContent, setBlogContent] = useState("");
  const [dataLoaded, setDataLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ show: false, msg: "", type: "success" });

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const res = await apiFetch(`/api/blogs/${id}`);
        const data = await res.json();
        if (data.success) {
          const b = data.blog;
          setForm({ title: b.title||"", description: b.description||"", category: b.category||"", tags: b.tags||"", author: b.author||"", readTime: b.read_time||"", status: b.status||"published" });
          if (b.image) { setCoverPreview(b.image); setCoverBase64(b.image); }
          setBlogContent(b.content || "");
        }
      } catch (err) { console.error(err); }
      finally { setDataLoaded(true); }
    };
    fetchBlog();
  }, [id]);

  useEffect(() => {
    if (!dataLoaded || quillInstance.current || !quillRef.current) return;
    const initQuill = () => {
      if (!window.Quill || !quillRef.current || quillInstance.current) return;
      const q = new window.Quill(quillRef.current, {
        modules: {
          toolbar: {
            container: [[{ header: [1,2,3,false] }],["bold","italic","underline","strike"],[{ color:[] },{ background:[] }],[{ list:"ordered" },{ list:"bullet" }],["blockquote","code-block"],["link","image"],[{ align:[] }],["clean"]],
            handlers: {
              image: () => {
                const input = document.createElement("input");
                input.setAttribute("type","file"); input.setAttribute("accept","image/*"); input.click();
                input.onchange = () => {
                  const file = input.files[0]; if (!file) return;
                  const reader = new FileReader();
                  reader.onload = (e) => { const range = q.getSelection(true); q.insertEmbed(range.index,"image",e.target.result); q.setSelection(range.index+1); };
                  reader.readAsDataURL(file);
                };
              },
            },
          },
          clipboard: { matchVisual: false },
        },
        theme: "snow",
      });
      quillInstance.current = q;
      if (blogContent) q.root.innerHTML = blogContent;
    };

    if (!document.getElementById("quill-css")) {
      const link = document.createElement("link"); link.id = "quill-css"; link.rel = "stylesheet";
      link.href = "https://cdn.jsdelivr.net/npm/quill@1.3.7/dist/quill.snow.css"; document.head.appendChild(link);
    }
    if (!window.Quill) {
      if (!document.getElementById("quill-js")) {
        const script = document.createElement("script"); script.id = "quill-js";
        script.src = "https://cdn.jsdelivr.net/npm/quill@1.3.7/dist/quill.min.js";
        script.onload = initQuill; document.head.appendChild(script);
      }
    } else { initQuill(); }
  }, [dataLoaded, blogContent]);

  const handleCoverChange = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    const b64 = await toBase64(file); setCoverBase64(b64); setCoverPreview(b64);
  };

  const showToast = (msg, type = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type: "success" }), 3500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const content = quillInstance.current?.root?.innerHTML || "";
      if (!form.title.trim()) { showToast("Blog title is required", "error"); setSaving(false); return; }
      const res = await apiFetch(`/api/blogs/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: form.title, content, image: coverBase64||"", description: form.description, category: form.category, tags: form.tags, author: form.author, read_time: form.readTime, status: form.status }),
      });
      const data = await res.json();
      if (data.success) { showToast("Blog updated successfully! ✅"); setTimeout(() => navigate("/admin/blogs"), 1500); }
      else { showToast(data.message || "Update failed", "error"); }
    } catch (err) { showToast("Network error: " + err.message, "error"); }
    setSaving(false);
  };

  const inputStyle = { width: "100%", padding: "11px 16px", borderRadius: "12px", border: "1.5px solid #e2e8f0", fontSize: "14px", outline: "none", background: "#f8fafc", boxSizing: "border-box", fontFamily: "inherit" };
  const focusStyle = { borderColor: "#FFA500", background: "#fff" };

  if (!dataLoaded) return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc" }}>
      <AdminSidebar />
      <div style={{ flex: 1, padding: "32px 40px" }}>
        <div style={{ maxWidth: "860px", display: "flex", flexDirection: "column", gap: "20px" }}>
          {[220, 320, 280].map((h, i) => (
            <div key={i} style={{ height: `${h}px`, background: "#f1f5f9", borderRadius: "20px", animation: "pulse 1.5s ease infinite" }} />
          ))}
        </div>
      </div>
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}`}</style>
    </div>
  );

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc", fontFamily: "'Inter', system-ui, sans-serif" }}>
      <AdminSidebar />
      <div style={{ flex: 1, padding: "32px 40px", overflowY: "auto" }}>
        <style>{`.ql-editor{min-height:280px;font-size:15px;line-height:1.8;font-family:inherit}.ql-toolbar.ql-snow{border-radius:12px 12px 0 0;border-color:#e2e8f0;background:#f9fafb}.ql-container.ql-snow{border-radius:0 0 12px 12px;border-color:#e2e8f0}.ql-editor blockquote{border-left:4px solid #FFA500;padding-left:1rem;color:#64748b;font-style:italic}`}</style>

        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "28px" }}>
          <button onClick={() => navigate("/admin/blogs")} style={{ width: "38px", height: "38px", borderRadius: "10px", border: "1px solid #e2e8f0", background: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ArrowLeft size={18} color="#64748b" />
          </button>
          <div>
            <h1 style={{ margin: 0, fontSize: "24px", fontWeight: "800", color: "#0f172a" }}>Edit Blog</h1>
            <p style={{ margin: "3px 0 0", fontSize: "13px", color: "#64748b" }}>Update and save your blog post</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ maxWidth: "860px", display: "flex", flexDirection: "column", gap: "20px", paddingBottom: "40px" }}>

          {/* Cover Image */}
          <div style={{ background: "#fff", borderRadius: "20px", border: "1px solid #e2e8f0", padding: "24px" }}>
            <p style={{ margin: "0 0 14px", fontSize: "14px", fontWeight: "700", color: "#0f172a" }}>Cover Image</p>
            {coverPreview ? (
              <div style={{ position: "relative" }}>
                <img src={coverPreview} alt="Cover" style={{ width: "100%", height: "220px", objectFit: "cover", borderRadius: "12px" }} />
                <div style={{ position: "absolute", top: "12px", right: "12px", display: "flex", gap: "8px" }}>
                  <button type="button" onClick={() => coverInputRef.current?.click()}
                    style={{ padding: "7px 14px", borderRadius: "8px", background: "#fff", border: "none", fontWeight: "600", fontSize: "12px", cursor: "pointer", boxShadow: "0 2px 8px rgba(0,0,0,0.15)" }}>Change</button>
                  <button type="button" onClick={() => { setCoverBase64(""); setCoverPreview(""); }}
                    style={{ padding: "7px 14px", borderRadius: "8px", background: "#ef4444", border: "none", color: "#fff", fontWeight: "600", fontSize: "12px", cursor: "pointer" }}>Remove</button>
                </div>
              </div>
            ) : (
              <div onClick={() => coverInputRef.current?.click()} style={{
                border: "2px dashed #e2e8f0", borderRadius: "16px", height: "180px",
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "10px", cursor: "pointer",
              }}
                onMouseEnter={e => e.currentTarget.style.borderColor = "#FFA500"}
                onMouseLeave={e => e.currentTarget.style.borderColor = "#e2e8f0"}
              >
                <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: "#fff8e7", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <ImageIcon size={22} color="#FFA500" />
                </div>
                <p style={{ margin: 0, fontSize: "14px", fontWeight: "600", color: "#64748b" }}>Click to upload cover image</p>
              </div>
            )}
            <input ref={coverInputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleCoverChange} />
          </div>

          {/* Blog Details */}
          <div style={{ background: "#fff", borderRadius: "20px", border: "1px solid #e2e8f0", padding: "24px", display: "flex", flexDirection: "column", gap: "16px" }}>
            <p style={{ margin: "0 0 4px", fontSize: "16px", fontWeight: "700", color: "#0f172a", borderBottom: "1px solid #f1f5f9", paddingBottom: "12px" }}>Blog Details</p>

            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#374151", marginBottom: "6px" }}>Blog Title *</label>
              <input type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})} style={inputStyle}
                onFocus={e => Object.assign(e.target.style, focusStyle)} onBlur={e => Object.assign(e.target.style, { borderColor: "#e2e8f0", background: "#f8fafc" })} required />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#374151", marginBottom: "6px" }}>Short Description</label>
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={2} style={{ ...inputStyle, resize: "none" }}
                onFocus={e => Object.assign(e.target.style, focusStyle)} onBlur={e => Object.assign(e.target.style, { borderColor: "#e2e8f0", background: "#f8fafc" })} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "16px" }}>
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#374151", marginBottom: "6px" }}>Category</label>
                <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} style={inputStyle}>
                  <option value="">Select category</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#374151", marginBottom: "6px" }}>Author Name</label>
                <input type="text" value={form.author} onChange={e => setForm({...form, author: e.target.value})} style={inputStyle}
                  onFocus={e => Object.assign(e.target.style, focusStyle)} onBlur={e => Object.assign(e.target.style, { borderColor: "#e2e8f0", background: "#f8fafc" })} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#374151", marginBottom: "6px" }}>Read Time</label>
                <input type="text" value={form.readTime} onChange={e => setForm({...form, readTime: e.target.value})} style={inputStyle}
                  onFocus={e => Object.assign(e.target.style, focusStyle)} onBlur={e => Object.assign(e.target.style, { borderColor: "#e2e8f0", background: "#f8fafc" })} />
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#374151", marginBottom: "6px" }}>Tags <span style={{ color: "#94a3b8", fontWeight: "400" }}>(comma separated)</span></label>
              <input type="text" value={form.tags} onChange={e => setForm({...form, tags: e.target.value})
              } style={inputStyle}
                onFocus={e => Object.assign(e.target.style, focusStyle)} onBlur={e => Object.assign(e.target.style, { borderColor: "#e2e8f0", background: "#f8fafc" })} />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#374151", marginBottom: "10px" }}>Publish Status</label>
              <div style={{ display: "flex", gap: "10px" }}>
                {[{ val: "published", label: "🚀 Published" }, { val: "draft", label: "📝 Draft" }].map(({ val, label }) => (
                  <button key={val} type="button" onClick={() => setForm({...form, status: val})}
                    style={{
                      padding: "10px 20px", borderRadius: "12px", fontSize: "13px", fontWeight: "600", cursor: "pointer", border: "1.5px solid",
                      background: form.status === val ? "linear-gradient(135deg, #FFD700, #FFA500)" : "#fff",
                      borderColor: form.status === val ? "transparent" : "#e2e8f0",
                      color: form.status === val ? "#0f172a" : "#64748b",
                    }}>{label}</button>
                ))}
              </div>
            </div>
          </div>

          {/* Rich Text Editor */}
          <div style={{ background: "#fff", borderRadius: "20px", border: "1px solid #e2e8f0", padding: "24px" }}>
            <p style={{ margin: "0 0 14px", fontSize: "16px", fontWeight: "700", color: "#0f172a" }}>Blog Content *</p>
            <div ref={quillRef} />
          </div>

          {/* Submit */}
          <div style={{ display: "flex", gap: "12px" }}>
            <button type="submit" disabled={saving} style={{
              flex: 1, padding: "14px", borderRadius: "14px", border: "none",
              background: saving ? "#94a3b8" : "linear-gradient(135deg, #FFD700, #FFA500)",
              color: "#0f172a", fontSize: "15px", fontWeight: "700",
              cursor: saving ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
              boxShadow: saving ? "none" : "0 4px 14px rgba(255,165,0,0.35)",
            }}>
              {saving ? "Saving..." : <><CheckCircle size={16} />Update Blog</>}
            </button>
            <button type="button" onClick={() => navigate("/admin/blogs")}
              style={{ padding: "14px 24px", borderRadius: "14px", border: "1.5px solid #e2e8f0", background: "#fff", fontSize: "14px", fontWeight: "600", color: "#64748b", cursor: "pointer" }}>
              Cancel
            </button>
          </div>
        </form>

        {toast.show && (
          <div style={{ position: "fixed", bottom: "24px", right: "24px", padding: "14px 20px", borderRadius: "12px", background: toast.type === "error" ? "#ef4444" : "#10b981", color: "#fff", fontSize: "14px", fontWeight: "600", boxShadow: "0 8px 24px rgba(0,0,0,0.15)", zIndex: 100 }}>
            {toast.msg}
          </div>
        )}
      </div>
    </div>
  );
}
