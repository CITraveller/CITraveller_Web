import { normalizeDisplayCopy } from "../constants/brand";

function parseArray(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function cleanLocation(value) {
  const text = String(value || "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!text) return "";

  const routeParts = text
    .split(/\s+(?:to|towards)\s+|→|➝|->|–|—|\|/i)
    .map((part) => part.trim())
    .filter(Boolean);

  const chosen = routeParts.length ? routeParts[routeParts.length - 1] : text;
  return normalizeDisplayCopy(chosen);
}

function dayStayLocation(day) {
  return cleanLocation(
    day?.nightStay ||
      day?.night_stay ||
      day?.stayLocation ||
      day?.stay_location ||
      day?.accommodationLocation ||
      day?.accommodation_location ||
      day?.location
  );
}

export function packageStaySummary(pkg) {
  const itinerary = parseArray(pkg?.itinerary);
  if (!itinerary.length) return "";

  const totalNights = Number(pkg?.nights) || Math.max(0, itinerary.length - 1);
  const overnightDays = itinerary.slice(0, totalNights || undefined);
  const groups = [];

  overnightDays.forEach((day) => {
    const location = dayStayLocation(day);
    if (!location) return;

    const last = groups[groups.length - 1];
    if (last && last.location.toLowerCase() === location.toLowerCase()) {
      last.nights += 1;
    } else {
      groups.push({ location, nights: 1 });
    }
  });

  return groups
    .filter((group) => group.nights > 0 && group.location)
    .map((group) => `${group.nights}N ${group.location}`)
    .join(", ");
}

export function fallbackStaySummary(pkg) {
  const nights = Number(pkg?.nights) || 0;
  const destination = pkg?.destination_name || pkg?.destination;
  if (!nights && !destination) return "";
  if (!nights) return destination || "";
  return `${nights} night${nights === 1 ? "" : "s"} stay${destination ? ` in ${destination}` : ""}`;
}
