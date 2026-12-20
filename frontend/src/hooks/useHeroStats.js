import { useEffect, useState } from "react";
import { categoryService } from "../services/categoryService";
import { destinationService } from "../services/destinationService";
import { packageService } from "../services/packageService";
import { reviewService } from "../services/reviewService";

const initialStats = [
  { label: "Tours", value: "0" },
  { label: "Destinations", value: "0" },
  { label: "Categories", value: "0" },
  { label: "Reviews", value: "0" },
];

export function useHeroStats() {
  const [stats, setStats] = useState(initialStats);

  useEffect(() => {
    async function fetchStats() {
      try {
        const [packages, destinations, categories, reviews] =
          await Promise.all([
            packageService.list(),
            destinationService.list(),
            categoryService.list(),
            reviewService.list(),
          ]);

        setStats([
          { label: "Tours", value: `${packages.length}+` },
          { label: "Destinations", value: `${destinations.length}+` },
          { label: "Categories", value: `${categories.length}+` },
          { label: "Reviews", value: `${reviews.length}+` },
        ]);
      } catch (error) {
        console.error("Error loading hero stats:", error);
      }
    }

    fetchStats();
  }, []);

  return stats;
}
