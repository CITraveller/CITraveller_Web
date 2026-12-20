import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import AdminSidebar from "../../components/admin/AdminSidebar";
import { homeSectionService } from "../../services/homeSectionService";
import { uploadUrl } from "../../utils/imageUrl";
import "../../styles/admin/AdminAddPackage.css";
import "../../styles/admin/AdminPromo.css";

const emptySection = (key) => ({
  section_key: key,
  enabled: true,
  title: key === "banner_carousel" ? "Home Banner Carousel" : key === "domestic" ? "India Trips" : "International Trips",
  subtitle: key === "banner_carousel" ? "" : key === "domestic" ? "A Journey Through Time, Colour And Culture" : "Explore The World Beyond Borders",
  button_text: key === "banner_carousel" ? "" : "Explore",
  button_url: key === "banner_carousel" ? "" : key === "domestic" ? "/domestic-destinations" : "/international-destinations",
  background_image: "",
  carousel_slides: [],
  imageFile: null,
  previewUrl: "",
});

const emptySlide = () => ({ image: "", url: "", alt: "", file: null, previewUrl: "" });

export default function HomeDestinationSections() {
  const [sections, setSections] = useState({
    banner_carousel: emptySection("banner_carousel"),
    domestic: emptySection("domestic"),
    international: emptySection("international"),
  });
  const [saving, setSaving] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    homeSectionService
      .getAll()
      .then((data) => {
        setSections({
          banner_carousel: { ...emptySection("banner_carousel"), ...(data.banner_carousel || {}) },
          domestic: { ...emptySection("domestic"), ...(data.domestic || {}) },
          international: { ...emptySection("international"), ...(data.international || {}) },
        });
      })
      .catch(() => setError("Could not load home destination sections."));
  }, []);

  const update = (key, patch) => {
    setSections((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));
  };

  const updateSlide = (index, patch) => {
    setSections((prev) => {
      const slides = [...(prev.banner_carousel?.carousel_slides || [])];
      slides[index] = { ...slides[index], ...patch };
      return {
        ...prev,
        banner_carousel: { ...prev.banner_carousel, carousel_slides: slides },
      };
    });
  };

  const addSlide = () => {
    setSections((prev) => ({
      ...prev,
      banner_carousel: {
        ...prev.banner_carousel,
        carousel_slides: [...(prev.banner_carousel?.carousel_slides || []), emptySlide()],
      },
    }));
  };

  const removeSlide = (index) => {
    setSections((prev) => ({
      ...prev,
      banner_carousel: {
        ...prev.banner_carousel,
        carousel_slides: (prev.banner_carousel?.carousel_slides || []).filter((_, i) => i !== index),
      },
    }));
  };

  const chooseImage = (key, file) => {
    if (!file) return;
    update(key, { imageFile: file, previewUrl: URL.createObjectURL(file) });
  };

  const chooseSlideImage = (index, file) => {
    if (!file) return;
    updateSlide(index, { file, previewUrl: URL.createObjectURL(file) });
  };

  const save = async (key) => {
    setSaving(key);
    setError("");
    setMessage("");
    try {
      const section = sections[key];
      const saved = await homeSectionService.update(key, {
        enabled: section.enabled,
        title: section.title,
        subtitle: section.subtitle,
        button_text: section.button_text,
        button_url: section.button_url,
        image: section.imageFile,
        carousel_slides: JSON.stringify((section.carousel_slides || []).map((slide) => ({
          image: slide.image || "",
          url: slide.url || "",
          alt: slide.alt || "",
        }))),
        ...Object.fromEntries(
          (section.carousel_slides || [])
            .map((slide, index) => [`banner_slide_${index}`, slide.file])
            .filter(([, file]) => file)
        ),
      });
      update(key, { ...saved, imageFile: null, previewUrl: "" });
      setMessage(`${section.title || key} section saved.`);
    } catch (err) {
      setError(err.message || "Could not save section.");
    } finally {
      setSaving("");
    }
  };

  const renderBannerCarousel = () => {
    const section = sections.banner_carousel || emptySection("banner_carousel");
    const slides = section.carousel_slides || [];
    return (
      <section className="aap-section">
        <h3 className="aap-section-title">Home Banner Carousel</h3>
        <label className="aap-field aap-checkbox-row">
          <input type="checkbox" checked={section.enabled} onChange={(event) => update("banner_carousel", { enabled: event.target.checked })} />
          <span>Show banner carousel before India Trips</span>
        </label>
        <button type="button" className="aap-back-btn" onClick={addSlide}>Add banner slide</button>
        {slides.map((slide, index) => {
          const preview = slide.previewUrl || uploadUrl(slide.image);
          return (
            <div className="destination-admin-section" key={index}>
              <div className="aap-grid-2">
                <label className="aap-field">
                  <span className="aap-field-label">Slide image</span>
                  <input className="aap-input" type="file" accept="image/*" onChange={(event) => chooseSlideImage(index, event.target.files?.[0])} />
                </label>
                <label className="aap-field">
                  <span className="aap-field-label">Click URL</span>
                  <input className="aap-input" value={slide.url || ""} onChange={(event) => updateSlide(index, { url: event.target.value })} placeholder="/package/example-slug" />
                </label>
              </div>
              <label className="aap-field full">
                <span className="aap-field-label">Alt text</span>
                <input className="aap-input" value={slide.alt || ""} onChange={(event) => updateSlide(index, { alt: event.target.value })} />
              </label>
              {preview ? (
                <div className="aap-image-preview">
                  <img src={preview} alt="" />
                </div>
              ) : null}
              <div className="aap-submit-row">
                <button type="button" className="aap-back-btn" onClick={() => removeSlide(index)}>Remove slide</button>
              </div>
            </div>
          );
        })}
        <div className="aap-submit-row">
          <button type="button" className="aap-save-btn" onClick={() => save("banner_carousel")} disabled={saving === "banner_carousel"}>
            <Save size={16} /> {saving === "banner_carousel" ? "Saving..." : "Save Banner Carousel"}
          </button>
        </div>
      </section>
    );
  };

  const renderSection = (key, label) => {
    const section = sections[key];
    const preview = section.previewUrl || uploadUrl(section.background_image);
    return (
      <section className="aap-section" key={key}>
        <h3 className="aap-section-title">{label}</h3>
        <label className="aap-field aap-checkbox-row">
          <input type="checkbox" checked={section.enabled} onChange={(event) => update(key, { enabled: event.target.checked })} />
          <span>Show this section on home page</span>
        </label>
        <div className="aap-grid-2">
          <label className="aap-field">
            <span className="aap-field-label">Title</span>
            <input className="aap-input" value={section.title || ""} onChange={(event) => update(key, { title: event.target.value })} />
          </label>
          <label className="aap-field">
            <span className="aap-field-label">Button text</span>
            <input className="aap-input" value={section.button_text || ""} onChange={(event) => update(key, { button_text: event.target.value })} />
          </label>
        </div>
        <label className="aap-field full">
          <span className="aap-field-label">Subtitle</span>
          <input className="aap-input" value={section.subtitle || ""} onChange={(event) => update(key, { subtitle: event.target.value })} />
        </label>
        <label className="aap-field full">
          <span className="aap-field-label">Button URL</span>
          <input className="aap-input" value={section.button_url || ""} onChange={(event) => update(key, { button_url: event.target.value })} />
        </label>
        <label className="aap-field full">
          <span className="aap-field-label">Background image</span>
          <input className="aap-input" type="file" accept="image/*" onChange={(event) => chooseImage(key, event.target.files?.[0])} />
        </label>
        {preview ? (
          <div className="aap-image-preview">
            <img src={preview} alt={`${label} background preview`} />
          </div>
        ) : null}
        <div className="aap-submit-row">
          <button type="button" className="aap-save-btn" onClick={() => save(key)} disabled={saving === key}>
            <Save size={16} /> {saving === key ? "Saving..." : `Save ${label}`}
          </button>
        </div>
      </section>
    );
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#F5F0E8" }}>
      <AdminSidebar />
      <div className="aap-root" style={{ flex: 1, overflow: "auto" }}>
        <div className="aap-topbar">
          <div>
            <h1 className="aap-topbar-title">Home Destination Sections</h1>
            <p className="aap-topbar-sub">Manage the Domestic and International destination showcase banners.</p>
          </div>
        </div>
        <div className="aap-content admin-promo-form">
          {error && <div className="aap-alert-error">{error}</div>}
          {message && <div className="aap-alert-success">{message}</div>}
          <div className="aap-form">
            {renderBannerCarousel()}
            {renderSection("domestic", "Domestic Destination Showcase")}
            {renderSection("international", "International Destination Showcase")}
          </div>
        </div>
      </div>
    </div>
  );
}
