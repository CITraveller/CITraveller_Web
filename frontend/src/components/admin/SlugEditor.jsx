import { useEffect, useState, useRef } from "react";
import { slugify } from "../../utils/slug";
import { slugService } from "../../services/slugService";

/**
 * Slug field with live uniqueness check.
 * @param {object} props
 * @param {'package'|'destination'|'promo'} props.type
 * @param {string} props.value - controlled slug value
 * @param {(slug: string) => void} props.onChange
 * @param {number|null} props.excludeId - record id when editing
 * @param {string} props.titleSource - auto-fill from title when slug untouched
 * @param {string} props.pathPrefix - e.g. "/package/"
 */
export default function SlugEditor({
  type,
  value,
  onChange,
  excludeId = null,
  titleSource = "",
  pathPrefix = "",
  disabled = false,
  /** When false (editing), slug is not auto-derived from title */
  slugFromTitle = true,
  onAvailabilityChange,
}) {
  const [status, setStatus] = useState({ state: "idle", message: "", suggestion: null });
  const [manual, setManual] = useState(
    () => Boolean(value) || Boolean(excludeId) || !slugFromTitle
  );
  const debounceRef = useRef(null);
  const checkSeqRef = useRef(0);

  useEffect(() => {
    if (!slugFromTitle || excludeId) return;
    if (!manual && titleSource) {
      onChange(slugify(titleSource));
    }
  }, [titleSource, manual, onChange, slugFromTitle, excludeId]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    const slug = slugify(value);
    if (!slug) {
      setStatus({ state: "invalid", message: "Enter a valid URL slug.", suggestion: null });
      return;
    }

    const seq = ++checkSeqRef.current;
    setStatus({ state: "checking", message: "Checking availability…", suggestion: null });

    debounceRef.current = setTimeout(async () => {
      try {
        const result = await slugService.check(type, slug, excludeId);
        if (seq !== checkSeqRef.current) return;
        if (result.available) {
          setStatus({ state: "available", message: result.message, suggestion: null });
        } else {
          setStatus({
            state: "taken",
            message: result.message,
            suggestion: result.suggestion,
          });
        }
      } catch {
        if (seq !== checkSeqRef.current) return;
        setStatus({ state: "error", message: "Could not verify slug. You can still save.", suggestion: null });
      }
    }, 400);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [value, type, excludeId, onChange]);

  useEffect(() => {
    if (!onAvailabilityChange) return;
    const slug = slugify(value);
    if (!slug) {
      onAvailabilityChange(false);
      return;
    }
    // Block save only when slug is invalid or confirmed taken — not while checking
    const ok = status.state !== "taken" && status.state !== "invalid";
    onAvailabilityChange(ok);
  }, [value, status.state, onAvailabilityChange]);

  const previewUrl = value ? `${pathPrefix}${value}` : `${pathPrefix}…`;

  return (
    <div className="slug-editor">
      <label className="aap-field-label">URL slug</label>
      <div className="slug-editor-row">
        <input
          className="aap-input"
          type="text"
          value={value}
          disabled={disabled}
          placeholder="e.g. bali-tour-packages"
          onChange={(e) => {
            setManual(true);
            onChange(slugify(e.target.value));
          }}
        />
        {status.suggestion && status.state === "taken" && (
          <button
            type="button"
            className="slug-editor-use-suggestion"
            onClick={() => {
              setManual(true);
              onChange(status.suggestion);
            }}
          >
            Use {status.suggestion}
          </button>
        )}
      </div>
      <p className="slug-editor-preview">
        Preview: <code>{previewUrl}</code>
      </p>
      <p className={`slug-editor-status slug-editor-status--${status.state}`}>
        {status.message}
      </p>
    </div>
  );
}
