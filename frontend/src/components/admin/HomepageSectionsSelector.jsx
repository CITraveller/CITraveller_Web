/**
 * HomepageSectionsSelector.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Drop-in admin UI component that lets the admin pick which homepage sections
 * a package should appear in:
 *   • Top Domestic Packages
 *   • Top International Packages
 *   • Best of Honeymoon Escapes
 *   • Group Tours – Domestic
 *   • Group Tours – International
 *
 * Usage (in AddPackage.jsx / EditPackage.jsx):
 *
 *   import HomepageSectionsSelector from '../../components/admin/HomepageSectionsSelector';
 *
 *   // In form state:
 *   const [homepageSections, setHomepageSections] = useState([]);
 *
 *   // In handleSubmit:
 *   fd.append('homepage_sections', JSON.stringify(homepageSections));
 *
 *   // In JSX (inside your form, near the "Featured" toggle):
 *   <HomepageSectionsSelector value={homepageSections} onChange={setHomepageSections} />
 *
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useCallback } from "react";

const SECTIONS = [
  {
    id: "domestic",
    label: "Top Domestic Packages",
    icon: "🏔️",
    desc: "Appears in the Domestic carousel on the homepage",
    color: "#2563eb",
    bg: "#eff6ff",
    border: "#93c5fd",
  },
  {
    id: "international",
    label: "Top International Packages",
    icon: "✈️",
    desc: "Appears in the International carousel on the homepage",
    color: "#7c3aed",
    bg: "#f5f3ff",
    border: "#c4b5fd",
  },
  {
    id: "honeymoon",
    label: "Best of Honeymoon Escapes",
    icon: "💑",
    desc: "Appears in the Honeymoon section on the homepage",
    color: "#db2777",
    bg: "#fdf2f8",
    border: "#f9a8d4",
  },
  {
    id: "group_tours_domestic",
    label: "Group Tours – Domestic",
    icon: "🧑‍🤝‍🧑",
    desc: "Appears in the Domestic tab on the Group Tours page",
    color: "#b45309",
    bg: "#fff7ed",
    border: "#fdba74",
  },
  {
    id: "group_tours_international",
    label: "Group Tours – International",
    icon: "🌍",
    desc: "Appears in the International tab on the Group Tours page",
    color: "#0f766e",
    bg: "#f0fdfa",
    border: "#5eead4",
  },
];

/**
 * @param {{ value: string[], onChange: (next: string[]) => void }} props
 */
export default function HomepageSectionsSelector({ value = [], onChange }) {
  const toggle = useCallback(
    (id) => {
      onChange(
        value.includes(id) ? value.filter((s) => s !== id) : [...value, id]
      );
    },
    [value, onChange]
  );

  return (
    <div className="hss-root">
      <div className="hss-header">
        <span className="hss-icon">🏠</span>
        <div>
          <p className="hss-title">Homepage Sections</p>
          <p className="hss-subtitle">
            Choose which homepage sections display this package. A package can
            appear in multiple sections at once.
          </p>
        </div>
      </div>

      <div className="hss-grid">
        {SECTIONS.map((section) => {
          const active = value.includes(section.id);
          return (
            <button
              key={section.id}
              type="button"
              className={`hss-card${active ? " hss-card--active" : ""}`}
              onClick={() => toggle(section.id)}
              style={
                active
                  ? {
                      "--hss-color": section.color,
                      "--hss-bg": section.bg,
                      "--hss-border": section.border,
                    }
                  : {}
              }
              aria-pressed={active}
            >
              <span className="hss-card-icon">{section.icon}</span>
              <span className="hss-card-label">{section.label}</span>
              <span className="hss-card-desc">{section.desc}</span>
              <span className="hss-card-check" aria-hidden="true">
                {active ? "✔" : ""}
              </span>
            </button>
          );
        })}
      </div>

      {value.length > 0 && (
        <p className="hss-summary">
          Displaying in:{" "}
          <strong>
            {value
              .map((id) => SECTIONS.find((s) => s.id === id)?.label)
              .filter(Boolean)
              .join(", ")}
          </strong>
        </p>
      )}

      <style>{`
        .hss-root {
          margin: 0 0 1.5rem;
          padding: 1.25rem 1.5rem;
          background: #fafafa;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
        }
        .hss-header {
          display: flex;
          gap: .75rem;
          align-items: flex-start;
          margin-bottom: 1rem;
        }
        .hss-icon { font-size: 1.4rem; line-height: 1; }
        .hss-title {
          font-size: .95rem;
          font-weight: 700;
          color: #111;
          margin: 0 0 .2rem;
        }
        .hss-subtitle {
          font-size: .8rem;
          color: #6b7280;
          margin: 0;
        }
        .hss-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: .75rem;
        }
        .hss-card {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: .3rem;
          padding: 1rem 1rem .9rem;
          background: #fff;
          border: 2px solid #e5e7eb;
          border-radius: 10px;
          cursor: pointer;
          text-align: left;
          transition: border-color .15s, background .15s, box-shadow .15s;
        }
        .hss-card:hover {
          border-color: #d1d5db;
          box-shadow: 0 2px 8px rgba(0,0,0,.07);
        }
        .hss-card--active {
          background: var(--hss-bg, #eff6ff);
          border-color: var(--hss-border, #93c5fd);
          box-shadow: 0 0 0 3px color-mix(in srgb, var(--hss-border, #93c5fd) 30%, transparent);
        }
        .hss-card-icon { font-size: 1.5rem; }
        .hss-card-label {
          font-size: .85rem;
          font-weight: 700;
          color: #111;
          line-height: 1.3;
        }
        .hss-card--active .hss-card-label {
          color: var(--hss-color, #2563eb);
        }
        .hss-card-desc {
          font-size: .75rem;
          color: #9ca3af;
          line-height: 1.3;
        }
        .hss-card-check {
          position: absolute;
          top: .6rem;
          right: .75rem;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: var(--hss-color, #2563eb);
          color: #fff;
          font-size: .7rem;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity .15s;
        }
        .hss-card--active .hss-card-check { opacity: 1; }
        .hss-summary {
          margin: .9rem 0 0;
          font-size: .8rem;
          color: #374151;
        }
      `}</style>
    </div>
  );
}
