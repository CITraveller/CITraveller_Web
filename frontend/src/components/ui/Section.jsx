import Container from "./Container";

function Section({
  variant = "white",
  className = "",
  containerClassName = "",
  children,
  contained = true,
  ...props
}) {
  const content = contained ? (
    <Container className={containerClassName}>{children}</Container>
  ) : (
    children
  );

  return (
    <section className={`ds-section ds-section-${variant} ${className}`.trim()} {...props}>
      {content}
    </section>
  );
}

export default Section;
