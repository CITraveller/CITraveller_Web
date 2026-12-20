function Container({ className = "", children, ...props }) {
  return (
    <div className={`container ds-container ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}

export default Container;
