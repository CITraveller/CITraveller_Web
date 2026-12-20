import { ArrowDown, ArrowUp, Check, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";

export default function DestinationPackageSectionEditor({
  title,
  enabled,
  onEnabledChange,
  packages,
  selectedIds,
  onChange,
}) {
  const [query, setQuery] = useState("");
  const selected = selectedIds
    .map((id) => packages.find((pkg) => String(pkg.id) === String(id)))
    .filter(Boolean);

  const selectedIdSet = useMemo(() => new Set(selectedIds.map(String)), [selectedIds]);
  const available = packages.filter((pkg) => {
    if (selectedIdSet.has(String(pkg.id))) return false;
    const text = `${pkg.title || pkg.name || ""} ${pkg.destination || ""}`.toLowerCase();
    return text.includes(query.trim().toLowerCase());
  }).slice(0, 24);

  const addPackage = (id) => {
    if (!id) return;
    onChange([...selectedIds, String(id)]);
  };

  const removePackage = (id) => {
    onChange(selectedIds.filter((selectedId) => String(selectedId) !== String(id)));
  };

  const movePackage = (index, direction) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= selectedIds.length) return;
    const next = [...selectedIds];
    [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
    onChange(next);
  };

  return (
    <section className="destination-admin-section">
      <div className="destination-admin-section-head">
        <h4>{title}</h4>
        <label className="destination-toggle">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(event) => onEnabledChange(event.target.checked)}
          />
          <span>Enabled</span>
        </label>
      </div>

      <label className="destination-admin-field">
        <span><Search size={14} /> Search packages</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Package name or destination"
          disabled={!enabled}
        />
      </label>

      <div className="destination-package-picker" aria-label={`Available packages for ${title}`}>
        {available.length ? (
          available.map((pkg) => (
            <button
              key={pkg.id}
              type="button"
              className="destination-package-option"
              onClick={() => addPackage(pkg.id)}
              disabled={!enabled}
            >
              <span className="destination-package-option-main">
                <strong>{pkg.title || pkg.name}</strong>
                {pkg.destination ? <small>{pkg.destination}</small> : null}
              </span>
              <span className="destination-package-option-add">
                <Plus size={14} />
              </span>
            </button>
          ))
        ) : (
          <p className="destination-package-empty">No matching packages available.</p>
        )}
      </div>

      <div className="destination-selected-packages">
        <div className="destination-selected-heading">
          <span><Check size={14} /> Selected packages</span>
          <strong>{selected.length}</strong>
        </div>
        {selected.length ? (
          selected.map((pkg, index) => (
            <div className="destination-selected-package" key={pkg.id}>
              <span>{index + 1}. {pkg.title || pkg.name}</span>
              <div>
                <button type="button" onClick={() => movePackage(index, -1)} disabled={index === 0} title="Move up">
                  <ArrowUp size={14} />
                </button>
                <button type="button" onClick={() => movePackage(index, 1)} disabled={index === selected.length - 1} title="Move down">
                  <ArrowDown size={14} />
                </button>
                <button type="button" onClick={() => removePackage(pkg.id)} title="Remove package">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <p>No packages selected.</p>
        )}
      </div>
    </section>
  );
}
