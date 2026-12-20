import { MapPin, X } from "lucide-react";

export default function DestinationMultiSelect({
  destinations = [],
  selectedIds = [],
  onChange,
  required = false,
}) {
  const ids = selectedIds.map(String).filter(Boolean);

  const toggle = (id) => {
    const value = String(id);
    const next = ids.includes(value)
      ? ids.filter((item) => item !== value)
      : [...ids, value];
    onChange(next);
  };

  const selectedDestinations = destinations.filter((dest) => ids.includes(String(dest.id)));

  return (
    <div className="aap-destination-picker">
      <input
        className="aap-hidden-required"
        value={ids[0] || ""}
        onChange={() => {}}
        required={required}
        tabIndex={-1}
        aria-hidden="true"
      />

      <div className="aap-destination-selected">
        {selectedDestinations.length ? (
          selectedDestinations.map((dest, index) => (
            <button
              key={dest.id}
              type="button"
              className="aap-destination-chip"
              onClick={() => toggle(dest.id)}
              title="Remove destination"
            >
              <MapPin size={12} />
              {dest.name}
              {index === 0 && <span className="aap-destination-primary">Primary</span>}
              <X size={12} />
            </button>
          ))
        ) : (
          <span className="aap-destination-empty">Select one or more destinations</span>
        )}
      </div>

      <div className="aap-destination-options">
        {destinations.map((dest) => {
          const active = ids.includes(String(dest.id));
          return (
            <button
              key={dest.id}
              type="button"
              className={`aap-destination-option${active ? " active" : ""}`}
              onClick={() => toggle(dest.id)}
              aria-pressed={active}
            >
              {dest.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
