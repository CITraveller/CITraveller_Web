import { forwardRef } from "react";
import { Loader2 } from "lucide-react";

const Button = forwardRef(function Button(
  {
    as: Component = "button",
    variant = "primary",
    size = "md",
    fullWidth = false,
    loading = false,
    disabled = false,
    className = "",
    children,
    type,
    ...props
  },
  ref
) {
  const isDisabled = disabled || loading;
  const classes = [
    "btn",
    `btn-${variant}`,
    `btn-${size}`,
    fullWidth ? "btn-full" : "",
    loading ? "is-loading" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Component
      ref={ref}
      className={classes}
      type={Component === "button" ? type || "button" : undefined}
      disabled={Component === "button" ? isDisabled : undefined}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Loader2 size={17} className="btn-spinner" aria-hidden="true" /> : null}
      {children}
    </Component>
  );
});

export default Button;
