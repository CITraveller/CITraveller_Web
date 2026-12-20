function Heading({
  as = "h2",
  eyebrow,
  title,
  subtitle,
  align = "left",
  light = false,
  className = "",
  children,
}) {
  const Tag = as;
  const cleanTitle = typeof title === "string" ? title.trim() : title;
  return (
    <div className={`ds-heading ds-heading-${align} ${light ? "ds-heading-light" : ""} ${className}`.trim()}>
      {eyebrow ? <span className="ds-eyebrow">{eyebrow}</span> : null}
      {cleanTitle ? <Tag>{cleanTitle}</Tag> : children}
      {subtitle ? <p>{subtitle}</p> : null}
    </div>
  );
}

export default Heading;
