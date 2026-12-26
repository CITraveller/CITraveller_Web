import "../pages/destination/DestinationDetails.css";
import { PACKAGE_CATEGORIES } from "../constants/packageCategories";
import Button from "./ui/Button";

export default function Filter({
  categories = PACKAGE_CATEGORIES,
  selectedDuration,
  setSelectedDuration,
  minPrice,
  setMinPrice,
  maxPrice,
  setMaxPrice,
  selectedStyle,
  setSelectedStyle,
  resetStyleValue = "",
  onResetAll,
}) {
  const categoryOptions = categories.length ? categories : PACKAGE_CATEGORIES;

  const handleReset = () => {
    if (typeof onResetAll === "function") {
      onResetAll();
      return;
    }
    setSelectedDuration("");
    setMinPrice("");
    setMaxPrice("");
    setSelectedStyle(resetStyleValue);
  };

  return (
    <div className="sidebar-filters">

      {/* Duration */}
      <div className="filter-group-hz filter-group-first">
        <h4>Filters</h4>
        <select
          className="filter-select-hz"
          aria-label="Filter by trip duration"
          value={selectedDuration}
          onChange={(e) => setSelectedDuration(e.target.value)}
        >
          <option value="">All Durations</option>
          <option value="1-7">1-7 days</option>
          <option value="8-14">8-14 days</option>
          <option value="15+">15+ days</option>
        </select>
      </div>

      {/* Category / Travel Style */}
      <div className="filter-group-hz">
        <h4>Category</h4>
        <select
          className="filter-select-hz"
          aria-label="Filter by travel category"
          value={selectedStyle}
          onChange={(e) => setSelectedStyle(e.target.value)}
        >
          <option value="">All Categories</option>
          {categoryOptions.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div className="filter-group-hz">
        <h4>Price Range</h4>
        <div className="price-inputs-hz">
          <input
            type="number"
            aria-label="Minimum price in INR"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          />
          <span>to</span>
          <input
            type="number"
            aria-label="Maximum price in INR"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
        </div>
      </div>

      {/* Clear Filters Button */}
      <Button variant="secondary" fullWidth onClick={handleReset}>
        Clear Filters
      </Button>

    </div>
  );
}
