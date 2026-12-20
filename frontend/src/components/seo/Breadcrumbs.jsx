import { Link } from "react-router-dom";

export default function Breadcrumbs({ items }) {
  return (
    <nav className="seo-breadcrumbs" aria-label="Breadcrumb">
      {items.map((item, index) => (
        <span key={item.path || item.name}>
          {index > 0 ? <span aria-hidden="true">/</span> : null}
          {index === items.length - 1 ? (
            <strong>{item.name}</strong>
          ) : (
            <Link to={item.path}>{item.name}</Link>
          )}
        </span>
      ))}
    </nav>
  );
}
