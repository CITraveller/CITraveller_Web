import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink, Plus, Save, Trash2, Upload, X } from "lucide-react";
import AdminSidebar from "../../components/admin/AdminSidebar";
import { guideService } from "../../services/guideService";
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

export default function GuideEditor() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Basic & SEO fields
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

  // Structured sections
  const [tripOverview, setTripOverview] = useState(emptyOverview());
  const [days, setDays] = useState([]);
  const [costTable, setCostTable] = useState([]);
  const [sections, setSections] = useState([]);
  const [bestTime, setBestTime] = useState([]);
  const [travelTips, setTravelTips] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [relatedLinks, setRelatedLinks] = useState([]);
  // Preserve extra structured blocks (e.g. routeMap, budget, relatedDestinations, relatedGuides)
  const [extraBlocks, setExtraBlocks] = useState({});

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
        setDestinationName(g.destinationName || "");
        setDestinationSlug(g.destinationSlug || "");
        setCoverImage(g.coverImage || "");
        setCoverImageAlt(g.coverImageAlt || "");
        setAuthor(g.author || "CITraveller Editorial Team");
        setIsPublished(g.isPublished !== false);
        setTripOverview({ ...emptyOverview(), ...(g.tripOverview || {}) });
        setDays(Array.isArray(g.days) ? g.days : []);
        setCostTable(Array.isArray(g.costTable) ? g.costTable : []);
        setSections(Array.isArray(g.sections) ? g.sections : []);
        setBestTime(Array.isArray(g.bestTime) ? g.bestTime : []);
        setTravelTips(Array.isArray(g.travelTips) ? g.travelTips : []);
        setFaqs(Array.isArray(g.faqs) ? g.faqs : []);
        setRelatedLinks(Array.isArray(g.relatedLinks) ? g.relatedLinks : []);
        setExtraBlocks({
          ...(g.routeMap ? { routeMap: g.routeMap } : {}),
          ...(g.budget ? { budget: g.budget } : {}),
          ...(g.relatedDestinations ? { relatedDestinations: g.relatedDestinations } : {}),
          ...(g.relatedGuides ? { relatedGuides: g.relatedGuides } : {}),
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

  // Day helpers
  const addDay = () =>
    setDays((prev) => [
      ...prev,
      {
        day: prev.length + 1,
        title: "",
        destination: destinationName || "",
        route: "",
        distance: "",
        driveTime: "",
        overnight: "",
        meals: "",
        image: "",
        imageAlt: "",
        description: "",
        placesToVisit: [],
        activities: [],
        notes: "",
      },
    ]);
  const updateDay = (idx, patch) =>
    setDays((prev) => prev.map((d, i) => (i === idx ? { ...d, ...patch } : d)));
  const removeDay = (idx) =>
    setDays((prev) => prev.filter((_, i) => i !== idx).map((d, i) => ({ ...d, day: i + 1 })));
  const moveDay = (idx, dir) => {
    const next = idx + dir;
    if (next < 0 || next >= days.length) return;
    setDays((prev) => {
      const copy = [...prev];
      [copy[idx], copy[next]] = [copy[next], copy[idx]];
      return copy.map((d, i) => ({ ...d, day: i + 1 }));
    });
  };

  // Cost table helpers
  const addCostRow = () =>
    setCostTable((prev) => [...prev, { item: "", budget: "", midRange: "", luxury: "" }]);
  const updateCostRow = (idx, patch) =>
    setCostTable((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  const removeCostRow = (idx) =>
    setCostTable((prev) => prev.filter((_, i) => i !== idx));

  // Content section helpers
  const addSection = () =>
    setSections((prev) => [...prev, { heading: "", body: "", bullets: [] }]);
  const updateSection = (idx, patch) =>
    setSections((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  const removeSection = (idx) =>
    setSections((prev) => prev.filter((_, i) => i !== idx));

  // Best time helpers
  const addSeason = () =>
    setBestTime((prev) => [...prev, { season: "", months: "", summary: "", considerations: "" }]);
  const updateSeason = (idx, patch) =>
    setBestTime((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  const removeSeason = (idx) =>
    setBestTime((prev) => prev.filter((_, i) => i !== idx));

  // Tips helpers
  const addTip = () => setTravelTips((prev) => [...prev, { title: "", detail: "" }]);
  const updateTip = (idx, patch) =>
    setTravelTips((prev) => prev.map((t, i) => (i === idx ? { ...t, ...patch } : t)));
  const removeTip = (idx) => setTravelTips((prev) => prev.filter((_, i) => i !== idx));

  // FAQ helpers
  const addFaq = () => setFaqs((prev) => [...prev, { q: "", a: "" }]);
  const updateFaq = (idx, patch) =>
    setFaqs((prev) => prev.map((f, i) => (i === idx ? { ...f, ...patch } : f)));
  const removeFaq = (idx) => setFaqs((prev) => prev.filter((_, i) => i !== idx));

  // Related links helpers
  const addLink = () => setRelatedLinks((prev) => [...prev, { label: "", to: "" }]);
  const updateLink = (idx, patch) =>
    setRelatedLinks((prev) => prev.map((l, i) => (i === idx ? { ...l, ...patch } : l)));
  const removeLink = (idx) => setRelatedLinks((prev) => prev.filter((_, i) => i !== idx));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    const effectiveH1 = (h1 || title).trim();
    const effectiveTitle = (title || h1).trim();
    if (!effectiveTitle) {
      setError("Guide title / H1 is required.");
      return;
    }

    const hasOverview = Object.values(tripOverview).some((v) => String(v || "").trim());

    const payload = {
      ...extraBlocks,
      slug: (slug || toSlug(effectiveH1)).trim(),
      title: effectiveTitle,
      h1: effectiveH1,
      metaTitle: effectiveTitle,
      metaDescription: metaDescription.trim(),
      intro: intro.trim(),
      category: category.trim() || "Travel Guide",
      destinationName: destinationName.trim(),
      destinationSlug: (destinationSlug || toSlug(destinationName)).trim(),
      coverImage: coverImage.trim(),
      coverImageAlt: coverImageAlt.trim(),
      author: author.trim() || "CITraveller Editorial Team",
      isPublished,
      ...(hasOverview ? { tripOverview } : { tripOverview: null }),
      days: days.filter((d) => d.title?.trim() || d.description?.trim()),
      costTable: costTable.filter((r) => r.item?.trim()),
      sections: sections.filter((s) => s.heading?.trim() || s.body?.trim()),
      bestTime: bestTime.filter((b) => b.season?.trim() || b.summary?.trim()),
      travelTips: travelTips.filter((t) => t.title?.trim() || t.detail?.trim()),
      faqs: faqs.filter((f) => (f.q || f.question)?.trim() && (f.a || f.answer)?.trim()),
      relatedLinks: relatedLinks.filter((l) => l.label?.trim() && l.to?.trim()),
    };

    setSaving(true);
    try {
      const saved = isEdit
        ? await guideService.update(id, payload)
        : await guideService.create(payload);
      setMessage(isEdit ? "Travel guide saved." : "Travel guide created.");
      setSlug(saved.slug || payload.slug);
      if (!isEdit && saved?.id) {
        navigate(`/admin/guides/edit/${saved.id}`, { replace: true });
      }
    } catch (err) {
      setError(err.message || "Could not save travel guide.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#F5F0E8" }}>
      <AdminSidebar />
      <div className="aap-root" style={{ flex: 1, overflow: "auto" }}>
        <div className="aap-topbar">
          <button type="button" className="aap-back-btn" onClick={() => navigate("/admin/guides")}>
            <ArrowLeft size={14} /> Back to Travel Guides
          </button>
          <div>
            <h1 className="aap-title">{isEdit ? "Edit Travel Guide" : "Create Travel Guide"}</h1>
          </div>
          {slug ? (
            <a
              href={`/guides/${slug}`}
              target="_blank"
              rel="noreferrer"
              className="aap-preview-link"
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <ExternalLink size={14} /> View live page
            </a>
          ) : null}
        </div>

        {loading ? (
          <div className="aap-form"><p className="aap-section-note">Loading travel guide...</p></div>
        ) : (
          <form className="aap-form" onSubmit={handleSubmit}>
            {error ? <div className="aap-error">{error}</div> : null}
            {message ? <div className="aap-success">{message}</div> : null}

            {/* ── 1. BASICS, COVER IMAGE & SEO ─────────────────────────────── */}
            <section className="aap-section">
              <div className="destination-admin-section-head">
                <h3 className="aap-section-title">Basic Details &amp; SEO Metadata</h3>
                <label className="destination-toggle">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                  />
                  Published (live on website &amp; sitemap)
                </label>
              </div>

              <div className="aap-grid-2">
                <label className="aap-field">
                  <span className="aap-field-label">Page Heading (H1) *</span>
                  <input
                    className="aap-input"
                    required
                    value={h1}
                    onChange={(e) => {
                      setH1(e.target.value);
                      if (!title) setTitle(e.target.value);
                      if (!slugManual) setSlug(toSlug(e.target.value));
                    }}
                    placeholder="e.g., Kerala Trip Cost from Pune & Mumbai (2026)"
                  />
                </label>
                <label className="aap-field">
                  <span className="aap-field-label">URL Slug (/guides/...) *</span>
                  <input
                    className="aap-input"
                    required
                    value={slug}
                    onChange={(e) => {
                      setSlugManual(true);
                      setSlug(toSlug(e.target.value));
                    }}
                    placeholder="kerala-trip-cost-from-pune-mumbai"
                  />
                </label>
              </div>

              <div className="aap-grid-2">
                <label className="aap-field">
                  <span className="aap-field-label">SEO Title Tag</span>
                  <input
                    className="aap-input"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Kerala Trip Cost from Pune & Mumbai | CITraveller"
                  />
                </label>
                <label className="aap-field">
                  <span className="aap-field-label">Guide Category</span>
                  <select className="aap-input" value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="Travel Guide">Travel Guide</option>
                    <option value="Cost Guide">Cost Guide</option>
                    <option value="Itinerary Guide">Itinerary Guide</option>
                    <option value="Seasonal Guide">Seasonal Guide</option>
                  </select>
                </label>
              </div>

              <div className="aap-grid-2">
                <label className="aap-field">
                  <span className="aap-field-label">Destination Name (for matching packages)</span>
                  <input
                    className="aap-input"
                    value={destinationName}
                    onChange={(e) => {
                      setDestinationName(e.target.value);
                      if (!destinationSlug) setDestinationSlug(toSlug(e.target.value));
                    }}
                    placeholder="e.g., Kerala"
                  />
                </label>
                <label className="aap-field">
                  <span className="aap-field-label">Destination Slug (links to /destinations/...)</span>
                  <input
                    className="aap-input"
                    value={destinationSlug}
                    onChange={(e) => setDestinationSlug(toSlug(e.target.value))}
                    placeholder="e.g., kerala"
                  />
                </label>
              </div>

              <label className="aap-field full">
                <span className="aap-field-label">SEO Meta Description (140–160 chars)</span>
                <textarea
                  className="aap-input"
                  rows={2}
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  placeholder="Concise summary shown in Google search results..."
                />
              </label>

              <label className="aap-field full">
                <span className="aap-field-label">Hero Introduction Paragraph</span>
                <textarea
                  className="aap-input"
                  rows={3}
                  value={intro}
                  onChange={(e) => setIntro(e.target.value)}
                  placeholder="Engaging intro shown in the guide hero banner..."
                />
              </label>

              <div className="aap-grid-2" style={{ alignItems: "end" }}>
                <div>
                  <span className="aap-field-label" style={{ display: "block", marginBottom: 6 }}>
                    Hero Cover Image
                  </span>
                  {coverImage ? (
                    <div style={{ position: "relative", marginBottom: 8 }}>
                      <img
                        src={resolveImg(coverImage)}
                        alt={coverImageAlt || h1}
                        style={{ width: "100%", height: 150, objectFit: "cover", borderRadius: 10, border: "1px solid #e2e8f0" }}
                      />
                      <button
                        type="button"
                        onClick={() => setCoverImage("")}
                        title="Remove cover image"
                        style={{
                          position: "absolute", top: 6, right: 6, width: 26, height: 26,
                          borderRadius: "50%", border: "none", background: "rgba(15,23,42,0.75)",
                          color: "#fff", cursor: "pointer", display: "grid", placeItems: "center",
                        }}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : null}
                  <label className="aap-back-btn" style={{ display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                    <Upload size={14} />
                    {uploadingKey === "cover" ? "Uploading..." : coverImage ? "Replace Cover Image" : "Upload Cover Image"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      style={{ display: "none" }}
                      disabled={uploadingKey === "cover"}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleImageUpload("cover", f, setCoverImage);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>

                <div>
                  <label className="aap-field">
                    <span className="aap-field-label">Cover Image Alt Text</span>
                    <input
                      className="aap-input"
                      value={coverImageAlt}
                      onChange={(e) => setCoverImageAlt(e.target.value)}
                      placeholder="Descriptive alt text for SEO"
                    />
                  </label>
                  <label className="aap-field" style={{ marginTop: 10 }}>
                    <span className="aap-field-label">Author</span>
                    <input
                      className="aap-input"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                    />
                  </label>
                </div>
              </div>
            </section>

            {/* ── 2. TRIP OVERVIEW (OPTIONAL) ──────────────────────────────── */}
            <section className="aap-section">
              <h3 className="aap-section-title">Trip Overview Strip (Optional — great for itineraries)</h3>
              <div className="aap-grid-2">
                <label className="aap-field">
                  <span className="aap-field-label">Duration</span>
                  <input className="aap-input" value={tripOverview.duration || ""} onChange={(e) => setTripOverview({ ...tripOverview, duration: e.target.value })} placeholder="5 Days / 4 Nights" />
                </label>
                <label className="aap-field">
                  <span className="aap-field-label">Destinations Covered</span>
                  <input className="aap-input" value={tripOverview.destinations || ""} onChange={(e) => setTripOverview({ ...tripOverview, destinations: e.target.value })} placeholder="Munnar, Thekkady, Alleppey" />
                </label>
                <label className="aap-field">
                  <span className="aap-field-label">Starting Point</span>
                  <input className="aap-input" value={tripOverview.startPoint || ""} onChange={(e) => setTripOverview({ ...tripOverview, startPoint: e.target.value })} placeholder="Kochi" />
                </label>
                <label className="aap-field">
                  <span className="aap-field-label">Ending Point</span>
                  <input className="aap-input" value={tripOverview.endPoint || ""} onChange={(e) => setTripOverview({ ...tripOverview, endPoint: e.target.value })} placeholder="Kochi" />
                </label>
                <label className="aap-field">
                  <span className="aap-field-label">Travel Style</span>
                  <input className="aap-input" value={tripOverview.travelStyle || ""} onChange={(e) => setTripOverview({ ...tripOverview, travelStyle: e.target.value })} placeholder="Nature, sightseeing and backwaters" />
                </label>
                <label className="aap-field">
                  <span className="aap-field-label">Ideal Travellers</span>
                  <input className="aap-input" value={tripOverview.idealFor || ""} onChange={(e) => setTripOverview({ ...tripOverview, idealFor: e.target.value })} placeholder="Couples, families and leisure travellers" />
                </label>
              </div>
            </section>

            {/* ── 3. COST BREAKUP TABLE (OPTIONAL) ─────────────────────────── */}
            <section className="aap-section">
              <div className="destination-admin-section-head">
                <div>
                  <h3 className="aap-section-title">Trip Cost Table (Optional — for Cost Guides)</h3>
                  <p className="aap-section-note" style={{ margin: "4px 0 0" }}>
                    Powers the Budget / Mid-Range / Luxury cost breakdown table (like Kerala Trip Cost from Pune &amp; Mumbai).
                  </p>
                </div>
                <button type="button" className="aap-back-btn" onClick={addCostRow}>
                  <Plus size={14} /> Add cost row
                </button>
              </div>
              {costTable.map((row, idx) => (
                <div className="destination-admin-section" key={`cost-${idx}`}>
                  <div className="aap-grid-2">
                    <label className="aap-field">
                      <span className="aap-field-label">Expense Category</span>
                      <input className="aap-input" value={row.item || ""} onChange={(e) => updateCostRow(idx, { item: e.target.value })} placeholder="e.g., Return Flights" />
                    </label>
                    <label className="aap-field">
                      <span className="aap-field-label">Budget Estimate</span>
                      <input className="aap-input" value={row.budget || ""} onChange={(e) => updateCostRow(idx, { budget: e.target.value })} placeholder="e.g., ₹5,000 – ₹7,000" />
                    </label>
                    <label className="aap-field">
                      <span className="aap-field-label">Mid-Range Estimate</span>
                      <input className="aap-input" value={row.midRange || ""} onChange={(e) => updateCostRow(idx, { midRange: e.target.value })} placeholder="e.g., ₹8,000 – ₹12,000" />
                    </label>
                    <label className="aap-field">
                      <span className="aap-field-label">Luxury Estimate</span>
                      <input className="aap-input" value={row.luxury || ""} onChange={(e) => updateCostRow(idx, { luxury: e.target.value })} placeholder="e.g., ₹15,000+" />
                    </label>
                  </div>
                  <div className="aap-submit-row">
                    <button type="button" className="aap-back-btn" onClick={() => removeCostRow(idx)}>
                      <Trash2 size={13} /> Remove row
                    </button>
                  </div>
                </div>
              ))}
            </section>

            {/* ── 4. EDITORIAL CONTENT SECTIONS ────────────────────────────── */}
            <section className="aap-section">
              <div className="destination-admin-section-head">
                <div>
                  <h3 className="aap-section-title">Article Content Sections</h3>
                  <p className="aap-section-note" style={{ margin: "4px 0 0" }}>
                    Add structured prose &amp; bullet sections (ideal for cost guides, seasonal guides, and tips).
                  </p>
                </div>
                <button type="button" className="aap-back-btn" onClick={addSection}>
                  <Plus size={14} /> Add section
                </button>
              </div>
              {sections.map((sec, idx) => (
                <div className="destination-admin-section" key={`sec-${idx}`}>
                  <div className="destination-admin-section-head" style={{ marginBottom: 8 }}>
                    <strong>Section #{idx + 1}</strong>
                    <button type="button" className="aap-back-btn" onClick={() => removeSection(idx)}>
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                  <label className="aap-field full">
                    <span className="aap-field-label">Heading (H2)</span>
                    <input className="aap-input" value={sec.heading || ""} onChange={(e) => updateSection(idx, { heading: e.target.value })} placeholder="Section heading..." />
                  </label>
                  <label className="aap-field full">
                    <span className="aap-field-label">Body Text</span>
                    <textarea className="aap-input" rows={4} value={sec.body || ""} onChange={(e) => updateSection(idx, { body: e.target.value })} placeholder="Write clear, helpful travel advice..." />
                  </label>
                  <label className="aap-field full">
                    <span className="aap-field-label">Bullet Points (optional — one per line)</span>
                    <textarea
                      className="aap-input"
                      rows={3}
                      value={(Array.isArray(sec.bullets) ? sec.bullets : []).join("\n")}
                      onChange={(e) =>
                        updateSection(idx, {
                          bullets: e.target.value.split("\n").map((b) => b.trim()).filter(Boolean),
                        })
                      }
                    />
                  </label>
                </div>
              ))}
            </section>

            {/* ── 5. DAY-BY-DAY ITINERARY CARDS (OPTIONAL) ─────────────────── */}
            <section className="aap-section">
              <div className="destination-admin-section-head">
                <div>
                  <h3 className="aap-section-title">Day-by-Day Itinerary Cards (Optional)</h3>
                  <p className="aap-section-note" style={{ margin: "4px 0 0" }}>
                    Add day cards with photos, driving distance, places to visit, activities, and practical notes.
                  </p>
                </div>
                <button type="button" className="aap-back-btn" onClick={addDay}>
                  <Plus size={14} /> Add day
                </button>
              </div>
              {days.map((day, idx) => (
                <div className="destination-admin-section" key={`day-${idx}`}>
                  <div className="destination-admin-section-head" style={{ marginBottom: 8 }}>
                    <strong>Day {day.day || idx + 1}{day.title ? ` — ${day.title}` : ""}</strong>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button type="button" className="aap-back-btn" onClick={() => moveDay(idx, -1)} disabled={idx === 0}><ArrowUp size={13} /></button>
                      <button type="button" className="aap-back-btn" onClick={() => moveDay(idx, 1)} disabled={idx === days.length - 1}><ArrowDown size={13} /></button>
                      <button type="button" className="aap-back-btn" onClick={() => removeDay(idx)}><Trash2 size={13} /> Delete</button>
                    </div>
                  </div>

                  <div className="aap-grid-2">
                    <label className="aap-field">
                      <span className="aap-field-label">Day Title *</span>
                      <input className="aap-input" value={day.title || ""} onChange={(e) => updateDay(idx, { title: e.target.value })} placeholder="Kochi to Munnar – Scenic Mountain Journey" />
                    </label>
                    <label className="aap-field">
                      <span className="aap-field-label">Route</span>
                      <input className="aap-input" value={day.route || ""} onChange={(e) => updateDay(idx, { route: e.target.value })} placeholder="Kochi → Munnar" />
                    </label>
                    <label className="aap-field">
                      <span className="aap-field-label">Approx. Distance</span>
                      <input className="aap-input" value={day.distance || ""} onChange={(e) => updateDay(idx, { distance: e.target.value })} placeholder="Approx. 130 km" />
                    </label>
                    <label className="aap-field">
                      <span className="aap-field-label">Driving Time</span>
                      <input className="aap-input" value={day.driveTime || ""} onChange={(e) => updateDay(idx, { driveTime: e.target.value })} placeholder="Approx. 4 hours" />
                    </label>
                    <label className="aap-field">
                      <span className="aap-field-label">Overnight Stay</span>
                      <input className="aap-input" value={day.overnight || ""} onChange={(e) => updateDay(idx, { overnight: e.target.value })} placeholder="Munnar" />
                    </label>
                    <label className="aap-field">
                      <span className="aap-field-label">Meals (optional)</span>
                      <input className="aap-input" value={day.meals || ""} onChange={(e) => updateDay(idx, { meals: e.target.value })} placeholder="Breakfast" />
                    </label>
                  </div>

                  <div className="aap-grid-2" style={{ alignItems: "end", marginTop: 8 }}>
                    <div>
                      <span className="aap-field-label" style={{ display: "block", marginBottom: 6 }}>Day Photo</span>
                      {day.image ? (
                        <div style={{ position: "relative", marginBottom: 8 }}>
                          <img src={resolveImg(day.image)} alt={day.imageAlt || day.title} style={{ width: "100%", height: 120, objectFit: "cover", borderRadius: 10 }} />
                          <button
                            type="button"
                            onClick={() => updateDay(idx, { image: "" })}
                            style={{
                              position: "absolute", top: 6, right: 6, width: 26, height: 26,
                              borderRadius: "50%", border: "none", background: "rgba(15,23,42,0.75)",
                              color: "#fff", cursor: "pointer", display: "grid", placeItems: "center",
                            }}
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : null}
                      <label className="aap-back-btn" style={{ display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                        <Upload size={14} />
                        {uploadingKey === `day-${idx}` ? "Uploading..." : day.image ? "Replace Photo" : "Upload Photo"}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          style={{ display: "none" }}
                          disabled={uploadingKey === `day-${idx}`}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleImageUpload(`day-${idx}`, f, (fname) => updateDay(idx, { image: fname }));
                            e.target.value = "";
                          }}
                        />
                      </label>
                    </div>
                    <label className="aap-field">
                      <span className="aap-field-label">Photo Alt Text</span>
                      <input className="aap-input" value={day.imageAlt || ""} onChange={(e) => updateDay(idx, { imageAlt: e.target.value })} placeholder="Descriptive photo alt text" />
                    </label>
                  </div>

                  <label className="aap-field full">
                    <span className="aap-field-label">Description</span>
                    <textarea className="aap-input" rows={3} value={day.description || ""} onChange={(e) => updateDay(idx, { description: e.target.value })} />
                  </label>

                  <div className="aap-grid-2">
                    <label className="aap-field">
                      <span className="aap-field-label">Places to Visit (one per line)</span>
                      <textarea
                        className="aap-input"
                        rows={3}
                        value={(Array.isArray(day.placesToVisit) ? day.placesToVisit : []).join("\n")}
                        onChange={(e) =>
                          updateDay(idx, { placesToVisit: e.target.value.split("\n").map((v) => v.trim()).filter(Boolean) })
                        }
                      />
                    </label>
                    <label className="aap-field">
                      <span className="aap-field-label">Activities (one per line)</span>
                      <textarea
                        className="aap-input"
                        rows={3}
                        value={(Array.isArray(day.activities) ? day.activities : []).join("\n")}
                        onChange={(e) =>
                          updateDay(idx, { activities: e.target.value.split("\n").map((v) => v.trim()).filter(Boolean) })
                        }
                      />
                    </label>
                  </div>

                  <label className="aap-field full">
                    <span className="aap-field-label">Practical Travel Note</span>
                    <input className="aap-input" value={day.notes || ""} onChange={(e) => updateDay(idx, { notes: e.target.value })} placeholder="e.g., Arrive before noon to enjoy the ghat views in daylight." />
                  </label>
                </div>
              ))}
            </section>

            {/* ── 6. BEST TIME TO VISIT & TRAVEL TIPS ─────────────────────── */}
            <section className="aap-section">
              <div className="destination-admin-section-head">
                <h3 className="aap-section-title">Best Time to Visit (Optional)</h3>
                <button type="button" className="aap-back-btn" onClick={addSeason}>
                  <Plus size={14} /> Add season
                </button>
              </div>
              {bestTime.map((s, idx) => (
                <div className="destination-admin-section" key={`season-${idx}`}>
                  <div className="aap-grid-2">
                    <label className="aap-field">
                      <span className="aap-field-label">Season</span>
                      <input className="aap-input" value={s.season || ""} onChange={(e) => updateSeason(idx, { season: e.target.value })} placeholder="Winter" />
                    </label>
                    <label className="aap-field">
                      <span className="aap-field-label">Months</span>
                      <input className="aap-input" value={s.months || ""} onChange={(e) => updateSeason(idx, { months: e.target.value })} placeholder="October – February" />
                    </label>
                  </div>
                  <label className="aap-field full">
                    <span className="aap-field-label">Summary</span>
                    <textarea className="aap-input" rows={2} value={s.summary || ""} onChange={(e) => updateSeason(idx, { summary: e.target.value })} />
                  </label>
                  <div className="aap-submit-row">
                    <button type="button" className="aap-back-btn" onClick={() => removeSeason(idx)}><Trash2 size={13} /> Remove</button>
                  </div>
                </div>
              ))}
            </section>

            <section className="aap-section">
              <div className="destination-admin-section-head">
                <h3 className="aap-section-title">Travel Tips (Optional)</h3>
                <button type="button" className="aap-back-btn" onClick={addTip}>
                  <Plus size={14} /> Add tip
                </button>
              </div>
              {travelTips.map((t, idx) => (
                <div className="destination-admin-section" key={`tip-${idx}`}>
                  <div className="aap-grid-2">
                    <label className="aap-field">
                      <span className="aap-field-label">Tip Title</span>
                      <input className="aap-input" value={t.title || ""} onChange={(e) => updateTip(idx, { title: e.target.value })} placeholder="What to Pack" />
                    </label>
                    <label className="aap-field">
                      <span className="aap-field-label">Tip Detail</span>
                      <textarea className="aap-input" rows={2} value={t.detail || ""} onChange={(e) => updateTip(idx, { detail: e.target.value })} />
                    </label>
                  </div>
                  <div className="aap-submit-row">
                    <button type="button" className="aap-back-btn" onClick={() => removeTip(idx)}><Trash2 size={13} /> Remove</button>
                  </div>
                </div>
              ))}
            </section>

            {/* ── 7. FAQs & RELATED LINKS ──────────────────────────────────── */}
            <section className="aap-section">
              <div className="destination-admin-section-head">
                <h3 className="aap-section-title">Frequently Asked Questions (FAQs)</h3>
                <button type="button" className="aap-back-btn" onClick={addFaq}>
                  <Plus size={14} /> Add FAQ
                </button>
              </div>
              {faqs.map((faq, idx) => (
                <div className="destination-admin-section" key={`faq-${idx}`}>
                  <label className="aap-field full">
                    <span className="aap-field-label">Question</span>
                    <input className="aap-input" value={faq.q || faq.question || ""} onChange={(e) => updateFaq(idx, { q: e.target.value })} />
                  </label>
                  <label className="aap-field full">
                    <span className="aap-field-label">Answer</span>
                    <textarea className="aap-input" rows={2} value={faq.a || faq.answer || ""} onChange={(e) => updateFaq(idx, { a: e.target.value })} />
                  </label>
                  <div className="aap-submit-row">
                    <button type="button" className="aap-back-btn" onClick={() => removeFaq(idx)}><Trash2 size={13} /> Remove</button>
                  </div>
                </div>
              ))}
            </section>

            <section className="aap-section">
              <div className="destination-admin-section-head">
                <h3 className="aap-section-title">Related Internal Links</h3>
                <button type="button" className="aap-back-btn" onClick={addLink}>
                  <Plus size={14} /> Add link
                </button>
              </div>
              {relatedLinks.map((lnk, idx) => (
                <div className="destination-admin-section" key={`lnk-${idx}`}>
                  <div className="aap-grid-2">
                    <label className="aap-field">
                      <span className="aap-field-label">Link Label</span>
                      <input className="aap-input" value={lnk.label || ""} onChange={(e) => updateLink(idx, { label: e.target.value })} placeholder="Kerala Tour Packages" />
                    </label>
                    <label className="aap-field">
                      <span className="aap-field-label">URL Path</span>
                      <input className="aap-input" value={lnk.to || ""} onChange={(e) => updateLink(idx, { to: e.target.value })} placeholder="/destinations/kerala" />
                    </label>
                  </div>
                  <div className="aap-submit-row">
                    <button type="button" className="aap-back-btn" onClick={() => removeLink(idx)}><Trash2 size={13} /> Remove</button>
                  </div>
                </div>
              ))}
            </section>

            <div className="aap-submit-row">
              <button type="submit" className="aap-submit-btn" disabled={saving}>
                <Save size={16} /> {saving ? "Saving..." : isEdit ? "Save Travel Guide" : "Publish Travel Guide"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
