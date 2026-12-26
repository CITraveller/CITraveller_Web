import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Edit, Save, Trash2 } from "lucide-react";
import AdminSidebar from "../../components/admin/AdminSidebar";
import SlugEditor from "../../components/admin/SlugEditor";
import DestinationPackageSectionEditor from "../../components/admin/DestinationPackageSectionEditor";
import DestinationSeoSectionsEditor from "../../components/admin/DestinationSeoSectionsEditor";
import PromoHeroSlidesEditor, {
  emptyHeroSlide,
  heroSlidesFromApi,
} from "../../components/admin/PromoHeroSlidesEditor";
import { getDestinationSeoProfile } from "../../data/destinationSeoProfiles";
import { apiFetch } from "../../services/apiClient";
import { packageService } from "../../services/packageService";
import { uploadUrl } from "../../utils/imageUrl";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";
import "../../styles/admin/AdminAddPackage.css";
import "../../styles/admin/AdminPromo.css";

const emptyForm = () => ({
  name: "",
  country: "",
  description: "",
  about_description: "",
  destination_type: "International",
  starting_price: "",
  hero_title: "",
  hero_eyebrow: "",
  hero_headline_price: "",
  hero_subtitle: "",
  hero_trust_lines: "",
  hero_cta_text: "Get Quote",
  hero_cta_link: "",
  hero_image_alt: "",
  sticky_label: "",
  sticky_price: "",
  wa_message: "",
  seo_content_enabled: false,
  seo_content_title: "",
  seo_content_body: "",
  gallery_enabled: false,
  meta_title: "",
  meta_description: "",
  seo_keywords: "",
  canonical_url: "",
});

const emptySections = () => ({
  trending: { enabled: true, packages: [] },
  bestseller: { enabled: true, packages: [] },
  honeymoon: { enabled: true, packages: [] },
  family: { enabled: true, packages: [] },
});

function arrayToLines(value) {
  return Array.isArray(value) ? value.join("\n") : "";
}

function slideSrcForSave(src) {
  if (!src || typeof src !== "string") return "";
  const trimmed = src.trim();
  const fromPath = trimmed.match(/\/uploads\/([^/?#]+)$/i);
  if (fromPath) return fromPath[1];
  return trimmed.replace(/^\/uploads\//, "");
}

export default function AddDestination({ mode = "create" }) {
  const isManageMode = mode === "manage";
  const [form, setForm] = useState(emptyForm());
  const [slug, setSlug] = useState("");
  const [slugOk, setSlugOk] = useState(false);
  const [editId, setEditId] = useState(null);
  const [heroSlides, setHeroSlides] = useState(() => [emptyHeroSlide(0), emptyHeroSlide(1), emptyHeroSlide(2)]);
  const [packageSections, setPackageSections] = useState(emptySections());
  const [subDestinationsIntro, setSubDestinationsIntro] = useState("");
  const [subDestinations, setSubDestinations] = useState([]);
  const [travelCategories, setTravelCategories] = useState([]);
  const [guideSections, setGuideSections] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [galleryUploads, setGalleryUploads] = useState([]);
  const [packages, setPackages] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [filterType, setFilterType] = useState("All");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const PAGE_SIZE = 12;

  const set = (key) => (event) => {
    const value = event.target.type === "checkbox" ? event.target.checked : event.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const fetchDestinations = useCallback(async (pageNum = 1, reset = false) => {
    if (fetchLoading) return;
    setFetchLoading(true);
    try {
      const params = new URLSearchParams({ page: pageNum, limit: PAGE_SIZE });
      const res = await apiFetch(`/api/destinations?${params}`);
      const json = await res.json();
      const data = Array.isArray(json) ? json : json.data || [];
      const pg = json.pagination || null;
      setDestinations((prev) => (reset ? data : [...prev, ...data]));
      setHasMore(pg ? pageNum < pg.totalPages : false);
      if (pg?.total !== undefined) setTotalCount(pg.total);
    } catch {
      setError("Failed to load destinations.");
    } finally {
      setFetchLoading(false);
    }
  }, [fetchLoading]);

  useEffect(() => {
    if (isManageMode) fetchDestinations(1, true);
    packageService
      .listPaginated({}, 1, 200)
      .then(({ data }) => setPackages(Array.isArray(data) ? data : []))
      .catch(() => setPackages([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadMore = useCallback(() => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchDestinations(nextPage);
  }, [page, fetchDestinations]);

  const sentinelRef = useInfiniteScroll({ hasMore: isManageMode && hasMore, loading: fetchLoading, onLoadMore: loadMore });

  const clearForm = () => {
    setForm(emptyForm());
    setSlug("");
    setSlugOk(false);
    setEditId(null);
    setHeroSlides([emptyHeroSlide(0), emptyHeroSlide(1), emptyHeroSlide(2)]);
    setPackageSections(emptySections());
    setSubDestinationsIntro("");
    setSubDestinations([]);
    setTravelCategories([]);
    setGuideSections([]);
    setFaqs([]);
    setGallery([]);
    setGalleryUploads((prev) => {
      prev.forEach((item) => item.previewUrl && URL.revokeObjectURL(item.previewUrl));
      return [];
    });
    setMessage("");
    setError("");
  };

  const updateSection = (key, patch) => {
    setPackageSections((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));
  };

  const addFaq = () => setFaqs((prev) => [...prev, { question: "", answer: "", is_active: true }]);
  const updateFaq = (index, patch) => setFaqs((prev) => prev.map((faq, i) => (i === index ? { ...faq, ...patch } : faq)));
  const removeFaq = (index) => setFaqs((prev) => prev.filter((_, i) => i !== index));
  const moveFaq = (index, direction) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= faqs.length) return;
    setFaqs((prev) => {
      const next = [...prev];
      [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
      return next;
    });
  };

  const updateGallery = (index, patch) => setGallery((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  const removeGallery = (index) => setGallery((prev) => prev.filter((_, i) => i !== index));

  const addGalleryUploads = (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;
    setGalleryUploads((prev) => [
      ...prev,
      ...files.map((file) => ({ file, previewUrl: URL.createObjectURL(file), altText: "", caption: "" })),
    ]);
  };
  const updateGalleryUpload = (index, patch) =>
    setGalleryUploads((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  const removeGalleryUpload = (index) =>
    setGalleryUploads((prev) => {
      const target = prev[index];
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== index);
    });

  const buildPayload = () => {
    const fd = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (key === "hero_trust_lines") return;
      fd.append(key, value);
    });
    fd.append("hero_trust_lines", JSON.stringify([]));
    fd.append(
      "hero_slides",
      JSON.stringify(
        heroSlides.map((slide) => ({
          src: slide.file ? "" : slideSrcForSave(slide.src),
          pos: slide.pos || "50% 40%",
          label: slide.label || "",
        }))
      )
    );
    heroSlides.forEach((slide, index) => {
      if (slide.file) fd.append(`hero_slide_${index}`, slide.file);
    });
    fd.append("slug", slug);
    fd.append("package_sections", JSON.stringify(packageSections));
    fd.append("sub_destinations_intro", subDestinationsIntro);
    fd.append(
      "sub_destinations",
      JSON.stringify(
        subDestinations.map((item) => ({
          ...item,
          image: slideSrcForSave(item.image || ""),
        }))
      )
    );
    fd.append("travel_categories", JSON.stringify(travelCategories));
    fd.append("guide_sections", JSON.stringify(guideSections));
    fd.append("faqs", JSON.stringify(faqs));
    fd.append("gallery", JSON.stringify(gallery));
    fd.append("gallery_alt_texts", JSON.stringify(galleryUploads.map((item) => item.altText || "")));
    fd.append("gallery_captions", JSON.stringify(galleryUploads.map((item) => item.caption || "")));
    galleryUploads.forEach((item) => fd.append("gallery_images", item.file));
    return fd;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!form.name.trim() || !form.country.trim()) {
      setError("Destination name and country are required.");
      return;
    }
    if (!slug.trim() || !slugOk) {
      setError("Choose an available URL slug before saving.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch(editId ? `/api/destinations/${editId}` : "/api/destinations", {
        method: editId ? "PUT" : "POST",
        body: buildPayload(),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error || "Destination could not be saved.");
      }
      setMessage(editId ? "Destination saved." : "Destination created.");
      clearForm();
      if (isManageMode) {
        setPage(1);
        setHasMore(true);
        fetchDestinations(1, true);
      }
    } catch (err) {
      setError(err.message || "Destination could not be saved.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (dest) => {
    setError("");
    const detail = await apiFetch(`/api/destinations/${dest.id}`)
      .then((res) => res.json())
      .catch(() => dest);

    const fallbackProfile = getDestinationSeoProfile(detail.slug || detail.name);

    setEditId(detail.id);
    setSlug(detail.slug || "");
    setSlugOk(true);
    setForm({
      ...emptyForm(),
      name: detail.name || "",
      country: detail.country || "",
      description: detail.description || "",
      about_description: detail.about_description || "",
      destination_type: detail.destination_type || "International",
      starting_price: detail.starting_price || "",
      hero_title: detail.hero_title || "",
      hero_eyebrow: detail.hero_eyebrow || "",
      hero_headline_price: detail.hero_headline_price || "",
      hero_subtitle: detail.hero_subtitle || "",
      hero_trust_lines: arrayToLines(detail.hero_trust_lines),
      hero_cta_text: detail.hero_cta_text || "Get Quote",
      hero_cta_link: detail.hero_cta_link || "",
      hero_image_alt: detail.hero_image_alt || "",
      sticky_label: detail.sticky_label || "",
      sticky_price: detail.sticky_price || "",
      wa_message: detail.wa_message || "",
      seo_content_enabled: Boolean(detail.seo_content_enabled),
      seo_content_title: detail.seo_content_title || "",
      seo_content_body: detail.seo_content_body || "",
      gallery_enabled: Boolean(detail.gallery_enabled),
      meta_title: detail.meta_title || "",
      meta_description: detail.meta_description || "",
      seo_keywords: detail.seo_keywords || "",
      canonical_url: detail.canonical_url || "",
    });
    setHeroSlides(heroSlidesFromApi(
      Array.isArray(detail.hero_slides) && detail.hero_slides.length
        ? detail.hero_slides
        : detail.hero_image
          ? [{ src: detail.hero_image, label: detail.name || "Slide 1", pos: "50% 40%" }]
          : [],
      uploadUrl
    ));
    const incoming = detail.package_sections || {};
    setPackageSections({
      trending: { enabled: !(incoming.trending || []).some((pkg) => pkg.assignment_active === false), packages: (incoming.trending || []).map((pkg) => String(pkg.id)) },
      bestseller: { enabled: !(incoming.bestseller || []).some((pkg) => pkg.assignment_active === false), packages: (incoming.bestseller || []).map((pkg) => String(pkg.id)) },
      honeymoon: { enabled: !(incoming.honeymoon || []).some((pkg) => pkg.assignment_active === false), packages: (incoming.honeymoon || []).map((pkg) => String(pkg.id)) },
      family: { enabled: !(incoming.family || []).some((pkg) => pkg.assignment_active === false), packages: (incoming.family || []).map((pkg) => String(pkg.id)) },
    });

    const dbSubDests = Array.isArray(detail.sub_destinations) ? detail.sub_destinations : [];
    const dbCats = Array.isArray(detail.travel_categories) ? detail.travel_categories : [];
    const dbGuides = Array.isArray(detail.guide_sections) ? detail.guide_sections : [];
    const dbFaqs = Array.isArray(detail.faqs) ? detail.faqs : [];

    setSubDestinationsIntro(
      detail.sub_destinations_intro ||
        fallbackProfile?.subDestinationsIntro ||
        ""
    );
    setSubDestinations(dbSubDests.length > 0 ? dbSubDests : (fallbackProfile?.subDestinations || []));
    setTravelCategories(dbCats.length > 0 ? dbCats : (fallbackProfile?.travelCategories || []));
    setGuideSections(dbGuides.length > 0 ? dbGuides : (fallbackProfile?.guideSections || []));
    setFaqs(
      dbFaqs.length > 0
        ? dbFaqs
        : (fallbackProfile?.faqs || []).map((f) => ({ ...f, is_active: true }))
    );

    setGallery(Array.isArray(detail.gallery) ? detail.gallery : []);
    setGalleryUploads((prev) => {
      prev.forEach((item) => item.previewUrl && URL.revokeObjectURL(item.previewUrl));
      return [];
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this destination?")) return;
    try {
      const res = await apiFetch(`/api/destinations/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setDestinations((prev) => prev.filter((dest) => dest.id !== id));
      setTotalCount((prev) => Math.max(0, prev - 1));
    } catch {
      setError("Destination could not be deleted.");
    }
  };

  const filteredDestinations = filterType === "All"
    ? destinations
    : destinations.filter((dest) => dest.destination_type === filterType);

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#F5F0E8" }}>
      <AdminSidebar />
      <div className="aap-root" style={{ flex: 1, overflow: "auto" }}>
        <div className="aap-topbar">
          <button type="button" onClick={clearForm} className="aap-back-btn">
            <ArrowLeft size={14} /> {editId ? "Cancel edit" : "Reset"}
          </button>
          <div>
            <h1 className="aap-topbar-title">{editId ? "Edit Destination Page" : "Create Destination Page"}</h1>
            <p className="aap-topbar-sub">{isManageMode ? "Update or remove existing destination pages" : "Add a new destination page"}</p>
          </div>
        </div>

        <div className="aap-content admin-promo-form">
          {error && <div className="aap-alert-error">{error}</div>}
          {message && <div className="aap-alert-success">{message}</div>}

          <form onSubmit={handleSubmit} className="aap-form">
            <PromoHeroSlidesEditor
              slides={heroSlides}
              onChange={setHeroSlides}
              destinationHint={form.name}
            />

            <section className="aap-section">
              <h3 className="aap-section-title">Basic information</h3>
              <div className="aap-grid-2">
                <label className="aap-field">
                  <span className="aap-field-label">Destination name *</span>
                  <input className="aap-input" value={form.name} onChange={set("name")} required />
                </label>
                <label className="aap-field">
                  <span className="aap-field-label">Country *</span>
                  <input className="aap-input" value={form.country} onChange={set("country")} required />
                </label>
                <label className="aap-field">
                  <span className="aap-field-label">Destination type</span>
                  <select className="aap-input" value={form.destination_type} onChange={set("destination_type")}>
                    <option value="Domestic">Domestic</option>
                    <option value="International">International</option>
                  </select>
                </label>
                <label className="aap-field">
                  <span className="aap-field-label">Starting Price</span>
                  <input className="aap-input" type="number" min="0" step="1" value={form.starting_price} onChange={set("starting_price")} placeholder="19000" />
                </label>
              </div>
              <SlugEditor
                type="destination"
                value={slug}
                onChange={setSlug}
                excludeId={editId}
                slugFromTitle={!editId}
                titleSource={form.name}
                pathPrefix="/destinations/"
                onAvailabilityChange={setSlugOk}
              />
              <label className="aap-field full">
                <span className="aap-field-label">Short description</span>
                <textarea className="aap-input" rows={2} value={form.description} onChange={set("description")} />
              </label>
              <label className="aap-field full">
                <span className="aap-field-label">Legacy about description</span>
                <textarea className="aap-input" rows={3} value={form.about_description} onChange={set("about_description")} />
              </label>
            </section>

            <section className="aap-section">
              <h3 className="aap-section-title">Hero text</h3>
              <div className="aap-grid-2">
                <label className="aap-field">
                  <span className="aap-field-label">Eyebrow</span>
                  <input className="aap-input" value={form.hero_eyebrow} onChange={set("hero_eyebrow")} />
                </label>
                <label className="aap-field">
                  <span className="aap-field-label">Price line</span>
                  <input className="aap-input" value={form.hero_headline_price} onChange={set("hero_headline_price")} placeholder="Starting @ Rs.18,999*" />
                </label>
              </div>
              <label className="aap-field full">
                <span className="aap-field-label">Main headline</span>
                <input className="aap-input" value={form.hero_title} onChange={set("hero_title")} placeholder={form.name ? `${form.name} Tour Packages` : "Kerala Tour Packages"} />
              </label>
              <label className="aap-field full">
                <span className="aap-field-label">Subcopy</span>
                <textarea className="aap-input" rows={2} value={form.hero_subtitle} onChange={set("hero_subtitle")} />
              </label>
            </section>

            <section className="aap-section">
              <h3 className="aap-section-title">Sticky bar & WhatsApp</h3>
              <div className="aap-grid-2">
                <label className="aap-field">
                  <span className="aap-field-label">Sticky label</span>
                  <input className="aap-input" value={form.sticky_label} onChange={set("sticky_label")} placeholder={`${form.name || "Kerala"} from`} />
                </label>
                <label className="aap-field">
                  <span className="aap-field-label">Sticky price</span>
                  <input className="aap-input" value={form.sticky_price} onChange={set("sticky_price")} placeholder="Rs.18,999" />
                </label>
              </div>
              <label className="aap-field full">
                <span className="aap-field-label">WhatsApp pre-filled message</span>
                <textarea className="aap-input" rows={2} value={form.wa_message} onChange={set("wa_message")} />
              </label>
            </section>

            <section className="aap-section">
              <h3 className="aap-section-title">Tour package sections</h3>
              <DestinationPackageSectionEditor title="Trending Tours" enabled={packageSections.trending.enabled} onEnabledChange={(enabled) => updateSection("trending", { enabled })} packages={packages} selectedIds={packageSections.trending.packages} onChange={(ids) => updateSection("trending", { packages: ids })} />
              <DestinationPackageSectionEditor title="Best Seller Tours" enabled={packageSections.bestseller.enabled} onEnabledChange={(enabled) => updateSection("bestseller", { enabled })} packages={packages} selectedIds={packageSections.bestseller.packages} onChange={(ids) => updateSection("bestseller", { packages: ids })} />
              <DestinationPackageSectionEditor title="Exotic Honeymoon" enabled={packageSections.honeymoon.enabled} onEnabledChange={(enabled) => updateSection("honeymoon", { enabled })} packages={packages} selectedIds={packageSections.honeymoon.packages} onChange={(ids) => updateSection("honeymoon", { packages: ids })} />
              <DestinationPackageSectionEditor title="Family Vacation" enabled={packageSections.family.enabled} onEnabledChange={(enabled) => updateSection("family", { enabled })} packages={packages} selectedIds={packageSections.family.packages} onChange={(ids) => updateSection("family", { packages: ids })} />
            </section>

            <section className="aap-section">
              <h3 className="aap-section-title">SEO content</h3>
              <label className="aap-field aap-checkbox-row">
                <input type="checkbox" checked={form.seo_content_enabled} onChange={set("seo_content_enabled")} />
                <span>Show About destination tour packages section</span>
              </label>
              <label className="aap-field full">
                <span className="aap-field-label">Section heading</span>
                <input className="aap-input" value={form.seo_content_title} onChange={set("seo_content_title")} placeholder={`About ${form.name || "Destination"} Tour Packages`} />
              </label>
              <label className="aap-field full">
                <span className="aap-field-label">Rich HTML content</span>
                <textarea className="aap-input aap-json" rows={9} value={form.seo_content_body} onChange={set("seo_content_body")} />
              </label>
            </section>

            <section className="aap-section">
              <h3 className="aap-section-title">FAQs</h3>
              <button type="button" className="aap-back-btn" onClick={addFaq}>Add FAQ</button>
              {faqs.map((faq, index) => (
                <div className="destination-admin-section" key={index}>
                  <label className="aap-field full">
                    <span className="aap-field-label">Question</span>
                    <input className="aap-input" value={faq.question || ""} onChange={(event) => updateFaq(index, { question: event.target.value })} />
                  </label>
                  <label className="aap-field full">
                    <span className="aap-field-label">Answer</span>
                    <textarea className="aap-input" rows={3} value={faq.answer || ""} onChange={(event) => updateFaq(index, { answer: event.target.value })} />
                  </label>
                  <div className="aap-submit-row">
                    <label className="destination-toggle"><input type="checkbox" checked={faq.is_active !== false} onChange={(event) => updateFaq(index, { is_active: event.target.checked })} /> Active</label>
                    <button type="button" className="aap-back-btn" onClick={() => moveFaq(index, -1)}>Up</button>
                    <button type="button" className="aap-back-btn" onClick={() => moveFaq(index, 1)}>Down</button>
                    <button type="button" className="aap-back-btn" onClick={() => removeFaq(index)}>Remove</button>
                  </div>
                </div>
              ))}
            </section>

            <section className="aap-section">
              <h3 className="aap-section-title">Travellers Gallery</h3>
              <label className="aap-field aap-checkbox-row">
                <input type="checkbox" checked={form.gallery_enabled} onChange={set("gallery_enabled")} />
                <span>Show gallery section</span>
              </label>
              <label className="aap-field full">
                <span className="aap-field-label">Upload gallery images (select multiple, or add more in batches)</span>
                <input
                  className="aap-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={(event) => {
                    addGalleryUploads(event.target.files);
                    event.target.value = "";
                  }}
                />
              </label>
              {galleryUploads.length > 0 && (
                <p className="aap-field-hint">{galleryUploads.length} new image{galleryUploads.length > 1 ? "s" : ""} ready to upload — add alt text/caption below, then save.</p>
              )}
              {galleryUploads.map((item, index) => (
                <div className="destination-admin-section" key={item.previewUrl}>
                  <img src={item.previewUrl} alt="" style={{ width: "100%", height: 150, objectFit: "cover", borderRadius: 10 }} />
                  <div className="aap-grid-2">
                    <label className="aap-field">
                      <span className="aap-field-label">Alt text</span>
                      <input className="aap-input" value={item.altText} onChange={(event) => updateGalleryUpload(index, { altText: event.target.value })} />
                    </label>
                    <label className="aap-field">
                      <span className="aap-field-label">Caption</span>
                      <input className="aap-input" value={item.caption} onChange={(event) => updateGalleryUpload(index, { caption: event.target.value })} />
                    </label>
                  </div>
                  <div className="aap-submit-row">
                    <span className="aap-field-hint">New — not yet saved</span>
                    <button type="button" className="aap-back-btn" onClick={() => removeGalleryUpload(index)}>Remove</button>
                  </div>
                </div>
              ))}
              {gallery.map((item, index) => (
                <div className="destination-admin-section" key={`${item.image_path}-${index}`}>
                  {item.image_path && <img src={uploadUrl(item.image_path)} alt="" style={{ width: "100%", height: 150, objectFit: "cover", borderRadius: 10 }} />}
                  <div className="aap-grid-2">
                    <label className="aap-field">
                      <span className="aap-field-label">Alt text</span>
                      <input className="aap-input" value={item.alt_text || ""} onChange={(event) => updateGallery(index, { alt_text: event.target.value })} />
                    </label>
                    <label className="aap-field">
                      <span className="aap-field-label">Caption</span>
                      <input className="aap-input" value={item.caption || ""} onChange={(event) => updateGallery(index, { caption: event.target.value })} />
                    </label>
                  </div>
                  <div className="aap-submit-row">
                    <label className="destination-toggle"><input type="checkbox" checked={item.is_active !== false} onChange={(event) => updateGallery(index, { is_active: event.target.checked })} /> Active</label>
                    <button type="button" className="aap-back-btn" onClick={() => removeGallery(index)}>Remove</button>
                  </div>
                </div>
              ))}
            </section>

            <DestinationSeoSectionsEditor
              destinationName={form.name}
              subDestinationsIntro={subDestinationsIntro}
              onSubDestinationsIntroChange={setSubDestinationsIntro}
              subDestinations={subDestinations}
              onSubDestinationsChange={setSubDestinations}
              travelCategories={travelCategories}
              onTravelCategoriesChange={setTravelCategories}
              guideSections={guideSections}
              onGuideSectionsChange={setGuideSections}
            />

            <section className="aap-section">
              <h3 className="aap-section-title">SEO settings</h3>
              <label className="aap-field full">
                <span className="aap-field-label">Meta title</span>
                <input className="aap-input" value={form.meta_title} onChange={set("meta_title")} />
              </label>
              <label className="aap-field full">
                <span className="aap-field-label">Meta description</span>
                <textarea className="aap-input" rows={2} value={form.meta_description} onChange={set("meta_description")} />
              </label>
              <div className="aap-grid-2">
                <label className="aap-field">
                  <span className="aap-field-label">SEO keywords</span>
                  <input className="aap-input" value={form.seo_keywords} onChange={set("seo_keywords")} />
                </label>
                <label className="aap-field">
                  <span className="aap-field-label">Canonical URL</span>
                  <input className="aap-input" value={form.canonical_url} onChange={set("canonical_url")} />
                </label>
              </div>
            </section>

            <div className="aap-submit-row">
              <button type="submit" className="aap-submit-btn" disabled={loading || !slugOk}>
                <Save size={16} /> {loading ? "Saving..." : editId ? "Save destination page" : "Create destination page"}
              </button>
              {editId && slug && (
                <a href={`/destinations/${slug}`} target="_blank" rel="noreferrer" className="aap-preview-link">View live page</a>
              )}
            </div>
          </form>

          {isManageMode && (
          <section className="aap-section">
            <div className="destination-admin-section-head">
              <h3 className="aap-section-title">Manage destinations</h3>
              <div style={{ display: "flex", gap: 8 }}>
                {["All", "Domestic", "International"].map((type) => (
                  <button key={type} type="button" className="aap-back-btn" onClick={() => setFilterType(type)}>
                    {type}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 16 }}>
              {filteredDestinations.map((dest) => (
                <article key={dest.id} className="destination-admin-section">
                  {dest.image_url && <img src={uploadUrl(dest.image_url)} alt={dest.name} style={{ width: "100%", height: 130, objectFit: "cover", borderRadius: 10 }} />}
                  <strong>{dest.name}</strong>
                  <span style={{ color: "#64748b", fontSize: 13 }}>{dest.country} - {dest.destination_type}</span>
                  <div className="aap-submit-row">
                    <button type="button" className="aap-back-btn" onClick={() => handleEdit(dest)}><Edit size={14} /> Edit</button>
                    <button type="button" className="aap-back-btn" onClick={() => handleDelete(dest.id)}><Trash2 size={14} /> Delete</button>
                  </div>
                </article>
              ))}
            </div>
            <div ref={sentinelRef} style={{ height: 1 }} />
            {fetchLoading && <p className="aap-section-note">Loading more destinations...</p>}
            {!hasMore && destinations.length > 0 && <p className="aap-section-note">All {totalCount} destinations loaded.</p>}
          </section>
          )}
        </div>
      </div>
    </div>
  );
}
