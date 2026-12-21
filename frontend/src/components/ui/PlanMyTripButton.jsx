import { ArrowRight } from "lucide-react";
import "./PlanMyTripButton.css";

/**
 * Shared "Plan My Trip" primary CTA button used across Hero, Package Details,
 * sticky sidebars, and mobile sticky bottom bars.
 *
 * Meets WCAG AA contrast (>= 8:1 dark text on orange-yellow gradient),
 * >= 48px touch target, subtle hover lift + arrow slide, active press state,
 * keyboard focus-visible ring, and prefers-reduced-motion support.
 */
export default function PlanMyTripButton({
  children = "Plan My Trip",
  onClick,
  type = "button",
  fullWidth = false,
  compact = false,
  disabled = false,
  className = "",
  ariaLabel,
  ...rest
}) {
  const classes = [
    "pmt-btn",
    fullWidth ? "pmt-btn--full" : "",
    compact ? "pmt-btn--compact" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type={type}
      className={classes}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      {...rest}
    >
      <span className="pmt-btn__label">{children}</span>
      <ArrowRight className="pmt-btn__arrow" size={18} strokeWidth={2.4} aria-hidden="true" />
    </button>
  );
}
