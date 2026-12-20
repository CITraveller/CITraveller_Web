import { forwardRef } from "react";

const Button = forwardRef(function Button(
  {
    as: Component = "button",
    variant = "primary",
    size = "md",
    fullWidth = false,
    className = "",
    children,
    type,
    ...props
  },
  ref
) {
  const classes = [
    "btn",
    `btn-${variant}`,
    `btn-${size}`,
    fullWidth ? "btn-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Component
      ref={ref}
      className={classes}
      type={Component === "button" ? type || "button" : undefined}
      {...props}
    >
      {children}
    </Component>
  );
});

export default Button;
