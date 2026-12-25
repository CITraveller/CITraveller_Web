import { useState } from "react";
import { Clock, ExternalLink, MapPin, Navigation } from "lucide-react";

/**
 * Reusable Interactive Route Visualiser for travel itinerary guides.
 * - Zero paid API dependencies; works reliably on desktop & mobile.
 * - Interactive clickable stop markers, dashed SVG loop, leg-by-leg distance/duration pills,
 *   active stop info card, and one-click "Open Route in Google Maps" link.
 */
export default function GuideRouteMap({ routeMap }) {
  const stops = Array.isArray(routeMap?.stops) ? routeMap.stops : [];
  const [selectedIdx, setSelectedIdx] = useState(0);

  if (stops.length < 2) return null;

  const activeStop = stops[selectedIdx] || stops[0];

  // Build closed SVG polyline path connecting stops in sequence
  const pathD = stops
    .map((stop, idx) => `${idx === 0 ? "M" : "L"} ${stop.x} ${stop.y}`)
    .join(" ") + ` L ${stops[0].x} ${stops[0].y}`;

  return (
    <section
      id="route-map"
      className="guide-card guide-route-section"
      aria-labelledby="guide-route-map-heading"
    >
      <div className="guide-section-head">
        <div>
          <span className="guide-kicker">Interactive Route Visualiser</span>
          <h2 id="guide-route-map-heading">{routeMap.title || "Route Map"}</h2>
          {routeMap.subtitle ? <p className="guide-section-sub">{routeMap.subtitle}</p> : null}
        </div>
        {routeMap.googleMapsUrl ? (
          <a
            href={routeMap.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="guide-maps-ext-btn"
          >
            Open in Google Maps <ExternalLink size={14} aria-hidden="true" />
          </a>
        ) : null}
      </div>

      {/* Interactive SVG Route Canvas */}
      <div className="guide-route-canvas" role="group" aria-label="Interactive route stops">
        <svg
          className="guide-route-svg"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d={pathD}
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="1.2"
            strokeDasharray="2.5 2"
          />
          <path
            d={pathD}
            fill="none"
            stroke="#f59e0b"
            strokeWidth="0.9"
            strokeDasharray="2.5 2"
            strokeLinecap="round"
          />
        </svg>

        {stops.map((stop, idx) => {
          const isActive = idx === selectedIdx;
          return (
            <button
              key={stop.id || stop.name}
              type="button"
              className={`guide-route-pin${isActive ? " is-active" : ""}`}
              style={{ left: `${stop.x}%`, top: `${stop.y}%` }}
              onClick={() => setSelectedIdx(idx)}
              aria-pressed={isActive}
              aria-label={`Inspect ${stop.name} (${stop.role})`}
            >
              <span className="guide-route-pin-dot">
                <MapPin size={14} aria-hidden="true" />
              </span>
              <span className="guide-route-pin-label">
                <strong>{stop.name}</strong>
                <small>{stop.role}</small>
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Stop Detail Box */}
      <div className="guide-route-active-card" aria-live="polite">
        <div className="guide-route-active-head">
          <span className="guide-route-step-badge">Stop {selectedIdx + 1}</span>
          <h3>{activeStop.name}</h3>
          <span className="guide-route-role">{activeStop.role}</span>
        </div>
        <p>{activeStop.highlight}</p>
      </div>

      {/* Leg-by-Leg Driving Distance & Duration Strip */}
      <div className="guide-route-legs" aria-label="Driving distances between stops">
        {stops.map((stop, idx) => {
          const nextStop = stops[(idx + 1) % stops.length];
          return (
            <button
              key={`leg-${stop.id || idx}`}
              type="button"
              className={`guide-route-leg${idx === selectedIdx ? " is-active" : ""}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <div className="guide-route-leg-names">
                <Navigation size={13} aria-hidden="true" />
                <span>
                  {stop.name} → {nextStop.name}
                </span>
              </div>
              <div className="guide-route-leg-meta">
                <span>{stop.nextDistance}</span>
                <span>·</span>
                <span>
                  <Clock size={12} aria-hidden="true" /> {stop.nextDuration}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
