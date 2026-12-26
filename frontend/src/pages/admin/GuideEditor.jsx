import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Image as ImageIcon,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import AdminSidebar from "../../components/admin/AdminSidebar";
import { guideService } from "../../services/guideService";
import { apiFetch } from "../../services/apiClient";
import { uploadUrl } from "../../utils/imageUrl";
import "../../styles/admin/AdminAddPackage.css";
import "../../styles/admin/AdminPromo.css";

function resolveImg(src) {
  if (!src) return "";
  if (/^https?:\/\//i.test(src) || src.startsWith("data:")) return src;
  if (src.startsWith("/uploads/")) return uploadUrl(src.replace(/^\/uploads\//, ""));
  return uploadUrl(src);
}

function toSlug(val = "") {
  return String(val)
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const emptyOverview = () => ({
  duration: "",
  destinations: "",
  startPoint: "",
  endPoint: "",
  travelStyle: "",
  idealFor: "",
});

const TEMPLATES = [
  {
    id: "simple",
    label: "Simple Travel Guide",
    desc: "Title, cover photo, sections & FAQs",
    category: "Travel Guide",
    blocks: { overview: false, days: false, cost: false, bestTime: false, tips: true, faqs: true },
  },
  {
    id: "cost",
    label: "Trip Cost Guide",
    desc: "Budget table + how to reach + FAQs",
    category: "Cost Guide",
    blocks: { overview: false, days: false, cost: true, bestTime: false, tips: true, faqs: true },
  },
  {
    id: "itinerary",
    label: "Day-by-Day Itinerary",
    desc: "Quick facts + day cards + tips + FAQs",
    category: "Itinerary Guide",
    blocks: { overview: true, days: true, cost: false, bestTime: false, tips: true, faqs: true },
  },
  {
    id: "seasonal",
    label: "Best Time to Visit",
    desc: "Season breakdown + packing tips + FAQs",
    category: "Seasonal Guide",
    blocks: { overview: false, days: false, cost: false, bestTime: true, tips: true, faqs: true },
  },
];

export default function GuideEditor() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [destinations, setDestinations] = useState([]);

  // Core simple fields
  const [title, setTitle] = useState("");
  const [h1, setH1] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManual, setSlugManual] = useState(isEdit);
  const [metaDescription, setMetaDescription] = useState("");
  const [intro, setIntro] = useState("");
  const [category, setCategory] = useState("Travel Guide");
  const [destinationName, setDestinationName] = useState("");
  const [destinationSlug, setDestinationSlug] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [coverImageAlt, setCoverImageAlt] = useState("");
  const [author, setAuthor] = useState("CITraveller Editorial Team");
  const [isPublished, setIsPublished] = useState(true);

  // Content blocks
  const [tripOverview, setTripOverview] = useState(emptyOverview());
  const [sections, setSections] = useState([{ heading: "", body: "" }]);
  const [days, setDays] = useState([]);
  const [costTable, setCostTable] = useState([]);
  const [bestTime, setBestTime] = useState([]);
  const [travelTips, setTravelTips] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [relatedLinks, setRelatedLinks] = useState([]);
  const [extraBlocks, setExtraBlocks] = useState({});

  // Progressive disclosure toggles (keeps screen clean for non-tech admins)
  const [showBlocks, setShowBlocks] = useState({
    overview: false,
    days: false,
    cost: false,
    bestTime: false,
    tips: false,
    faqs: true,
    seo: false,
  });

  useEffect(() => {
    apiFetch("/api/destinations")
      .then((r) => r.json())
      .then((d) => setDestinations(Array.isArray(d) ? d : d?.data || []))
      .catch(() => setDestinations([]));
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    setLoading(true);
    guideService
      .get(id)
      .then((g) => {
        if (!active || !g) return;
        setTitle(g.title || "");
        setH1(g.h1 || g.title || "");
        setSlug(g.slug || "");
        setSlugManual(true);
        setMetaDescription(g.metaDescription || "");
        setIntro(g.intro || "");
        setCategory(g.category || "Travel Guide");
        setDestinationName(g.destinationName || g.destination || "");
        setDestinationSlug(g.destinationSlug || toSlug(g.destinationName || g.destination || ""));
        setCoverImage(g.coverImage || "");
        setCoverImageAlt(g.coverImageAlt || "");
        setAuthor(g.author || "CITraveller Editorial Team");
        setIsPublished(g.isPublished !== false);

        const ov = { ...emptyOverview(), ...(g.tripOverview || {}) };
        setTripOverview(ov);
        const loadedDays = Array.isArray(g.days) ? g.days : [];
        const loadedCost = Array.isArray(g.costTable) ? g.costTable : [];
        const loadedSecs = Array.isArray(g.sections)
          ? g.sections.map((s) => ({
              heading: s.heading || "",
              body: s.body || (Array.isArray(s.paragraphs) ? s.paragraphs.join("\n\n") : ""),
            }))
          : [];
        const loadedBest = Array.isArray(g.bestTime)
          ? g.bestTime
          : Array.isArray(g.bestTime?.seasons)
            ? g.bestTime.seasons
            : [];
        const loadedTips = Array.isArray(g.travelTips) ? g.travelTips : [];
        const loadedFaqs = Array.isArray(g.faqs) ? g.faqs : [];

        setDays(loadedDays);
        setCostTable(loadedCost);
        setSections(loadedSecs.length ? loadedSecs : [{ heading: "", body: "" }]);
        setBestTime(loadedBest);
        setTravelTips(loadedTips);
        setFaqs(loadedFaqs);
        setRelatedLinks(Array.isArray(g.relatedLinks) ? g.relatedLinks : []);
        setExtraBlocks({
          ...(g.routeMap ? { routeMap: g.routeMap } : {}),
          ...(g.budget ? { budget: g.budget } : {}),
          ...(g.relatedDestinations ? { relatedDestinations: g.relatedDestinations } : {}),
          ...(g.relatedGuides ? { relatedGuides: g.relatedGuides } : {}),
        });

        setShowBlocks({
          overview: Object.values(ov).some(Boolean),
          days: loadedDays.length > 0,
          cost: loadedCost.length > 0,
          bestTime: loadedBest.length > 0,
          tips: loadedTips.length > 0,
          faqs: loadedFaqs.length > 0,
          seo: false,
        });
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load travel guide.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const applyTemplate = (tpl) => {
    setCategory(tpl.category);
    setShowBlocks((prev) => ({ ...prev, ...tpl.blocks }));
    if (tpl.blocks.days && days.length === 0) addDay();
    if (tpl.blocks.cost && costTable.length === 0) addCostRow();
    if (tpl.blocks.bestTime && bestTime.length === 0) addSeason();
    if (tpl.blocks.tips && travelTips.length === 0) addTip();
    if (tpl.blocks.faqs && faqs.length === 0) addFaq();
  };

  const handleImageUpload = async (key, file, onDone) => {
    if (!file) return;
    setError("");
    setUploadingKey(key);
    try {
      const res = await guideService.uploadImage(file);
      onDone(res.filename);
    } catch (err) {
      setError(err.message || "Could not upload image.");
    } finally {
      setUploadingKey("");
    }
  };

  // Helpers
  const addSection = () => setSections((p) => [...p, { heading: "", body: "" }]);
  const updateSection = (i, patch) => setSections((p) => p.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));
  const removeSection = (i) => setSections((p) => p.filter((_, idx) => idx !== i));

  const addDay = () =>
    setDays((p) => [
      ...p,
      {
        day: p.length + 1,
        title: "",
        destination: destinationName || "",
        distance: "",
        driveTime: "",
        overnight: "",
        image: "",
        description: "",
        placesToVisit: [],
        notes: "",
      },
    ]);
  const updateDay = (i, patch) => setDays((p) => p.map((d, idx) => (idx === i ? { ...d, ...patch } : d)));
  const removeDay = (i) => setDays((p) => p.filter((_, idx) => idx !== i).map((d, idx) => ({ ...d, day: idx + 1 })));
  const moveDay = (i, dir) => {
    const next = i + dir;
    if (next < 0 || next >= days.length) return;
    setDays((p) => {
      const copy = [...p];
      [copy[i], copy[next]] = [copy[next], copy[i]];
      return copy.map((d, idx) => ({ ...d, day: idx + 1 }));
    });
  };

  const addCostRow = () => setCostTable((p) => [...p, { item: "", budget: "", midRange: "" }]);
  const updateCostRow = (i, patch) => setCostTable((p) => p.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  const removeCostRow = (i) => setCostTable((p) => p.filter((_, idx) => idx !== i));

  const addSeason = () => setBestTime((p) => [...p, { season: "", months: "", label: "Best", summary: "", considerations: "" }]);
  const updateSeason = (i, patch) => setBestTime((p) => p.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));
  const removeSeason = (i) => setBestTime((p) => p.filter((_, idx) => idx !== i));

  const addTip = () => setTravelTips((p) => [...p, { title: "", text: "" }]);
  const updateTip = (i, patch) => setTravelTips((p) => p.map((t, idx) => (idx === i ? { ...t, ...patch } : t)));
  const removeTip = (i) => setTravelTips((p) => p.filter((_, idx) => idx !== i));

  const addFaq = () => setFaqs((p) => [...p, { question: "", answer: "" }]);
  const updateFaq = (i, patch) => setFaqs((p) => p.map((f, idx) => (idx === i ? { ...f, ...patch } : f)));
  const removeFaq = (i) => setFaqs((p) => p.filter((_, idx) => idx !== i));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!h1.trim()) {
      setError("Please enter a Guide Title.");
      return;
    }
    const cleanSlug = toSlug(slug || h1);
    const cleanedSections = sections
      .filter((s) => s.heading.trim() || s.body.trim())
      .map((s) => ({
        heading: s.heading.trim(),
        body: s.body.trim(),
        paragraphs: s.body
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean),
      }));

    const payload = {
      ...extraBlocks,
      slug: cleanSlug,
      title: (title || `${h1.trim()} | CITraveller`).trim(),
      h1: h1.trim(),
      metaDescription: (metaDescription || intro || h1).trim().slice(0, 160),
      intro: intro.trim(),
      category,
      destinationName: destinationName.trim(),
      destinationSlug: toSlug(destinationSlug || destinationName),
      coverImage,
      coverImageAlt: (coverImageAlt || h1).trim(),
      author: author.trim() || "CITraveller Editorial Team",
      isPublished,
      tripOverview: showBlocks.overview && Object.values(tripOverview).some(Boolean) ? tripOverview : null,
      sections: cleanedSections,
      days: showBlocks.days ? days : [],
      costTable: showBlocks.cost ? costTable.filter((r) => r.item || r.budget || r.midRange) : [],
      bestTime: showBlocks.bestTime ? bestTime.filter((s) => s.season || s.summary) : [],
      travelTips: showBlocks.tips ? travelTips.filter((t) => t.title || t.text) : [],
      faqs: showBlocks.faqs ? faqs.filter((f) => f.question && f.answer) : [],
      relatedLinks,
    };

    setSaving(true);
    try {
      const saved = isEdit
        ? await guideService.update(id, payload)
        : await guideService.create(payload);
      setMessage(isEdit ? "Travel guide updated!" : "Travel guide published!");
      setSlug(saved.slug || cleanSlug);
      if (!isEdit && saved?.id) {
        navigate(`/admin/guides/edit/${saved.id}`, { replace: true });
      }
    } catch (err) {
      setError(err.message || "Could not save travel guide.");
    } finally {
      setSaving(false);
    }
  };

  const toggleBlock = (key, adder, list) => {
    setShowBlocks((prev) => {
      const next = !prev[key];
      if (next && adder && Array.isArray(list) && list.length === 0) {
        adder();
      }
      return { ...prev, [key]: next };
    });
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc" }}>
      <AdminSidebar />
      <div className="aap-root" style={{ flex: 1, overflow: "auto" }}>
        <div className="aap-topbar">
          <button type="button" className="aap-back-btn" onClick={() => navigate("/admin/guides")}>
            <ArrowLeft size={14} /> All Guides
          </button>
          <div>
            <h1 className="aap-title">{isEdit ? "Edit Travel Guide" : "Write a New Travel Guide"}</h1>
            <p className="aap-topbar-sub">Simple step-by-step editor — SEO &amp; Table of Contents are created automatically</p>
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: 10, alignItems: "center" }}>
            {slug ? (
              <a
                href={`/guides/${slug}`}
                target="_blank"
                rel="noreferrer"
                className="aap-preview-link"
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                <ExternalLink size={14} /> Preview Live
              </a>
            ) : null}
          </div>
        </div>

        {loading ? (
          <div className="aap-form"><p className="aap-section-note">Loading travel guide...</p></div>
        ) : (
          <form className="aap-form" onSubmit={handleSubmit} style={{ maxWidth: 920 }}>
            {error ? <div className="aap-error">{error}</div> : null}
            {message ? <div className="aap-success">{message}</div> : null}

            {/* Quick Start Templates (for new guides) */}
            {!isEdit ? (
              <section className="aap-section">
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                  <Sparkles size={16} color="#d97706" />
                  <h3 className="aap-section-title" style={{ margin: 0 }}>Choose a Quick Template (Optional)</h3>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 10 }}>
                  {TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => applyTemplate(tpl)}
                      style={{
                        textAlign: "left",
                        padding: "12px 14px",
                        borderRadius: 12,
                        border: category === tpl.category ? "2px solid #f59e0b" : "1px solid #e2e8f0",
                        background: category === tpl.category ? "#fffbeb" : "#ffffff",
                        cursor: "pointer",
                      }}
                    >
                      <strong style={{ display: "block", fontSize: 13.5, color: "#0f172a" }}>{tpl.label}</strong>
                      <span style={{ fontSize: 12, color: "#64748b" }}>{tpl.desc}</span>
                    </button>
                  ))}
                </div>
              </section>
            ) : null}

            {/* ── 1. ESSENTIALS ────────────────────────────────────────────── */}
            <section className="aap-section">
              <div className="destination-admin-section-head">
                <div>
                  <h3 className="aap-section-title" style={{ margin: 0 }}>1. Guide Title &amp; Cover Photo</h3>
                  <p style={{ margin: "4px 0 0", fontSize: 12.5, color: "#64748b" }}>
                    Everything required to publish a clean, magazine-style travel guide
                  </p>
                </div>
                <label className="destination-toggle">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                  />
                  {isPublished ? "Published (Visible on site)" : "Saved as Draft"}
                </label>
              </div>

              <label className="aap-field full" style={{ marginTop: 14 }}>
                <span className="aap-field-label">Guide Title *</span>
                <input
                  className="aap-input"
                  required
                  value={h1}
                  onChange={(e) => {
                    setH1(e.target.value);
                    if (!isEdit) setTitle(`${e.target.value} | CITraveller`);
                    if (!slugManual) setSlug(toSlug(e.target.value));
                  }}
                  placeholder="e.g., 5-Day Kerala Itinerary: Munnar, Thekkady & Alleppey"
                />
              </label>

              <div className="aap-grid-2" style={{ marginTop: 12 }}>
                <label className="aap-field">
                  <span className="aap-field-label">Destination</span>
                  <select
                    className="aap-input"
                    value={destinationName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDestinationName(val);
                      const found = destinations.find((d) => d.name === val);
                      setDestinationSlug(found?.slug || toSlug(val));
                    }}
                  >
                    <option value="">Select destination (shows matching packages)</option>
                    {destinations.map((d) => (
                      <option key={d.id || d.slug} value={d.name}>{d.name}</option>
                    ))}
                    {destinationName && !destinations.some((d) => d.name === destinationName) ? (
                      <option value={destinationName}>{destinationName}</option>
                    ) : null}
                  </select>
                </label>

                <label className="aap-field">
                  <span className="aap-field-label">Guide Type</span>
                  <select className="aap-input" value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="Travel Guide">Travel Guide</option>
                    <option value="Cost Guide">Trip Cost Guide</option>
                    <option value="Itinerary Guide">Itinerary Guide</option>
                    <option value="Seasonal Guide">Best Time to Visit</option>
                  </select>
                </label>
              </div>

              <label className="aap-field full" style={{ marginTop: 12 }}>
                <span className="aap-field-label">Short Introduction</span>
                <textarea
                  className="aap-input"
                  rows={3}
                  value={intro}
                  onChange={(e) => setIntro(e.target.value)}
                  placeholder="Write 2–3 welcoming sentences explaining what travellers will learn in this guide..."
                />
              </label>

              {/* Cover Photo Upload */}
              <div style={{ marginTop: 14 }}>
                <span className="aap-field-label" style={{ display: "block", marginBottom: 6 }}>Cover Photo</span>
                {coverImage ? (
                  <div style={{ position: "relative", borderRadius: 12, overflow: "hidden", border: "1px solid #e2e8f0" }}>
                    <img
                      src={resolveImg(coverImage)}
                      alt={coverImageAlt || h1}
                      style={{ width: "100%", height: 220, objectFit: "cover", display: "block" }}
                    />
                    <div style={{ position: "absolute", top: 10, right: 10, display: "flex", gap: 8 }}>
                      <label style={{ background: "#fff", color: "#0f172a", padding: "6px 12px", borderRadius: 8, fontSize: 12.5, fontWeight: 600, cursor: "pointer", boxShadow: "0 2px 8px rgba(0,0,0,0.15)" }}>
                        Change Photo
                        <input
                          type="file"
                          accept="image/*"
                          hidden
                          onChange={(e) => handleImageUpload("cover", e.target.files?.[0], (fn) => setCoverImage(fn))}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setCoverImage("")}
                        style={{ background: "#ef4444", color: "#fff", border: "none", borderRadius: 8, padding: "6px 10px", cursor: "pointer" }}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <label
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      padding: 28,
                      border: "2px dashed #cbd5e1",
                      borderRadius: 12,
                      background: "#f8fafc",
                      cursor: "pointer",
                    }}
                  >
                    <ImageIcon size={24} color="#d97706" />
                    <span style={{ fontSize: 14, fontWeight: 600, color: "#334155" }}>
                      {uploadingKey === "cover" ? "Uploading..." : "Click to upload a wide cover photo"}
                    </span>
                    <span style={{ fontSize: 12, color: "#64748b" }}>Recommended: Landscape photo (JPG, PNG, or WebP)</span>
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => handleImageUpload("cover", e.target.files?.[0], (fn) => setCoverImage(fn))}
                    />
                  </label>
                )}
              </div>
            </section>

            {/* ── 2. MAIN ARTICLE SECTIONS ─────────────────────────────────── */}
            <section className="aap-section">
              <div className="destination-admin-section-head">
                <div>
                  <h3 className="aap-section-title" style={{ margin: 0 }}>2. Write Your Guide Sections</h3>
                  <p style={{ margin: "4px 0 0", fontSize: 12.5, color: "#64748b" }}>
                    Each heading automatically appears in the Table of Contents on the right side
                  </p>
                </div>
                <button type="button" className="aap-add-incl-btn" onClick={addSection}>
                  <Plus size={14} /> Add Section
                </button>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 14 }}>
                {sections.map((sec, idx) => (
                  <div key={idx} style={{ padding: 16, borderRadius: 12, border: "1px solid #e2e8f0", background: "#ffffff" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                      <strong style={{ fontSize: 13, color: "#475569" }}>Section {idx + 1}</strong>
                      {sections.length > 1 ? (
                        <button type="button" className="aap-list-remove-btn" onClick={() => removeSection(idx)}>
                          <Trash2 size={14} />
                        </button>
                      ) : null}
                    </div>
                    <input
                      className="aap-input"
                      style={{ marginBottom: 10 }}
                      value={sec.heading}
                      onChange={(e) => updateSection(idx, { heading: e.target.value })}
                      placeholder="Section Heading (e.g., How to Reach Munnar from Kochi)"
                    />
                    <textarea
                      className="aap-input"
                      rows={4}
                      value={sec.body}
                      onChange={(e) => updateSection(idx, { body: e.target.value })}
                      placeholder="Write your paragraphs here. Leave a blank line between paragraphs."
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* ── 3. OPTIONAL EXTRA BLOCKS BAR ─────────────────────────────── */}
            <section className="aap-section">
              <h3 className="aap-section-title" style={{ margin: "0 0 6px" }}>3. Add Optional Sections (Click to Turn On)</h3>
              <p style={{ margin: "0 0 14px", fontSize: 12.5, color: "#64748b" }}>
                Only turn on the sections you need for this guide — unused sections stay hidden automatically.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {[
                  { key: "overview", label: "Trip Quick Facts" },
                  { key: "days", label: "Day-by-Day Itinerary", adder: addDay, list: days },
                  { key: "cost", label: "Cost Breakdown Table", adder: addCostRow, list: costTable },
                  { key: "bestTime", label: "Best Time to Visit", adder: addSeason, list: bestTime },
                  { key: "tips", label: "Travel Tips", adder: addTip, list: travelTips },
                  { key: "faqs", label: "FAQs", adder: addFaq, list: faqs },
                ].map((item) => {
                  const active = showBlocks[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => toggleBlock(item.key, item.adder, item.list)}
                      style={{
                        padding: "8px 14px",
                        borderRadius: 999,
                        border: active ? "1.5px solid #f59e0b" : "1px solid #cbd5e1",
                        background: active ? "#fffbeb" : "#ffffff",
                        color: active ? "#92400e" : "#334155",
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      {active ? "✓ " : "+ "}
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Optional: Trip Quick Facts */}
            {showBlocks.overview ? (
              <section className="aap-section">
                <h3 className="aap-section-title">Trip Quick Facts</h3>
                <div className="aap-grid-2">
                  <label className="aap-field">
                    <span className="aap-field-label">Duration</span>
                    <input className="aap-input" value={tripOverview.duration} onChange={(e) => setTripOverview({ ...tripOverview, duration: e.target.value })} placeholder="e.g., 5 Days / 4 Nights" />
                  </label>
                  <label className="aap-field">
                    <span className="aap-field-label">Places Covered</span>
                    <input className="aap-input" value={tripOverview.destinations} onChange={(e) => setTripOverview({ ...tripOverview, destinations: e.target.value })} placeholder="e.g., Munnar, Thekkady, Alleppey" />
                  </label>
                  <label className="aap-field">
                    <span className="aap-field-label">Starting Point</span>
                    <input className="aap-input" value={tripOverview.startPoint} onChange={(e) => setTripOverview({ ...tripOverview, startPoint: e.target.value })} placeholder="e.g., Kochi" />
                  </label>
                  <label className="aap-field">
                    <span className="aap-field-label">Ending Point</span>
                    <input className="aap-input" value={tripOverview.endPoint} onChange={(e) => setTripOverview({ ...tripOverview, endPoint: e.target.value })} placeholder="e.g., Kochi" />
                  </label>
                </div>
              </section>
            ) : null}

            {/* Optional: Day-by-Day Itinerary */}
            {showBlocks.days ? (
              <section className="aap-section">
                <div className="destination-admin-section-head">
                  <h3 className="aap-section-title" style={{ margin: 0 }}>Day-by-Day Itinerary</h3>
                  <button type="button" className="aap-add-incl-btn" onClick={addDay}>
                    <Plus size={14} /> Add Day
                  </button>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 12 }}>
                  {days.map((d, idx) => (
                    <div key={idx} style={{ padding: 16, borderRadius: 12, border: "1px solid #e2e8f0", background: "#fff" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                        <strong>Day {idx + 1}</strong>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button type="button" className="aap-back-btn" onClick={() => moveDay(idx, -1)} disabled={idx === 0}><ArrowUp size={13} /></button>
                          <button type="button" className="aap-back-btn" onClick={() => moveDay(idx, 1)} disabled={idx === days.length - 1}><ArrowDown size={13} /></button>
                          <button type="button" className="aap-list-remove-btn" onClick={() => removeDay(idx)}><Trash2 size={14} /></button>
                        </div>
                      </div>
                      <div className="aap-grid-2">
                        <input className="aap-input" value={d.title || ""} onChange={(e) => updateDay(idx, { title: e.target.value })} placeholder="Day Heading (e.g., Kochi to Munnar)" />
                        <input className="aap-input" value={d.overnight || ""} onChange={(e) => updateDay(idx, { overnight: e.target.value })} placeholder="Overnight Stay (e.g., Munnar)" />
                      </div>
                      <textarea className="aap-input" rows={3} style={{ marginTop: 10 }} value={d.description || ""} onChange={(e) => updateDay(idx, { description: e.target.value })} placeholder="Describe what travellers see and do on this day..." />
                      <div style={{ marginTop: 10, display: "flex", gap: 10, alignItems: "center" }}>
                        <label className="aap-back-btn" style={{ cursor: "pointer" }}>
                          <Upload size={13} /> {uploadingKey === `day-${idx}` ? "Uploading..." : d.image ? "Change Day Photo" : "Add Day Photo"}
                          <input type="file" accept="image/*" hidden onChange={(e) => handleImageUpload(`day-${idx}`, e.target.files?.[0], (fn) => updateDay(idx, { image: fn }))} />
                        </label>
                        {d.image ? <img src={resolveImg(d.image)} alt="" style={{ height: 42, width: 64, objectFit: "cover", borderRadius: 6 }} /> : null}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Optional: Cost Table */}
            {showBlocks.cost ? (
              <section className="aap-section">
                <div className="destination-admin-section-head">
                  <h3 className="aap-section-title" style={{ margin: 0 }}>Cost Breakdown Table</h3>
                  <button type="button" className="aap-add-incl-btn" onClick={addCostRow}>
                    <Plus size={14} /> Add Row
                  </button>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
                  {costTable.map((row, idx) => (
                    <div key={idx} style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr auto", gap: 8 }}>
                      <input className="aap-input" value={row.item || row.category || ""} onChange={(e) => updateCostRow(idx, { item: e.target.value })} placeholder="Expense (e.g., Hotels 4 Nights)" />
                      <input className="aap-input" value={row.budget || ""} onChange={(e) => updateCostRow(idx, { budget: e.target.value })} placeholder="Budget option" />
                      <input className="aap-input" value={row.midRange || ""} onChange={(e) => updateCostRow(idx, { midRange: e.target.value })} placeholder="Comfort option" />
                      <button type="button" className="aap-list-remove-btn" onClick={() => removeCostRow(idx)}><Trash2 size={14} /></button>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Optional: Best Time to Visit */}
            {showBlocks.bestTime ? (
              <section className="aap-section">
                <div className="destination-admin-section-head">
                  <h3 className="aap-section-title" style={{ margin: 0 }}>Best Time to Visit</h3>
                  <button type="button" className="aap-add-incl-btn" onClick={addSeason}>
                    <Plus size={14} /> Add Season
                  </button>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 12 }}>
                  {bestTime.map((s, idx) => (
                    <div key={idx} style={{ padding: 14, borderRadius: 12, border: "1px solid #e2e8f0", background: "#fff" }}>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 8, marginBottom: 8 }}>
                        <input className="aap-input" value={s.season || ""} onChange={(e) => updateSeason(idx, { season: e.target.value })} placeholder="Season (e.g., Winter)" />
                        <input className="aap-input" value={s.months || ""} onChange={(e) => updateSeason(idx, { months: e.target.value })} placeholder="Months (e.g., Oct – Feb)" />
                        <button type="button" className="aap-list-remove-btn" onClick={() => removeSeason(idx)}><Trash2 size={14} /></button>
                      </div>
                      <textarea className="aap-input" rows={2} value={s.summary || ""} onChange={(e) => updateSeason(idx, { summary: e.target.value })} placeholder="What to expect in this season..." />
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Optional: Travel Tips */}
            {showBlocks.tips ? (
              <section className="aap-section">
                <div className="destination-admin-section-head">
                  <h3 className="aap-section-title" style={{ margin: 0 }}>Practical Travel Tips</h3>
                  <button type="button" className="aap-add-incl-btn" onClick={addTip}>
                    <Plus size={14} /> Add Tip
                  </button>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
                  {travelTips.map((t, idx) => (
                    <div key={idx} style={{ display: "grid", gridTemplateColumns: "1fr 2fr auto", gap: 8 }}>
                      <input className="aap-input" value={t.title || ""} onChange={(e) => updateTip(idx, { title: e.target.value })} placeholder="Tip title (e.g., Packing)" />
                      <input className="aap-input" value={t.text || t.detail || ""} onChange={(e) => updateTip(idx, { text: e.target.value })} placeholder="Short practical advice..." />
                      <button type="button" className="aap-list-remove-btn" onClick={() => removeTip(idx)}><Trash2 size={14} /></button>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Optional: FAQs */}
            {showBlocks.faqs ? (
              <section className="aap-section">
                <div className="destination-admin-section-head">
                  <h3 className="aap-section-title" style={{ margin: 0 }}>Frequently Asked Questions (FAQs)</h3>
                  <button type="button" className="aap-add-incl-btn" onClick={addFaq}>
                    <Plus size={14} /> Add Question
                  </button>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 12 }}>
                  {faqs.map((f, idx) => (
                    <div key={idx} style={{ padding: 14, borderRadius: 12, border: "1px solid #e2e8f0", background: "#fff" }}>
                      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                        <input className="aap-input" style={{ flex: 1 }} value={f.question || ""} onChange={(e) => updateFaq(idx, { question: e.target.value })} placeholder={`Question ${idx + 1}`} />
                        <button type="button" className="aap-list-remove-btn" onClick={() => removeFaq(idx)}><Trash2 size={14} /></button>
                      </div>
                      <textarea className="aap-input" rows={2} value={f.answer || ""} onChange={(e) => updateFaq(idx, { answer: e.target.value })} placeholder="Clear, helpful answer..." />
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Collapsible Google & SEO Settings (Auto-filled) */}
            <section className="aap-section">
              <button
                type="button"
                onClick={() => setShowBlocks((p) => ({ ...p, seo: !p.seo }))}
                style={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  background: "transparent",
                  border: "none",
                  padding: 0,
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <div>
                  <h3 className="aap-section-title" style={{ margin: 0 }}>Google &amp; SEO Settings (Auto-filled)</h3>
                  <p style={{ margin: "4px 0 0", fontSize: 12.5, color: "#64748b" }}>
                    URL: /guides/{slug || toSlug(h1) || "your-guide-title"} · Click to customize if needed
                  </p>
                </div>
                {showBlocks.seo ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>

              {showBlocks.seo ? (
                <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 12 }}>
                  <div className="aap-grid-2">
                    <label className="aap-field">
                      <span className="aap-field-label">URL Slug (/guides/...)</span>
                      <input
                        className="aap-input"
                        value={slug}
                        onChange={(e) => {
                          setSlugManual(true);
                          setSlug(toSlug(e.target.value));
                        }}
                      />
                    </label>
                    <label className="aap-field">
                      <span className="aap-field-label">Author Name</span>
                      <input className="aap-input" value={author} onChange={(e) => setAuthor(e.target.value)} />
                    </label>
                  </div>
                  <label className="aap-field full">
                    <span className="aap-field-label">Google Title</span>
                    <input className="aap-input" value={title} onChange={(e) => setTitle(e.target.value)} />
                  </label>
                  <label className="aap-field full">
                    <span className="aap-field-label">Google Search Summary (Meta Description)</span>
                    <textarea className="aap-input" rows={2} value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} />
                  </label>
                </div>
              ) : null}
            </section>

            <div className="aap-actions">
              <button type="button" className="aap-cancel-btn" onClick={() => navigate("/admin/guides")}>
                Cancel
              </button>
              <button type="submit" className="aap-submit-btn" disabled={saving}>
                <Save size={15} /> {saving ? "Saving..." : isEdit ? "Save Changes" : "Publish Travel Guide"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
