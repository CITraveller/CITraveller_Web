import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2, Upload, X } from "lucide-react";
import { apiFetch } from "../../services/apiClient";
import { uploadUrl } from "../../utils/imageUrl";

function resolveImg(src) {
  if (!src) return "";
  if (/^https?:\/\//i.test(src) || src.startsWith("data:")) return src;
  if (src.startsWith("/uploads/")) return uploadUrl(src.replace(/^\/uploads\//, ""));
  return uploadUrl(src);
}

function slugId(text, idx) {
  const s = String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return s || `section-${idx + 1}`;
}

export default function DestinationSeoSectionsEditor({
  destinationName = "",
  subDestinationsIntro = "",
  onSubDestinationsIntroChange,
  subDestinations = [],
  onSubDestinationsChange,
  travelCategories = [],
  onTravelCategoriesChange,
  guideSections = [],
  onGuideSectionsChange,
}) {
  const [uploadingIdx, setUploadingIdx] = useState(null);
  const [uploadError, setUploadError] = useState("");

  // ── Sub-Destinations handlers ─────────────────────────────────────────────
  const addSubDest = () => {
    onSubDestinationsChange([
      ...subDestinations,
      { name: "", tagline: "", image: "", href: "/tours?q=", alt: "" },
    ]);
  };

  const updateSubDest = (index, patch) => {
    onSubDestinationsChange(
      subDestinations.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  };

  const removeSubDest = (index) => {
    onSubDestinationsChange(subDestinations.filter((_, i) => i !== index));
  };

  const moveSubDest = (index, dir) => {
    const next = index + dir;
    if (next < 0 || next >= subDestinations.length) return;
    const copy = [...subDestinations];
    [copy[index], copy[next]] = [copy[next], copy[index]];
    onSubDestinationsChange(copy);
  };

  const handleSubDestImageUpload = async (index, file) => {
    if (!file) return;
    setUploadError("");
    setUploadingIdx(index);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await apiFetch("/api/destinations/upload-image", {
        method: "POST",
        body: fd,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.filename) {
        throw new Error(json.error || "Image upload failed.");
      }
      updateSubDest(index, { image: json.filename });
    } catch (err) {
      setUploadError(err.message || "Could not upload image.");
    } finally {
      setUploadingIdx(null);
    }
  };

  // ── Travel Categories handlers ────────────────────────────────────────────
  const addCategory = () => {
    onTravelCategoriesChange([
      ...travelCategories,
      { title: "", description: "", href: "/tours?q=" },
    ]);
  };

  const updateCategory = (index, patch) => {
    onTravelCategoriesChange(
      travelCategories.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  };

  const removeCategory = (index) => {
    onTravelCategoriesChange(travelCategories.filter((_, i) => i !== index));
  };

  // ── Complete Travel Guide handlers ────────────────────────────────────────
  const addGuideSection = () => {
    onGuideSectionsChange([
      ...guideSections,
      {
        id: `section-${guideSections.length + 1}`,
        heading: "",
        paragraphs: [""],
        subsections: [],
        bullets: [],
      },
    ]);
  };

  const updateGuideSection = (index, patch) => {
    onGuideSectionsChange(
      guideSections.map((sec, i) => (i === index ? { ...sec, ...patch } : sec))
    );
  };

  const removeGuideSection = (index) => {
    onGuideSectionsChange(guideSections.filter((_, i) => i !== index));
  };

  const moveGuideSection = (index, dir) => {
    const next = index + dir;
    if (next < 0 || next >= guideSections.length) return;
    const copy = [...guideSections];
    [copy[index], copy[next]] = [copy[next], copy[index]];
    onGuideSectionsChange(copy);
  };

  const addSubsection = (secIdx) => {
    const sec = guideSections[secIdx];
    const nextSubs = [...(sec.subsections || []), { title: "", text: "" }];
    updateGuideSection(secIdx, { subsections: nextSubs });
  };

  const updateSubsection = (secIdx, subIdx, patch) => {
    const sec = guideSections[secIdx];
    const nextSubs = (sec.subsections || []).map((sub, i) =>
      i === subIdx ? { ...sub, ...patch } : sub
    );
    updateGuideSection(secIdx, { subsections: nextSubs });
  };

  const removeSubsection = (secIdx, subIdx) => {
    const sec = guideSections[secIdx];
    updateGuideSection(secIdx, {
      subsections: (sec.subsections || []).filter((_, i) => i !== subIdx),
    });
  };

  const labelDest = destinationName || "Destination";

  return (
    <>
      {/* ── 1. EXPLORE SUB-DESTINATIONS ─────────────────────────────────────── */}
      <section className="aap-section">
        <div className="destination-admin-section-head">
          <div>
            <h3 className="aap-section-title">Explore {labelDest} Destinations (Sub-Regions)</h3>
            <p className="aap-section-note" style={{ margin: "4px 0 0" }}>
              Manage the sub-destination cards (e.g., Munnar, Alleppey, Wayanad). Upload or replace images anytime.
            </p>
          </div>
          <button type="button" className="aap-back-btn" onClick={addSubDest}>
            <Plus size={14} /> Add place
          </button>
        </div>

        <label className="aap-field full" style={{ marginBottom: 14 }}>
          <span className="aap-field-label">Section Intro Subtitle</span>
          <input
            className="aap-input"
            value={subDestinationsIntro}
            onChange={(e) => onSubDestinationsIntroChange(e.target.value)}
            placeholder={`Explore the top regions covered in our ${labelDest} holiday packages.`}
          />
        </label>

        {uploadError ? <div className="aap-error" style={{ marginBottom: 12 }}>{uploadError}</div> : null}

        {subDestinations.length === 0 ? (
          <p className="aap-field-hint">No sub-destinations added yet. Click &ldquo;Add place&rdquo; to display this section.</p>
        ) : (
          subDestinations.map((place, index) => (
            <div className="destination-admin-section" key={`subdest-${index}`}>
              <div className="destination-admin-section-head" style={{ marginBottom: 10 }}>
                <strong>Place #{index + 1}{place.name ? ` — ${place.name}` : ""}</strong>
                <div style={{ display: "flex", gap: 6 }}>
                  <button type="button" className="aap-back-btn" onClick={() => moveSubDest(index, -1)} disabled={index === 0} title="Move up">
                    <ArrowUp size={13} />
                  </button>
                  <button type="button" className="aap-back-btn" onClick={() => moveSubDest(index, 1)} disabled={index === subDestinations.length - 1} title="Move down">
                    <ArrowDown size={13} />
                  </button>
                  <button type="button" className="aap-back-btn" onClick={() => removeSubDest(index)}>
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </div>

              <div className="aap-grid-2">
                <label className="aap-field">
                  <span className="aap-field-label">Place Name *</span>
                  <input
                    className="aap-input"
                    value={place.name || ""}
                    onChange={(e) => updateSubDest(index, { name: e.target.value })}
                    placeholder="e.g., Munnar"
                  />
                </label>
                <label className="aap-field">
                  <span className="aap-field-label">Target Link URL</span>
                  <input
                    className="aap-input"
                    value={place.href || ""}
                    onChange={(e) => updateSubDest(index, { href: e.target.value })}
                    placeholder="/tours?q=Munnar"
                  />
                </label>
              </div>

              <label className="aap-field full">
                <span className="aap-field-label">Short Tagline</span>
                <input
                  className="aap-input"
                  value={place.tagline || ""}
                  onChange={(e) => updateSubDest(index, { tagline: e.target.value })}
                  placeholder="Rolling tea gardens, Eravikulam National Park & misty valleys"
                />
              </label>

              <div className="aap-grid-2" style={{ alignItems: "end" }}>
                <div>
                  <span className="aap-field-label" style={{ display: "block", marginBottom: 6 }}>Card Image</span>
                  {place.image ? (
                    <div style={{ position: "relative", marginBottom: 8 }}>
                      <img
                        src={resolveImg(place.image)}
                        alt={place.alt || place.name || "Place preview"}
                        style={{ width: "100%", height: 120, objectFit: "cover", borderRadius: 10, border: "1px solid #e2e8f0" }}
                      />
                      <button
                        type="button"
                        onClick={() => updateSubDest(index, { image: "" })}
                        title="Remove image"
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
                    {uploadingIdx === index ? "Uploading..." : place.image ? "Replace Image" : "Upload Image"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      style={{ display: "none" }}
                      disabled={uploadingIdx === index}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleSubDestImageUpload(index, f);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>

                <label className="aap-field">
                  <span className="aap-field-label">Image Alt Text (SEO)</span>
                  <input
                    className="aap-input"
                    value={place.alt || ""}
                    onChange={(e) => updateSubDest(index, { alt: e.target.value })}
                    placeholder={`${place.name || labelDest} scenic landscape`}
                  />
                </label>
              </div>
            </div>
          ))
        )}
      </section>

      {/* ── 2. PACKAGES BY TRAVEL CATEGORY ──────────────────────────────────── */}
      <section className="aap-section">
        <div className="destination-admin-section-head">
          <div>
            <h3 className="aap-section-title">{labelDest} Packages by Travel Category</h3>
            <p className="aap-section-note" style={{ margin: "4px 0 0" }}>
              Add category cards (Honeymoon, Family, Group, Luxury, Budget) linking to filtered tours.
            </p>
          </div>
          <button type="button" className="aap-back-btn" onClick={addCategory}>
            <Plus size={14} /> Add category
          </button>
        </div>

        {travelCategories.length === 0 ? (
          <p className="aap-field-hint">No travel categories added yet.</p>
        ) : (
          travelCategories.map((cat, index) => (
            <div className="destination-admin-section" key={`cat-${index}`}>
              <div className="destination-admin-section-head" style={{ marginBottom: 8 }}>
                <strong>Category #{index + 1}{cat.title ? ` — ${cat.title}` : ""}</strong>
                <button type="button" className="aap-back-btn" onClick={() => removeCategory(index)}>
                  <Trash2 size={13} /> Delete
                </button>
              </div>
              <div className="aap-grid-2">
                <label className="aap-field">
                  <span className="aap-field-label">Category Title *</span>
                  <input
                    className="aap-input"
                    value={cat.title || ""}
                    onChange={(e) => updateCategory(index, { title: e.target.value })}
                    placeholder={`${labelDest} Honeymoon Packages`}
                  />
                </label>
                <label className="aap-field">
                  <span className="aap-field-label">Target Link URL</span>
                  <input
                    className="aap-input"
                    value={cat.href || ""}
                    onChange={(e) => updateCategory(index, { href: e.target.value })}
                    placeholder={`/tours?q=${labelDest}&category=Honeymoon`}
                  />
                </label>
              </div>
              <label className="aap-field full">
                <span className="aap-field-label">Description</span>
                <textarea
                  className="aap-input"
                  rows={2}
                  value={cat.description || ""}
                  onChange={(e) => updateCategory(index, { description: e.target.value })}
                  placeholder="Short description of this travel style..."
                />
              </label>
            </div>
          ))
        )}
      </section>

      {/* ── 3. COMPLETE TRAVEL GUIDE SECTIONS ───────────────────────────────── */}
      <section className="aap-section">
        <div className="destination-admin-section-head">
          <div>
            <h3 className="aap-section-title">Complete {labelDest} Travel Guide Sections</h3>
            <p className="aap-section-note" style={{ margin: "4px 0 0" }}>
              Add or edit structured SEO guide blocks (About, Best Time to Visit, Trip Cost, Suggested Itineraries, Tips).
            </p>
          </div>
          <button type="button" className="aap-back-btn" onClick={addGuideSection}>
            <Plus size={14} /> Add guide section
          </button>
        </div>

        {guideSections.length === 0 ? (
          <p className="aap-field-hint">No guide sections added yet.</p>
        ) : (
          guideSections.map((sec, secIdx) => (
            <div className="destination-admin-section" key={`gsec-${secIdx}`}>
              <div className="destination-admin-section-head" style={{ marginBottom: 8 }}>
                <strong>Section #{secIdx + 1}{sec.heading ? ` — ${sec.heading}` : ""}</strong>
                <div style={{ display: "flex", gap: 6 }}>
                  <button type="button" className="aap-back-btn" onClick={() => moveGuideSection(secIdx, -1)} disabled={secIdx === 0}>
                    <ArrowUp size={13} />
                  </button>
                  <button type="button" className="aap-back-btn" onClick={() => moveGuideSection(secIdx, 1)} disabled={secIdx === guideSections.length - 1}>
                    <ArrowDown size={13} />
                  </button>
                  <button type="button" className="aap-back-btn" onClick={() => removeGuideSection(secIdx)}>
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </div>

              <label className="aap-field full">
                <span className="aap-field-label">Section Heading *</span>
                <input
                  className="aap-input"
                  value={sec.heading || ""}
                  onChange={(e) =>
                    updateGuideSection(secIdx, {
                      heading: e.target.value,
                      id: sec.id || slugId(e.target.value, secIdx),
                    })
                  }
                  placeholder={`Best Time to Visit ${labelDest}`}
                />
              </label>

              <label className="aap-field full">
                <span className="aap-field-label">Paragraphs (separate paragraphs with a blank line)</span>
                <textarea
                  className="aap-input"
                  rows={4}
                  value={(Array.isArray(sec.paragraphs) ? sec.paragraphs : []).join("\n\n")}
                  onChange={(e) =>
                    updateGuideSection(secIdx, {
                      paragraphs: e.target.value
                        .split(/\n\s*\n/)
                        .map((p) => p.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="Write helpful, accurate destination info..."
                />
              </label>

              <label className="aap-field full">
                <span className="aap-field-label">Bullet Points (optional — one per line)</span>
                <textarea
                  className="aap-input"
                  rows={3}
                  value={(Array.isArray(sec.bullets) ? sec.bullets : []).join("\n")}
                  onChange={(e) =>
                    updateGuideSection(secIdx, {
                      bullets: e.target.value
                        .split("\n")
                        .map((b) => b.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="One highlight or travel tip per line"
                />
              </label>

              <div style={{ marginTop: 10 }}>
                <div className="destination-admin-section-head" style={{ marginBottom: 6 }}>
                  <span className="aap-field-label">Sub-Cards (optional — e.g. Winter / Summer / Monsoon)</span>
                  <button type="button" className="aap-back-btn" onClick={() => addSubsection(secIdx)}>
                    <Plus size={13} /> Add sub-card
                  </button>
                </div>
                {(sec.subsections || []).map((sub, subIdx) => (
                  <div
                    key={`sub-${secIdx}-${subIdx}`}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 2fr auto",
                      gap: 8,
                      alignItems: "start",
                      marginBottom: 8,
                    }}
                  >
                    <input
                      className="aap-input"
                      value={sub.title || ""}
                      onChange={(e) => updateSubsection(secIdx, subIdx, { title: e.target.value })}
                      placeholder="Card title"
                    />
                    <textarea
                      className="aap-input"
                      rows={2}
                      value={sub.text || ""}
                      onChange={(e) => updateSubsection(secIdx, subIdx, { text: e.target.value })}
                      placeholder="Card description"
                    />
                    <button
                      type="button"
                      className="aap-back-btn"
                      onClick={() => removeSubsection(secIdx, subIdx)}
                      title="Remove sub-card"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </section>
    </>
  );
}
