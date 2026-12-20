/**
 * Pagination — classic page-number bar.
 * Props:
 *   page        number   current page (1-based)
 *   totalPages  number   total number of pages
 *   onPage      fn(n)    called when user clicks a page
 */
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ page, totalPages, onPage }) {
  if (!totalPages || totalPages <= 1) return null;

  // Build the page window: always show first, last, current ±2, with ellipsis
  const pages = [];
  const delta = 2;
  const rangeStart = Math.max(2, page - delta);
  const rangeEnd   = Math.min(totalPages - 1, page + delta);

  pages.push(1);
  if (rangeStart > 2) pages.push("…");
  for (let i = rangeStart; i <= rangeEnd; i++) pages.push(i);
  if (rangeEnd < totalPages - 1) pages.push("…");
  if (totalPages > 1) pages.push(totalPages);

  return (
    <div style={styles.wrap}>
      <button
        onClick={() => onPage(page - 1)}
        disabled={page <= 1}
        style={{ ...styles.btn, ...(page <= 1 ? styles.disabled : {}) }}
        aria-label="Previous page"
      >
        <ChevronLeft size={16} />
      </button>

      {pages.map((p, i) =>
        p === "…" ? (
          <span key={`ellipsis-${i}`} style={styles.ellipsis}>…</span>
        ) : (
          <button
            key={p}
            onClick={() => onPage(p)}
            style={{ ...styles.btn, ...(p === page ? styles.active : {}) }}
            aria-current={p === page ? "page" : undefined}
          >
            {p}
          </button>
        )
      )}

      <button
        onClick={() => onPage(page + 1)}
        disabled={page >= totalPages}
        style={{ ...styles.btn, ...(page >= totalPages ? styles.disabled : {}) }}
        aria-label="Next page"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}

const styles = {
  wrap: {
    display: "flex", alignItems: "center", justifyContent: "center",
    gap: "6px", padding: "32px 0 16px", flexWrap: "wrap",
  },
  btn: {
    minWidth: "38px", height: "38px", padding: "0 10px",
    border: "1px solid #e2e8f0", borderRadius: "8px",
    background: "white", color: "#1e293b", cursor: "pointer",
    fontSize: "14px", fontWeight: "600", display: "flex",
    alignItems: "center", justifyContent: "center",
    transition: "all 0.15s",
  },
  active: {
    background: "#2563eb", color: "white", borderColor: "#2563eb",
  },
  disabled: {
    opacity: 0.4, cursor: "not-allowed",
  },
  ellipsis: {
    padding: "0 4px", color: "#94a3b8", fontSize: "14px",
  },
};
