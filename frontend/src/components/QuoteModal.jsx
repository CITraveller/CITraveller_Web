import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Phone, X } from "lucide-react";
import logoLight from "../assets/cit-logo-light.png";

function QuoteModal({ open, title, subtitle, packageSummary, sideImage, onClose, children }) {
  const closeButtonRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const previousActive = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const getFocusable = () => {
      if (!dialogRef.current) return [];
      return Array.from(
        dialogRef.current.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key === "Tab") {
        const focusables = getFocusable();
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey) {
          if (document.activeElement === first || !dialogRef.current?.contains(document.activeElement)) {
            event.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !dialogRef.current?.contains(document.activeElement)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      if (previousActive && typeof previousActive.focus === "function") {
        previousActive.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  // Split (image + form) layout is used only when a sideImage is supplied
  // and this isn't a package-summary popup — currently just the header
  // "Plan My Trip" button.
  const isSplit = Boolean(sideImage) && !packageSummary;

  const boxClassName = [
    "quote-modal-box",
    packageSummary ? "quote-modal-box-package" : "",
    isSplit ? "quote-modal-box-split" : "",
  ].filter(Boolean).join(" ");

  return createPortal(
    <div
      className="quote-modal-overlay"
      role="presentation"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className={boxClassName}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quote-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="quote-modal-sheet-handle" aria-hidden="true" />
        {packageSummary ? (
          <>
            <div className="quote-modal-pkg-header">
              <button
                ref={closeButtonRef}
                type="button"
                className="quote-modal-close quote-modal-close-plain"
                aria-label="Close quote form"
                onClick={onClose}
              >
                <X size={18} strokeWidth={2.2} />
              </button>
              <div className="quote-modal-pkg-row">
                {packageSummary.image ? (
                  <img
                    className="quote-modal-pkg-thumb"
                    src={packageSummary.image}
                    alt={packageSummary.title || "Package"}
                  />
                ) : null}
                <h2 id="quote-modal-title" className="quote-modal-pkg-title">
                  {packageSummary.title}
                </h2>
              </div>
              <div className="quote-modal-pkg-price-row">
                <strong className="quote-modal-pkg-price">{packageSummary.price}</strong>
                {packageSummary.originalPrice ? (
                  <del className="quote-modal-pkg-price-old">{packageSummary.originalPrice}</del>
                ) : null}
                {packageSummary.savingsLabel ? (
                  <span className="quote-modal-pkg-save">{packageSummary.savingsLabel}</span>
                ) : null}
              </div>
            </div>
            <div className="quote-modal-body">{children}</div>
          </>
        ) : isSplit ? (
          <>
            <div
              className="quote-modal-split-image"
              style={{ backgroundImage: `url(${sideImage})` }}
            >
              <div className="quote-modal-split-brand">
                <img
                  className="quote-modal-split-logo"
                  src={logoLight}
                  alt="Celebrate India Traveller"
                  width="150"
                  height="42"
                />
                <svg
                  className="quote-modal-split-squiggle"
                  viewBox="0 0 150 34"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 6 C 44 6, 58 30, 118 24"
                    stroke="#FFD700"
                    strokeWidth="1.6"
                    strokeDasharray="4 5"
                    strokeLinecap="round"
                  />
                  <path d="M110 15 L128 24 L110 33 L114 24 Z" fill="#FFD700" />
                </svg>
              </div>

              <div className="quote-modal-split-copy">
                <h3 className="quote-modal-split-heading">
                  You <b>Dream</b>.
                  <br />
                  We <b>Plan</b>.
                  <br />
                  You <b>Travel</b>.
                </h3>
                <span className="quote-modal-split-rule" aria-hidden="true" />
                <p className="quote-modal-split-tagline">Your perfect getaway starts here.</p>
              </div>
            </div>
            <div className="quote-modal-split-form">
              <button
                ref={closeButtonRef}
                type="button"
                className="quote-modal-close quote-modal-close-plain quote-modal-close-split"
                aria-label="Close quote form"
                onClick={onClose}
              >
                <X size={18} strokeWidth={2.2} />
              </button>

              <div className="quote-modal-split-header">
                <span className="quote-modal-split-icon" aria-hidden="true">
                  <Phone size={20} strokeWidth={2.2} />
                </span>
                <div className="quote-modal-split-header-text">
                  <h2 id="quote-modal-title">{title}</h2>
                  {subtitle ? <p>{subtitle}</p> : null}
                </div>
              </div>

              <div className="quote-modal-body quote-modal-split-body">{children}</div>
            </div>
          </>
        ) : (
          <>
            <div className="quote-modal-header">
              <button
                ref={closeButtonRef}
                type="button"
                className="quote-modal-close"
                aria-label="Close quote form"
                onClick={onClose}
              >
                <X size={18} strokeWidth={2.4} />
              </button>
              <div className="quote-modal-header-text">
                <h2 id="quote-modal-title">{title}</h2>
                {subtitle ? <p>{subtitle}</p> : null}
              </div>
              <span className="quote-modal-header-badge" aria-hidden="true">
                <Phone size={20} strokeWidth={2.2} />
              </span>
            </div>
            <div className="quote-modal-body">{children}</div>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}

export default QuoteModal;
