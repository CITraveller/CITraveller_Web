function Heading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  light = false,
  className = "",
  children,
}) {
  return (
    <div className={`ds-heading ds-heading-${align} ${light ? "ds-heading-light" : ""} ${className}`.trim()}>
      {eyebrow ? <span className="ds-eyebrow">{eyebrow}</span> : null}
      {title ? <h2>{title}</h2> : children}
      {subtitle ? <p>{subtitle}</p> : null}
    </div>
  );
}

export default Heading;
