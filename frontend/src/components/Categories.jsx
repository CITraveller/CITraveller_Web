import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { categoryService } from "../services/categoryService";
import Heading from "./ui/Heading";
import Section from "./ui/Section";
import { uploadUrl } from "../utils/imageUrl";

function Categories() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    categoryService
      .list()
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch((err) => console.log(err));
  }, []);

  const visibleCategories = categories.slice(0, 6);

  return (
    <Section className="category-section">
        <Heading
          title="Explore Tours by Category"
          subtitle="Find a travel style that matches how you want to spend your time."
        />

        <div className="tile-grid">
          {visibleCategories.map((item) => (
            <article
              key={item.id}
              className="tile-card"
              onClick={() =>
                navigate(
                  `/packages/${encodeURIComponent(item.name.toLowerCase())}`
                )
              }
              role="button"
              tabIndex={0}
            >
              <img src={uploadUrl(item.image)} alt={item.name} />

              <div className="tile-overlay">
                <h3>{item.name}</h3>
                <p>{item.count || 0} Tours</p>
              </div>
            </article>
          ))}
        </div>

        <style>{`
          .category-section {
            padding: 32px 0;
          }

          .category-section .ds-heading {
            margin-bottom: 18px;
          }

          .category-section .tile-grid {
            gap: 14px;
          }

          .category-section .tile-card {
            min-height: 170px;
          }

          .category-section .tile-card img {
            min-height: 170px;
          }
        `}</style>
    </Section>
  );
}

export default Categories;
