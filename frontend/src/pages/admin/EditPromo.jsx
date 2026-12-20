import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import AdminSidebar from "../../components/admin/AdminSidebar";
import SlugEditor from "../../components/admin/SlugEditor";
import PromoHeroSlidesEditor, {
  emptyHeroSlide,
  heroSlidesFromApi,
} from "../../components/admin/PromoHeroSlidesEditor";
import { promoService } from "../../services/promoService";
import { destinationService } from "../../services/destinationService";
import { apiClient } from "../../services/apiClient";
import { uploadUrl } from "../../utils/imageUrl";
import "../../styles/admin/AdminAddPackage.css";
import "../../styles/admin/AdminPromo.css";

function linesToArray(text) {
  return String(text || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

function arrayToLines(arr) {
  return Array.isArray(arr) ? arr.join("\n") : "";
}

function faqToLines(arr) {
  return Array.isArray(arr)
    ? arr
        .map((item) => {
          const q = item?.q || item?.question || "";
          const a = item?.a || item?.answer || "";
          return q || a ? `${q} | ${a}` : "";
        })
        .filter(Boolean)
        .join("\n")
    : "";
}

function linesToFaqs(text) {
  return String(text || "")
    .split("\n")
    .map((line) => {
      const [q, ...answerParts] = line.split("|");
      return { q: q?.trim() || "", a: answerParts.join("|").trim() };
    })
    .filter((item) => item.q);
}

function normalizeRelatedDestinations(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (typeof item === "number" || typeof item === "string") {
        return { id: String(item), price: "" };
      }
      return { id: String(item?.id || ""), price: item?.price || "" };
    })
    .filter((item) => item.id);
}

/** Keep only the stored upload filename (not full URL paths). */
function slideSrcForSave(src) {
  if (!src || typeof src !== "string") return "";
  const trimmed = src.trim();
  const fromPath = trimmed.match(/\/uploads\/([^/?#]+)$/i);
  if (fromPath) return fromPath[1];
  return trimmed.replace(/^\/uploads\//, "");
}

const emptyForm = () => ({
  title: "",
  slug: "",
  status: "draft",
  destination_filter: "",
  hero_eyebrow: "",
  hero_headline_main: "",
  hero_headline_price: "",
  hero_subcopy: "",
  hero_trust_lines: "",
  sticky_label: "",
  sticky_price: "",
  wa_message: "",
  seo_title: "",
  seo_description: "",
  package_destination: "",
  package_featured: true,
  related_destinations: [],
  related_enabled: true,
  faqs_text: "",
  deal_enabled: true,
  deal_title: "Up to INR 54,000 OFF",
  deal_subtitle: "on selected trips",
  deal_badge: "SUMMER HOLIDAY SALE!",
  deal_description: "Connect with our destination experts to get exciting discounts",
  deal_button: "Know more about the Deal",
  deal_ends_at: "",
});

export default function EditPromo() {
  const { id } = useParams();
  const isNew = !id || id === "create";
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm());
  const [heroSlides, setHeroSlides] = useState(() => [
    emptyHeroSlide(0),
    emptyHeroSlide(1),
    emptyHeroSlide(2),
  ]);
  const [slugOk, setSlugOk] = useState(isNew ? false : true);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [destinations, setDestinations] = useState([]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  useEffect(() => {
    destinationService
      .list({ limit: 200 })
      .then(({ data }) => setDestinations(Array.isArray(data) ? data : []))
      .catch(() => setDestinations([]));
  }, []);

  useEffect(() => {
    if (isNew) return;
    promoService
      .getById(id)
      .then((p) => {
        const pf = p.package_filters || {};
        const deal = p.deal_section || {};
        setForm({
          title: p.title || "",
          slug: p.slug || "",
          status: p.status || "draft",
          destination_filter: p.destination_filter || "",
          hero_eyebrow: p.hero_eyebrow || "",
          hero_headline_main: p.hero_headline_main || "",
          hero_headline_price: p.hero_headline_price || "",
          hero_subcopy: p.hero_subcopy || "",
          hero_trust_lines: arrayToLines(p.hero_trust_lines),
          sticky_label: p.sticky_label || "",
          sticky_price: p.sticky_price || "",
          wa_message: p.wa_message || "",
          seo_title: p.seo_title || "",
          seo_description: p.seo_description || "",
          package_destination: pf.destination || p.destination_filter || "",
          package_featured: pf.featured === "true" || pf.featured === true,
          related_destinations: normalizeRelatedDestinations(p.related_destinations),
          related_enabled: p.related_enabled !== false,
          faqs_text: faqToLines(p.faqs),
          deal_enabled: deal.enabled !== false,
          deal_title: deal.title || "Up to INR 54,000 OFF",
          deal_subtitle: deal.subtitle || "on selected trips",
          deal_badge: deal.badge || "SUMMER HOLIDAY SALE!",
          deal_description: deal.description || "Connect with our destination experts to get exciting discounts",
          deal_button: deal.buttonLabel || "Know more about the Deal",
          deal_ends_at: deal.endsAt ? String(deal.endsAt).slice(0, 16) : "",
        });
        setHeroSlides(heroSlidesFromApi(p.hero_slides, uploadUrl));
        setSlugOk(true);
      })
      .catch(() => setError("Failed to load promo page."))
      .finally(() => setLoading(false));
  }, [id, isNew]);

  const buildPayload = () => {
    const fd = new FormData();
    fd.append("title", form.title);
    fd.append("slug", form.slug);
    fd.append("status", form.status);
    fd.append("destination_filter", form.destination_filter);
    fd.append("hero_eyebrow", form.hero_eyebrow);
    fd.append("hero_headline_main", form.hero_headline_main);
    fd.append("hero_headline_price", form.hero_headline_price);
    fd.append("hero_subcopy", form.hero_subcopy);
    fd.append("hero_trust_lines", JSON.stringify(linesToArray(form.hero_trust_lines)));
    fd.append(
      "hero_slides",
      JSON.stringify(
        heroSlides.map((s) => ({
          src: s.file ? "" : slideSrcForSave(s.src),
          pos: s.pos || "50% 40%",
          label: s.label || "",
        }))
      )
    );
    heroSlides.forEach((s, i) => {
      if (s.file) fd.append(`hero_slide_${i}`, s.file);
    });
    fd.append("sticky_label", form.sticky_label);
    fd.append("sticky_price", form.sticky_price);
    fd.append("wa_message", form.wa_message);
    fd.append("seo_title", form.seo_title);
    fd.append("seo_description", form.seo_description);
    fd.append("experiences", "[]");
    fd.append("why_items", "[]");
    fd.append("faqs", JSON.stringify(linesToFaqs(form.faqs_text)));
    fd.append("related_destinations", JSON.stringify(form.related_destinations));
    fd.append("related_enabled", String(form.related_enabled));
    fd.append(
      "deal_section",
      JSON.stringify({
        enabled: Boolean(form.deal_enabled),
        title: form.deal_title,
        subtitle: form.deal_subtitle,
        badge: form.deal_badge,
        description: form.deal_description,
        buttonLabel: form.deal_button,
        endsAt: form.deal_ends_at,
      })
    );
    fd.append("testimonials", "[]");
    fd.append(
      "package_filters",
      JSON.stringify({
        destination: form.package_destination || form.destination_filter,
        ...(form.package_featured ? { featured: "true" } : {}),
      })
    );
    return fd;
  };

  const updateRelatedDestinations = (event) => {
    const selectedIds = Array.from(event.target.selectedOptions).map((option) => option.value);
    setForm((f) => {
      const previous = new Map(f.related_destinations.map((item) => [String(item.id), item]));
      return {
        ...f,
        related_destinations: selectedIds.map((destId) => previous.get(destId) || { id: destId, price: "" }),
      };
    });
  };

  const setRelatedPrice = (destId, price) => {
    setForm((f) => ({
      ...f,
      related_destinations: f.related_destinations.map((item) =>
        String(item.id) === String(destId) ? { ...item, price } : item
      ),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("Title is required.");
      return;
    }
    if (!form.slug.trim()) {
      setError("URL slug is required.");
      return;
    }
    if (!slugOk) {
      setError("This URL slug is already in use. Choose another or use the suggested slug.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const fd = buildPayload();
      if (isNew) {
        await apiClient.post("/api/promos", fd);
        setSuccess("Promo page created.");
      } else {
        await apiClient.put(`/api/promos/${id}`, fd);
        setSuccess("Promo page saved.");
      }
      setTimeout(() => navigate("/admin/promos"), 1200);
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", minHeight: "100vh" }}>
        <AdminSidebar />
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>Loading…</div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#F5F0E8" }}>
      <AdminSidebar />
      <div className="aap-root" style={{ flex: 1, overflow: "auto" }}>
        <div className="aap-topbar">
          <button type="button" onClick={() => navigate("/admin/promos")} className="aap-back-btn">
            <ArrowLeft size={14} /> Back
          </button>
          <div>
            <h1 className="aap-topbar-title">{isNew ? "Create Promo Page" : "Edit Promo Page"}</h1>
            <p className="aap-topbar-sub">Campaign landing page builder</p>
          </div>
        </div>

        <div className="aap-content admin-promo-form">
          {error && <div className="aap-alert-error">{error}</div>}
          {success && <div className="aap-alert-success">{success}</div>}

          <form onSubmit={handleSubmit} className="aap-form">
            <PromoHeroSlidesEditor
              slides={heroSlides}
              onChange={setHeroSlides}
              destinationHint={form.destination_filter}
            />

            <section className="aap-section">
              <h3 className="aap-section-title">Basic</h3>
              <div className="aap-grid-2">
                <label className="aap-field">
                  <span className="aap-field-label">Page title *</span>
                  <input className="aap-input" value={form.title} onChange={set("title")} required />
                </label>
                <label className="aap-field">
                  <span className="aap-field-label">Status</span>
                  <select className="aap-input" value={form.status} onChange={set("status")}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </label>
              </div>

              <SlugEditor
                type="promo"
                value={form.slug}
                onChange={(slug) => setForm((f) => ({ ...f, slug }))}
                excludeId={isNew ? null : Number(id)}
                slugFromTitle={isNew}
                titleSource={form.title}
                pathPrefix="/promos/"
                onAvailabilityChange={setSlugOk}
              />

              <label className="aap-field full">
                <span className="aap-field-label">Destination name (for packages & inquiries)</span>
                <input
                  className="aap-input"
                  value={form.destination_filter}
                  onChange={set("destination_filter")}
                  placeholder="e.g. Bali"
                />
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
                  <input className="aap-input" value={form.hero_headline_price} onChange={set("hero_headline_price")} />
                </label>
              </div>
              <label className="aap-field full">
                <span className="aap-field-label">Main headline</span>
                <input className="aap-input" value={form.hero_headline_main} onChange={set("hero_headline_main")} />
              </label>
              <label className="aap-field full">
                <span className="aap-field-label">Subcopy</span>
                <textarea className="aap-input" rows={2} value={form.hero_subcopy} onChange={set("hero_subcopy")} />
              </label>
              <label className="aap-field full">
                <span className="aap-field-label">Trust lines (one per line)</span>
                <textarea className="aap-input" rows={4} value={form.hero_trust_lines} onChange={set("hero_trust_lines")} />
              </label>
            </section>

            <section className="aap-section">
              <h3 className="aap-section-title">Sticky bar & WhatsApp</h3>
              <div className="aap-grid-2">
                <label className="aap-field">
                  <span className="aap-field-label">Sticky label</span>
                  <input className="aap-input" value={form.sticky_label} onChange={set("sticky_label")} placeholder="Bali from" />
                </label>
                <label className="aap-field">
                  <span className="aap-field-label">Sticky price</span>
                  <input className="aap-input" value={form.sticky_price} onChange={set("sticky_price")} placeholder="₹29,999" />
                </label>
              </div>
              <label className="aap-field full">
                <span className="aap-field-label">WhatsApp pre-filled message</span>
                <textarea className="aap-input" rows={2} value={form.wa_message} onChange={set("wa_message")} />
              </label>
            </section>

            <section className="aap-section">
              <h3 className="aap-section-title">Package carousel filters</h3>
              <div className="aap-grid-2">
                <label className="aap-field">
                  <span className="aap-field-label">Filter by destination name</span>
                  <input className="aap-input" value={form.package_destination} onChange={set("package_destination")} />
                </label>
                <label className="aap-field aap-checkbox-row">
                  <input
                    type="checkbox"
                    checked={form.package_featured}
                    onChange={(e) => setForm((f) => ({ ...f, package_featured: e.target.checked }))}
                  />
                  <span>Featured packages only</span>
                </label>
              </div>
            </section>

            <section className="aap-section">
              <h3 className="aap-section-title">Bottom deal banner</h3>
              <label className="aap-field aap-checkbox-row">
                <input
                  type="checkbox"
                  checked={form.deal_enabled}
                  onChange={(e) => setForm((f) => ({ ...f, deal_enabled: e.target.checked }))}
                />
                <span>Show deal banner before footer</span>
              </label>
              <div className="aap-grid-2">
                <label className="aap-field">
                  <span className="aap-field-label">Main offer text</span>
                  <input className="aap-input" value={form.deal_title} onChange={set("deal_title")} />
                </label>
                <label className="aap-field">
                  <span className="aap-field-label">Subtitle</span>
                  <input className="aap-input" value={form.deal_subtitle} onChange={set("deal_subtitle")} />
                </label>
                <label className="aap-field">
                  <span className="aap-field-label">Sale badge</span>
                  <input className="aap-input" value={form.deal_badge} onChange={set("deal_badge")} />
                </label>
                <label className="aap-field">
                  <span className="aap-field-label">Sale ends at</span>
                  <input className="aap-input" type="datetime-local" value={form.deal_ends_at} onChange={set("deal_ends_at")} />
                </label>
              </div>
              <label className="aap-field full">
                <span className="aap-field-label">Short description</span>
                <input className="aap-input" value={form.deal_description} onChange={set("deal_description")} />
              </label>
              <label className="aap-field full">
                <span className="aap-field-label">Button label</span>
                <input className="aap-input" value={form.deal_button} onChange={set("deal_button")} />
              </label>
            </section>

            <section className="aap-section">
              <h3 className="aap-section-title">Popular related destinations</h3>
              <label className="aap-field aap-checkbox-row">
                <input
                  type="checkbox"
                  checked={form.related_enabled}
                  onChange={(e) => setForm((f) => ({ ...f, related_enabled: e.target.checked }))}
                />
                <span>Show related destinations section</span>
              </label>
              <label className="aap-field full">
                <span className="aap-field-label">Select destinations to show before footer</span>
                <select
                  className="aap-input aap-multi-select"
                  multiple
                  value={form.related_destinations.map((item) => String(item.id))}
                  onChange={updateRelatedDestinations}
                >
                  {destinations.map((dest) => (
                    <option key={dest.id} value={dest.id}>
                      {dest.name} {dest.country ? `- ${dest.country}` : ""}
                    </option>
                  ))}
                </select>
                <span className="aap-inline-note">Hold Ctrl to select multiple destinations.</span>
              </label>
              {form.related_destinations.length > 0 && (
                <div className="aap-related-price-grid">
                  {form.related_destinations.map((item) => {
                    const dest = destinations.find((d) => String(d.id) === String(item.id));
                    return (
                      <label key={item.id} className="aap-field">
                        <span className="aap-field-label">{dest?.name || `Destination ${item.id}`} starts at</span>
                        <input
                          className="aap-input"
                          value={item.price}
                          onChange={(e) => setRelatedPrice(item.id, e.target.value)}
                          placeholder="INR 17,500"
                        />
                      </label>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="aap-section">
              <h3 className="aap-section-title">FAQs before footer</h3>
              <label className="aap-field full">
                <span className="aap-field-label">FAQs (one per line: Question | Answer)</span>
                <textarea
                  className="aap-input"
                  rows={7}
                  value={form.faqs_text}
                  onChange={set("faqs_text")}
                  placeholder="Do Indians need a visa to travel? | Add answer here"
                />
              </label>
            </section>

            <section className="aap-section">
              <h3 className="aap-section-title">SEO</h3>
              <label className="aap-field full">
                <span className="aap-field-label">Meta title</span>
                <input className="aap-input" value={form.seo_title} onChange={set("seo_title")} />
              </label>
              <label className="aap-field full">
                <span className="aap-field-label">Meta description</span>
                <textarea className="aap-input" rows={2} value={form.seo_description} onChange={set("seo_description")} />
              </label>
            </section>

            <div className="aap-submit-row">
              <button type="submit" className="aap-submit-btn" disabled={saving || !slugOk}>
                <Save size={16} /> {saving ? "Saving…" : "Save promo page"}
              </button>
              {!isNew && form.status === "published" && form.slug && (
                <a href={`/promos/${form.slug}`} target="_blank" rel="noreferrer" className="aap-preview-link">
                  View live page
                </a>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
