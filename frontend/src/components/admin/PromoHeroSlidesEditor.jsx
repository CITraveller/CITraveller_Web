import { useRef } from "react";
import { Upload, X } from "lucide-react";

const SLOT_COUNT = 3;
const DEFAULT_POSITIONS = ["50% 40%", "50% 35%", "50% 30%"];

export function emptyHeroSlide(index) {
  return {
    src: "",
    pos: DEFAULT_POSITIONS[index] || "50% 40%",
    label: `Slide ${index + 1}`,
    file: null,
    preview: "",
  };
}

export function heroSlidesFromApi(slides, uploadUrlFn) {
  const slots = [emptyHeroSlide(0), emptyHeroSlide(1), emptyHeroSlide(2)];
  if (!Array.isArray(slides)) return slots;
  slides.slice(0, SLOT_COUNT).forEach((s, i) => {
    slots[i] = {
      src: s.src || "",
      pos: s.pos || DEFAULT_POSITIONS[i],
      label: s.label || `Slide ${i + 1}`,
      file: null,
      preview: s.src ? uploadUrlFn(s.src) : "",
    };
  });
  return slots;
}

/**
 * Hero background carousel — up to 3 images (same as Bali promo header).
 */
export default function PromoHeroSlidesEditor({ slides, onChange, destinationHint = "" }) {
  const fileRefs = useRef([]);

  const updateSlide = (index, patch) => {
    onChange(slides.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  };

  const pickFile = (index, fileList) => {
    const file = fileList?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return false;
    updateSlide(index, { file, preview: URL.createObjectURL(file) });
    return true;
  };

  const clearSlide = (index) => {
    const slide = slides[index];
    if (slide?.preview?.startsWith("blob:")) URL.revokeObjectURL(slide.preview);
    onChange(slides.map((s, i) => (i === index ? emptyHeroSlide(index) : s)));
    if (fileRefs.current[index]) fileRefs.current[index].value = "";
  };

  return (
    <section className="aap-section aap-promo-hero-section" id="promo-hero-photos">
      <div className="aap-section-header">
        <span className="aap-section-emoji" aria-hidden="true">
          🖼️
        </span>
        <div>
          <h3 className="aap-section-title">Header slider photos</h3>
          <p className="aap-section-sub">
            Upload 2–3 wide photos for the rotating hero background (like the Bali promo page).
          </p>
        </div>
      </div>

      <p className="aap-section-note">
        JPEG, PNG, or WebP · landscape recommended (1920×1080). Click a box below to upload.
      </p>

      <div className="aap-promo-hero-grid">
        {slides.map((slide, index) => (
          <div key={index} className="aap-promo-hero-slot-wrap">
            <div
              className={`aap-promo-hero-slot${slide.preview ? " has-image" : ""}`}
              role="button"
              tabIndex={0}
              onClick={() => fileRefs.current[index]?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileRefs.current[index]?.click();
                }
              }}
            >
              {slide.preview ? (
                <>
                  <img src={slide.preview} alt="" />
                  <button
                    type="button"
                    className="img-del"
                    onClick={(e) => {
                      e.stopPropagation();
                      clearSlide(index);
                    }}
                    aria-label={`Remove slide ${index + 1}`}
                  >
                    <X size={12} color="#C62828" />
                  </button>
                  <div className="aap-cover-badge">SLIDE {index + 1}</div>
                </>
              ) : (
                <div className="aap-promo-hero-empty">
                  <Upload size={28} color="#C8924A" />
                  <span className="aap-add-photo-label">
                    Add photo {index + 1}
                    <br />
                    <span className="aap-add-photo-count">Click to upload</span>
                  </span>
                </div>
              )}
            </div>

            <input
              ref={(el) => {
                fileRefs.current[index] = el;
              }}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              className="aap-promo-hero-file-input"
              aria-label={`Upload header slide ${index + 1}`}
              onChange={(e) => {
                pickFile(index, e.target.files);
                e.target.value = "";
              }}
            />

            <label className="aap-field" style={{ marginTop: 10 }}>
              <span className="aap-field-label">Caption</span>
              <input
                className="aap-input"
                value={slide.label}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => updateSlide(index, { label: e.target.value })}
                placeholder={
                  destinationHint
                    ? `${destinationHint} — slide ${index + 1}`
                    : `Slide ${index + 1} caption`
                }
              />
            </label>
          </div>
        ))}
      </div>
    </section>
  );
}

export { SLOT_COUNT as PROMO_HERO_SLOT_COUNT };
