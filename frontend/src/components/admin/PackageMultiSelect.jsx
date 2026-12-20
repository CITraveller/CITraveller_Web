import { Package, X } from "lucide-react";

const styles = {
  wrap: { display: "flex", flexDirection: "column", gap: 10 },
  selected: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
    minHeight: 36,
    padding: "8px 10px",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    background: "#f8fafc",
  },
  empty: { color: "#94a3b8", fontSize: 13, padding: "4px 2px" },
  chip: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    background: "#fff7ed",
    color: "#c2410c",
    border: "1px solid #fdba74",
    borderRadius: 999,
    padding: "5px 10px",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
  },
  options: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
    maxHeight: 180,
    overflowY: "auto",
    padding: "10px",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
  },
  option: (active) => ({
    padding: "6px 12px",
    borderRadius: 999,
    fontSize: 13,
    fontWeight: 500,
    cursor: "pointer",
    border: active ? "1px solid #2563eb" : "1px solid #e2e8f0",
    background: active ? "#dbeafe" : "#fff",
    color: active ? "#1d4ed8" : "#334155",
  }),
};

export default function PackageMultiSelect({ packages = [], selectedIds = [], onChange }) {
  const ids = selectedIds.map(String).filter(Boolean);

  const toggle = (id) => {
    const value = String(id);
    const next = ids.includes(value)
      ? ids.filter((item) => item !== value)
      : [...ids, value];
    onChange(next);
  };

  const selectedPackages = packages.filter((pkg) => ids.includes(String(pkg.id)));

  return (
    <div style={styles.wrap}>
      <div style={styles.selected}>
        {selectedPackages.length ? (
          selectedPackages.map((pkg) => (
            <button
              key={pkg.id}
              type="button"
              style={styles.chip}
              onClick={() => toggle(pkg.id)}
              title="Remove package"
            >
              <Package size={12} />
              {pkg.title}
              <X size={12} />
            </button>
          ))
        ) : (
          <span style={styles.empty}>No packages selected — this coupon will not apply anywhere yet</span>
        )}
      </div>

      <div style={styles.options}>
        {packages.length === 0 ? (
          <span style={styles.empty}>No packages found.</span>
        ) : (
          packages.map((pkg) => {
            const active = ids.includes(String(pkg.id));
            return (
              <button
                key={pkg.id}
                type="button"
                style={styles.option(active)}
                onClick={() => toggle(pkg.id)}
                aria-pressed={active}
              >
                {pkg.title}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
