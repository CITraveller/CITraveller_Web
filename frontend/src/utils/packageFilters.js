export function filterPackages(packages, filters) {
  const {
    search = "",
    selectedCategory = "",
    minPrice = "",
    maxPrice = "",
    selectedDuration = "",
    selectedStyle = "",
  } = filters;

  return packages.filter((pkg) => {
    const styleMatch =
      !selectedStyle ||
      pkg.package_type?.toLowerCase().includes(selectedStyle.toLowerCase());

    const searchText = `${pkg.title || ""} ${pkg.destination || ""} ${
      pkg.destination_name || ""
    }`.toLowerCase();
    const searchMatch = !search || searchText.includes(search.toLowerCase());

    const categoryMatch =
      !selectedCategory ||
      `${pkg.destination || ""} ${pkg.destination_name || ""}`
        .toLowerCase()
        .includes(selectedCategory.toLowerCase());

    const minMatch = !minPrice || Number(pkg.price) >= Number(minPrice);
    const maxMatch = !maxPrice || Number(pkg.price) <= Number(maxPrice);

    let durationMatch = true;
    if (selectedDuration === "1-7") {
      durationMatch = pkg.days >= 1 && pkg.days <= 7;
    } else if (selectedDuration === "8-14") {
      durationMatch = pkg.days >= 8 && pkg.days <= 14;
    } else if (selectedDuration === "15+") {
      durationMatch = pkg.days >= 15;
    }

    return (
      searchMatch &&
      categoryMatch &&
      minMatch &&
      maxMatch &&
      styleMatch &&
      durationMatch
    );
  });
}
