import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowRight,
  BedDouble,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  Flag,
  Lightbulb,
  List,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Share2,
  Sun,
  Users,
  Utensils,
  Wallet,
} from "lucide-react";
import SeoHead from "../../seo/SeoHead";
import { blogPostingSchema, breadcrumbSchema, faqSchema } from "../../seo/schema";
import { getSeoGuideBySlug } from "../../data/seoGuides";
import { guideService } from "../../services/guideService";
import { packageService } from "../../services/packageService";
import { uploadUrl } from "../../utils/imageUrl";
import { normalizeDisplayCopy } from "../../constants/brand";
import { buildWhatsAppUrl, trackContact } from "../../utils/tracking";
import { SITE_URL } from "../../seo/destinationClusters";
import Button from "../../components/ui/Button";
import GuideRouteMap from "../../components/seo/GuideRouteMap";
import GuideEnquiryForm from "../../components/seo/GuideEnquiryForm";
import "./SeoGuidePage.css";

function cleanCopy(val) {
  if (!val || typeof val !== "string") return val || "";
  return val
    .replace(/\[CONFIRM[^\]]*\]\s*/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function normalizeGuideForDisplay(raw) {
  if (!raw) return null;
  const destination = raw.destination || raw.destinationName || "";
  const categoryLabel = raw.categoryLabel || raw.category || "Travel Guide";
  const packageQuery = raw.packageQuery || destination;

  const days = Array.isArray(raw.days)
    ? raw.days.map((d, idx) => ({
        ...d,
        dayNumber: d.dayNumber || d.day || idx + 1,
        drivingTime: d.drivingTime || d.driveTime || "",
        description: cleanCopy(d.description),
        places: Array.isArray(d.places) ? d.places : Array.isArray(d.placesToVisit) ? d.placesToVisit : [],
        travelNotes: cleanCopy(d.travelNotes || d.notes || ""),
      }))
    : [];

  const sections = Array.isArray(raw.sections)
    ? raw.sections.map((s) => ({
        ...s,
        paragraphs: (Array.isArray(s.paragraphs)
          ? s.paragraphs
          : s.body
            ? String(s.body).split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
            : []
        ).map(cleanCopy),
      }))
    : [];

  const bestTime = Array.isArray(raw.bestTime)
    ? raw.bestTime.length > 0
      ? { seasons: raw.bestTime }
      : null
    : raw.bestTime || null;

  const travelTips = Array.isArray(raw.travelTips)
    ? raw.travelTips.map((t) => ({
        ...t,
        text: cleanCopy(t.text || t.detail || ""),
      }))
    : [];

  const faqs = Array.isArray(raw.faqs)
    ? raw.faqs
        .map((f) => ({
          question: cleanCopy(f.question || f.q || ""),
          answer: cleanCopy(f.answer || f.a || ""),
        }))
        .filter((f) => f.question && f.answer)
    : [];

  const costTable = Array.isArray(raw.costTable)
    ? raw.costTable.map((r) => ({
        item: cleanCopy(r.item || r.category || ""),
        category: cleanCopy(r.category || r.item || ""),
        budget: cleanCopy(r.budget || ""),
        midRange: cleanCopy(r.midRange || r.mid || ""),
        luxury: cleanCopy(r.luxury || ""),
      }))
    : [];

  return {
    ...raw,
    intro: cleanCopy(raw.intro),
    destination,
    categoryLabel,
    packageQuery,
    days,
    sections,
    bestTime,
    travelTips,
    faqs,
    costTable: costTable.length > 0 ? costTable : raw.costTable,
  };
}

function resolveGuideImage(src) {
  if (!src) return "";
  if (/^https?:\/\//i.test(src) || src.startsWith("/")) return src;
  return uploadUrl(src);
}

function estimateReadingMinutes(guide) {
  if (!guide) return 3;
  const chunks = [
    guide.h1,
    guide.intro,
    ...(guide.overviewParagraphs || []),
    ...(guide.days || []).flatMap((d) => [
      d.title,
      d.description,
      ...(d.places || []),
      ...(d.activities || []),
      d.travelNotes,
    ]),
    ...(guide.sections || []).flatMap((s) => [s.heading, ...(s.paragraphs || [])]),
    ...(guide.budget?.categories || []).flatMap((c) => [c.category, c.notes]),
    ...(guide.bestTime?.seasons || []).flatMap((s) => [s.summary, s.considerations]),
    ...(guide.travelTips || []).flatMap((t) => [t.title, t.text]),
    ...(guide.faqs || []).flatMap((f) => [f.question, f.answer]),
  ].filter(Boolean);
  const words = chunks.join(" ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.round(words / 200));
}

function formatIsoDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function getPackageSellingPrice(pkg) {
  const mrp = Number(pkg?.price || 0);
  const discount = Number(pkg?.discount || 0);
  if (mrp <= 0) return 0;
  return discount > 0 ? Math.round(mrp * (1 - discount / 100)) : Math.round(mrp);
}

export default function SeoGuidePage() {
  const { slug } = useParams();
  const staticFallback = useMemo(() => normalizeGuideForDisplay(getSeoGuideBySlug(slug)), [slug]);
  const [guide, setGuide] = useState(staticFallback);
  const [guideLoading, setGuideLoading] = useState(!staticFallback);

  const [packages, setPackages] = useState([]);
  const [openFaq, setOpenFaq] = useState(0);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    setGuide(staticFallback);
    setGuideLoading(!staticFallback);
    guideService
      .get(slug)
      .then((apiGuide) => {
        if (active && apiGuide) {
          setGuide(normalizeGuideForDisplay(apiGuide));
        }
      })
      .catch(() => {
        // Keep staticFallback if available
      })
      .finally(() => {
        if (active) setGuideLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, staticFallback]);

  useEffect(() => {
    if (!guide?.packageQuery) {
      setPackages([]);
      return;
    }
    let active = true;
    packageService
      .listPaginated({ destination: guide.packageQuery }, 1, 6)
      .then(({ data }) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setPackages(data.slice(0, 3));
        } else if (active) {
          packageService
            .listPaginated({ search: guide.packageQuery }, 1, 3)
            .then((res) => {
              if (active) setPackages(Array.isArray(res?.data) ? res.data.slice(0, 3) : []);
            })
            .catch(() => {
              if (active) setPackages([]);
            });
        }
      })
      .catch(() => {
        if (active) setPackages([]);
      });
    return () => {
      active = false;
    };
  }, [guide?.packageQuery]);

  const readingMinutes = useMemo(() => estimateReadingMinutes(guide), [guide]);

  const tocItems = useMemo(() => {
    if (!guide) return [];
    const items = [];
    if (guide.overviewParagraphs?.length || guide.tripOverview) {
      items.push({ id: "overview", label: `${guide.destination} Itinerary Overview` });
    }
    if (guide.days?.length) {
      guide.days.forEach((day, idx) => {
        items.push({
          id: day.anchorId || `day-${idx + 1}`,
          label: day.tocLabel || `Day ${day.dayNumber || idx + 1} – ${day.destination || day.title}`,
        });
      });
    }
    if (guide.routeMap?.stops?.length >= 2) {
      items.push({ id: "route-map", label: "Route Map" });
    }
    if (guide.budget?.categories?.length || guide.costTable?.length) {
      items.push({ id: "travel-budget", label: "Estimated Travel Budget" });
    }
    if (guide.bestTime?.seasons?.length) {
      items.push({ id: "best-time", label: "Best Time to Visit" });
    }
    if (guide.travelTips?.length) {
      items.push({ id: "travel-tips", label: "Travel Tips" });
    }
    if (guide.sections?.length) {
      guide.sections.forEach((sec, idx) => {
        items.push({ id: `section-${idx + 1}`, label: sec.heading });
      });
    }
    if (guide.faqs?.length) {
      items.push({ id: "faqs", label: "Frequently Asked Questions" });
    }
    items.push({ id: "plan-this-trip", label: "Customise & Enquire" });
    return items;
  }, [guide]);

  if (guideLoading && !guide) {
    return (
      <section className="guide-not-found" aria-busy="true">
        <p>Loading travel guide...</p>
      </section>
    );
  }

  if (!guide) {
    return (
      <section className="guide-not-found">
        <SeoHead title="Travel Guide Not Found | CITraveller" path="/guides" robots="noindex, follow" />
        <h1>Travel Guide Not Found</h1>
        <p>Browse our available destination and itinerary planning guides below.</p>
        <Link to="/guides" className="guide-not-found-link">
          View All Travel Guides →
        </Link>
      </section>
    );
  }

  const canonicalPath = `/guides/${guide.slug}`;
  const fallbackPkgImg = packages?.[0]?.image ? uploadUrl(packages[0].image) : "";
  const coverSrc = resolveGuideImage(guide.coverImage) || fallbackPkgImg || `${SITE_URL}/og-hero.jpg`;
  const pageUrl =
    typeof window !== "undefined" ? window.location.href : `${SITE_URL}${canonicalPath}`;
  const waHref = buildWhatsAppUrl({
    packageName: guide.h1,
    pageUrl,
  });

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(pageUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: guide.h1, text: guide.intro, url: pageUrl });
        return;
      } catch {
        // User cancelled
      }
    }
    handleCopyLink();
  };

  const faqTuples = (guide.faqs || [])
    .filter((f) => f && f.question && f.answer)
    .map((f) => [f.question, f.answer]);

  const schemas = [
    breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Travel Guides", path: "/guides" },
      { name: guide.h1, path: canonicalPath },
    ]),
    blogPostingSchema({
      title: guide.h1,
      description: guide.metaDescription,
      path: canonicalPath,
      image: coverSrc,
      author: guide.author || "CITraveller Editorial Team",
      datePublished: guide.datePublished,
      dateModified: guide.dateModified || guide.datePublished,
    }),
    faqTuples.length ? faqSchema(faqTuples) : null,
  ].filter(Boolean);

  return (
    <article className="guide-page">
      <SeoHead
        title={guide.title}
        description={guide.metaDescription}
        path={canonicalPath}
        canonicalUrl={`${SITE_URL}${canonicalPath}`}
        image={coverSrc}
        imageAlt={guide.coverImageAlt || `${guide.h1} — CITraveller`}
        type="article"
        schema={schemas}
      />

      {/* ── SECTION 1: CLEAN EDITORIAL MAGAZINE HEADER ─────────────────────── */}
      <header className="guide-hero guide-hero--editorial">
        <div className="guide-container guide-hero-editorial-inner">
          <nav className="guide-breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <Link to="/guides">Travel Guides</Link>
            {guide.destination ? (
              <>
                <ChevronRight size={14} aria-hidden="true" />
                <Link to={`/destinations/${guide.destination.toLowerCase()}`}>{guide.destination}</Link>
              </>
            ) : null}
          </nav>

          <div className="guide-hero-pills">
            {guide.categoryLabel ? (
              <span className="guide-pill guide-pill--accent">{guide.categoryLabel}</span>
            ) : null}
            {guide.destination ? (
              <span className="guide-pill">{guide.destination}</span>
            ) : null}
          </div>

          <h1>{guide.h1}</h1>

          <div className="guide-hero-meta-row">
            <div className="guide-hero-author">
              {guide.dateModified || guide.datePublished ? (
                <span className="guide-meta-item">
                  <Calendar size={14} aria-hidden="true" />
                  {formatIsoDate(guide.dateModified || guide.datePublished)}
                </span>
              ) : null}
              <span className="guide-meta-item">
                <Clock size={14} aria-hidden="true" />
                {readingMinutes} Min Read
              </span>
              {guide.author ? (
                <span className="guide-meta-item">
                  Written by <strong>{guide.author}</strong>
                </span>
              ) : null}
            </div>

            <div className="guide-hero-share" aria-label="Share this travel guide">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`${guide.h1} — ${pageUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="guide-share-btn"
                aria-label="Share on WhatsApp"
              >
                <MessageCircle size={14} aria-hidden="true" /> WhatsApp
              </a>
              <button
                type="button"
                className="guide-share-btn"
                onClick={handleCopyLink}
                aria-label="Copy article link"
              >
                {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                {copied ? "Copied" : "Copy link"}
              </button>
              <button
                type="button"
                className="guide-share-btn"
                onClick={handleNativeShare}
                aria-label="Share guide"
              >
                <Share2 size={14} aria-hidden="true" /> Share
              </button>
            </div>
          </div>

          {coverSrc ? (
            <figure className="guide-cover-figure">
              <img
                src={coverSrc}
                alt={guide.coverImageAlt || guide.h1}
                width="1200"
                height="580"
                loading="eager"
                fetchPriority="high"
                decoding="sync"
              />
            </figure>
          ) : null}

          {guide.intro ? <p className="guide-hero-intro">{guide.intro}</p> : null}
        </div>
      </header>

      {/* ── SECTION 2: TRIP OVERVIEW PANEL ────────────────────────────────── */}
      {guide.tripOverview ? (
        <section className="guide-overview-strip" aria-label="Trip quick overview">
          <div className="guide-container">
            <div className="guide-overview-grid">
              <div className="guide-ov-item">
                <Calendar size={18} aria-hidden="true" />
                <div>
                  <span>Duration</span>
                  <strong>{guide.tripOverview.duration}</strong>
                </div>
              </div>
              <div className="guide-ov-item">
                <MapPin size={18} aria-hidden="true" />
                <div>
                  <span>Destinations</span>
                  <strong>{guide.tripOverview.destinations}</strong>
                </div>
              </div>
              <div className="guide-ov-item">
                <Navigation size={18} aria-hidden="true" />
                <div>
                  <span>Starting Point</span>
                  <strong>{guide.tripOverview.startPoint}</strong>
                </div>
              </div>
              <div className="guide-ov-item">
                <Flag size={18} aria-hidden="true" />
                <div>
                  <span>Ending Point</span>
                  <strong>{guide.tripOverview.endPoint}</strong>
                </div>
              </div>
              <div className="guide-ov-item">
                <Compass size={18} aria-hidden="true" />
                <div>
                  <span>Travel Style</span>
                  <strong>{guide.tripOverview.travelStyle}</strong>
                </div>
              </div>
              <div className="guide-ov-item">
                <Users size={18} aria-hidden="true" />
                <div>
                  <span>Ideal Travellers</span>
                  <strong>{guide.tripOverview.idealTravellers}</strong>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* ── MAIN 2-COLUMN EDITORIAL LAYOUT (CONTENT + STICKY SIDEBAR TOC) ── */}
      <div className="guide-container guide-layout">
        {/* Mobile Collapsible TOC */}
        {tocItems.length > 0 ? (
          <div className="guide-mobile-toc">
            <button
              type="button"
              className="guide-mobile-toc-btn"
              onClick={() => setMobileTocOpen((o) => !o)}
              aria-expanded={mobileTocOpen}
            >
              <span>
                <List size={16} aria-hidden="true" /> Table of Contents
              </span>
              <ChevronDown
                size={18}
                className={mobileTocOpen ? "is-rotated" : ""}
                aria-hidden="true"
              />
            </button>
            {mobileTocOpen ? (
              <nav className="guide-mobile-toc-list" aria-label="Guide sections">
                <ol>
                  {tocItems.map((item) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`} onClick={() => setMobileTocOpen(false)}>
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            ) : null}
          </div>
        ) : null}

        {/* Main Article Column */}
        <div className="guide-main">
          {/* Overview Narrative */}
          {guide.overviewParagraphs?.length ? (
            <section id="overview" className="guide-card guide-prose-card">
              <span className="guide-kicker">Route Overview</span>
              <h2>{guide.destination} Itinerary Overview</h2>
              {guide.overviewParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
              <p className="guide-inline-link-note">
                Comparing costs or departure options? See our{" "}
                <Link to="/guides/kerala-trip-cost-from-pune-mumbai">
                  Kerala Trip Cost Guide
                </Link>{" "}
                or browse live{" "}
                <Link to={`/destinations/${guide.destination.toLowerCase()}`}>
                  {guide.destination} Tour Packages
                </Link>
                .
              </p>
            </section>
          ) : null}

          {/* ── DAY-BY-DAY EDITORIAL TIMELINE CARDS ──────────────────────── */}
          {guide.days?.length ? (
            <section className="guide-days-section" aria-label="Day-by-day itinerary">
              <div className="guide-section-head">
                <div>
                  <span className="guide-kicker">Day-by-Day Plan</span>
                  <h2>Detailed {guide.days.length}-Day Itinerary</h2>
                </div>
              </div>

              <div className="guide-timeline">
                {guide.days.map((day, idx) => {
                  const dayImg = resolveGuideImage(day.image);
                  return (
                    <article
                      key={day.anchorId || idx}
                      id={day.anchorId || `day-${idx + 1}`}
                      className="guide-day-card"
                    >
                      <div className="guide-day-header">
                        <span className="guide-day-badge">DAY {day.dayNumber || `0${idx + 1}`}</span>
                        <span className="guide-day-dest">
                          <MapPin size={13} aria-hidden="true" /> {day.destination}
                        </span>
                      </div>

                      <h3 className="guide-day-title">{day.title}</h3>

                      {(day.routeFrom || day.distance || day.drivingTime) ? (
                        <div className="guide-day-metrics">
                          {day.routeFrom && day.routeTo ? (
                            <span className="guide-metric-pill">
                              <Navigation size={13} aria-hidden="true" /> {day.routeFrom} → {day.routeTo}
                            </span>
                          ) : null}
                          {day.distance ? (
                            <span className="guide-metric-pill">
                              <Compass size={13} aria-hidden="true" /> {day.distance}
                            </span>
                          ) : null}
                          {day.drivingTime ? (
                            <span className="guide-metric-pill">
                              <Clock size={13} aria-hidden="true" /> {day.drivingTime}
                            </span>
                          ) : null}
                        </div>
                      ) : null}

                      {dayImg ? (
                        <figure className="guide-day-figure">
                          <img
                            src={dayImg}
                            alt={day.imageAlt || `${day.title} — ${day.destination}`}
                            width="800"
                            height="450"
                            loading="lazy"
                            decoding="async"
                          />
                        </figure>
                      ) : null}

                      <p className="guide-day-desc">{day.description}</p>

                      <div className="guide-day-lists">
                        {day.places?.length ? (
                          <div className="guide-day-list-box">
                            <h4>Places to Visit</h4>
                            <ul>
                              {day.places.map((place, pIdx) => (
                                <li key={pIdx}>
                                  <MapPin size={13} aria-hidden="true" /> {place}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : null}

                        {day.activities?.length ? (
                          <div className="guide-day-list-box">
                            <h4>Activities &amp; Experiences</h4>
                            <ul>
                              {day.activities.map((act, aIdx) => (
                                <li key={aIdx}>
                                  <Check size={13} aria-hidden="true" /> {act}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : null}
                      </div>

                      {day.travelNotes ? (
                        <div className="guide-day-note">
                          <Lightbulb size={15} aria-hidden="true" />
                          <span>
                            <strong>Practical note:</strong> {day.travelNotes}
                          </span>
                        </div>
                      ) : null}

                      <div className="guide-day-footer">
                        {day.overnight ? (
                          <span>
                            <BedDouble size={14} aria-hidden="true" />{" "}
                            <strong>Overnight:</strong> {day.overnight}
                          </span>
                        ) : null}
                        {day.meals ? (
                          <span>
                            <Utensils size={14} aria-hidden="true" />{" "}
                            <strong>Meals:</strong> {day.meals}
                          </span>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Contextual Mid-Article CTA */}
              <div className="guide-mid-cta">
                <div>
                  <h3>Want to tweak this route or add extra nights?</h3>
                  <p>
                    Every {guide.destination} itinerary can be customised around your flights,
                    preferred resorts, and travel pace.
                  </p>
                </div>
                <Button
                  onClick={() =>
                    document.getElementById("plan-this-trip")?.scrollIntoView({ behavior: "smooth" })
                  }
                >
                  Customise This Itinerary <ArrowRight size={16} aria-hidden="true" />
                </Button>
              </div>
            </section>
          ) : null}

          {/* ── INTERACTIVE ROUTE MAP ─────────────────────────────────────── */}
          {guide.routeMap ? <GuideRouteMap routeMap={guide.routeMap} /> : null}

          {/* ── ESTIMATED TRAVEL BUDGET ───────────────────────────────────── */}
          {guide.budget?.categories?.length ? (
            <section id="travel-budget" className="guide-card guide-budget-section">
              <span className="guide-kicker">Transparent Cost Planning</span>
              <h2>Estimated Travel Budget</h2>
              <p className="guide-section-sub">{guide.budget.intro}</p>

              {guide.budget.assumptions?.length ? (
                <div className="guide-assumptions-box">
                  <h3>Planning Assumptions</h3>
                  <ul>
                    {guide.budget.assumptions.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="guide-budget-grid">
                {guide.budget.categories.map((cat, idx) => (
                  <div key={idx} className="guide-budget-item">
                    <div className="guide-budget-item-head">
                      <Wallet size={16} aria-hidden="true" />
                      <h3>{cat.category}</h3>
                    </div>
                    <p>{cat.notes}</p>
                    <span className="guide-budget-range">{cat.indicativeRange}</span>
                  </div>
                ))}
              </div>

              {guide.budget.note ? (
                <div className="guide-budget-cta-note">
                  <p>{guide.budget.note}</p>
                  <Button
                    size="sm"
                    onClick={() =>
                      document.getElementById("plan-this-trip")?.scrollIntoView({ behavior: "smooth" })
                    }
                  >
                    Get a {guide.destination} Tour Quote <ArrowRight size={15} aria-hidden="true" />
                  </Button>
                </div>
              ) : null}
            </section>
          ) : guide.costTable?.length ? (
            <section id="travel-budget" className="guide-card">
              <h2>Estimated Cost Breakdown</h2>
              <div className="guide-table-wrap">
                <table className="guide-cost-table">
                  <thead>
                    <tr>
                      <th>Expense Item</th>
                      <th>Budget (3-Star)</th>
                      <th>Comfort (4-Star / Boutique)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {guide.costTable.map((row, idx) => (
                      <tr key={idx}>
                        <td><strong>{row.item}</strong></td>
                        <td>{row.budget}</td>
                        <td>{row.midRange}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}

          {/* ── BEST TIME TO VISIT ────────────────────────────────────────── */}
          {guide.bestTime?.seasons?.length ? (
            <section id="best-time" className="guide-card guide-seasons-section">
              <span className="guide-kicker">Seasonal Guide</span>
              <h2>Best Time to Visit {guide.destination}</h2>
              <p className="guide-section-sub">{guide.bestTime.intro}</p>

              <div className="guide-seasons-grid">
                {guide.bestTime.seasons.map((s) => (
                  <div key={s.season} className="guide-season-card">
                    <div className="guide-season-head">
                      <span className="guide-season-badge">
                        <Sun size={13} aria-hidden="true" /> {s.label}
                      </span>
                      <span className="guide-season-months">{s.months}</span>
                    </div>
                    <h3>{s.season} Season</h3>
                    <p>{s.summary}</p>
                    <p className="guide-season-note">
                      <strong>Keep in mind:</strong> {s.considerations}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* ── TRAVEL TIPS ───────────────────────────────────────────────── */}
          {guide.travelTips?.length ? (
            <section id="travel-tips" className="guide-card guide-tips-section">
              <span className="guide-kicker">Practical Advice</span>
              <h2>{guide.destination} Travel Tips</h2>
              <div className="guide-tips-grid">
                {guide.travelTips.map((tip, idx) => (
                  <div key={idx} className="guide-tip-card">
                    <h3>{tip.title}</h3>
                    <p>{tip.text}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* Backward-compatible generic sections for other guides */}
          {guide.sections?.length
            ? guide.sections.map((sec, idx) => (
                <section key={idx} id={`section-${idx + 1}`} className="guide-card guide-prose-card">
                  <h2>{sec.heading}</h2>
                  {sec.paragraphs.map((p, pIdx) => (
                    <p key={pIdx}>{p}</p>
                  ))}
                </section>
              ))
            : null}

          {/* ── FAQS ──────────────────────────────────────────────────────── */}
          {guide.faqs?.length ? (
            <section id="faqs" className="guide-card guide-faq-section">
              <span className="guide-kicker">Common Questions</span>
              <h2>Frequently Asked Questions</h2>
              <div className="guide-faq-list">
                {guide.faqs.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={idx} className={`guide-faq-item${isOpen ? " is-open" : ""}`}>
                      <button
                        type="button"
                        className="guide-faq-q"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        aria-expanded={isOpen}
                      >
                        <span className="guide-faq-q-text">
                          <span className="guide-faq-num">{String(idx + 1).padStart(2, "0")}</span>
                          <span>{faq.question}</span>
                        </span>
                        <ChevronDown size={18} aria-hidden="true" />
                      </button>
                      {isOpen ? <div className="guide-faq-a">{faq.answer}</div> : null}
                    </div>
                  );
                })}
              </div>
            </section>
          ) : null}

          {/* ── LIVE MATCHING TOUR PACKAGES FROM CMS ──────────────────────── */}
          {packages.length > 0 ? (
            <section className="guide-packages-section" aria-labelledby="guide-packages-heading">
              <div className="guide-section-head">
                <div>
                  <span className="guide-kicker">Bookable Packages</span>
                  <h2 id="guide-packages-heading">
                    Customisable {guide.destination} Tour Packages
                  </h2>
                </div>
                <Link
                  to={`/destinations/${guide.destination.toLowerCase()}`}
                  className="guide-view-all-link"
                >
                  View All {guide.destination} Packages <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
              <div className="guide-pkg-grid">
                {packages.map((pkg) => {
                  const selling = getPackageSellingPrice(pkg);
                  return (
                    <Link
                      key={pkg.id}
                      to={`/package/${pkg.slug || pkg.id}`}
                      className="guide-pkg-card"
                    >
                      {pkg.image ? (
                        <div className="guide-pkg-media">
                          <img
                            src={uploadUrl(pkg.image)}
                            alt={`${normalizeDisplayCopy(pkg.title)} — ${guide.destination} package`}
                            width="400"
                            height="250"
                            loading="lazy"
                            decoding="async"
                          />
                          <span className="guide-pkg-dur">
                            {pkg.nights}N / {pkg.days}D
                          </span>
                        </div>
                      ) : null}
                      <div className="guide-pkg-body">
                        <h3>{normalizeDisplayCopy(pkg.title)}</h3>
                        {selling > 0 ? (
                          <p className="guide-pkg-price">
                            From <strong>₹{selling.toLocaleString("en-IN")}</strong> / person
                          </p>
                        ) : null}
                        <span className="guide-pkg-cta">
                          View Itinerary <ArrowRight size={14} aria-hidden="true" />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ) : null}

          {/* ── RELATED GUIDES & DESTINATIONS ────────────────────────────── */}
          {(guide.relatedDestinations?.length || guide.relatedGuides?.length) ? (
            <section className="guide-related-section" aria-labelledby="guide-related-heading">
              <span className="guide-kicker">Continue Exploring</span>
              <h2 id="guide-related-heading">Related Guides &amp; {guide.destination} Pages</h2>
              <div className="guide-related-grid">
                {[...(guide.relatedDestinations || []), ...(guide.relatedGuides || [])].map(
                  (item) => (
                    <Link key={item.to} to={item.to} className="guide-related-card">
                      <strong>{item.label}</strong>
                      {item.description ? <p>{item.description}</p> : null}
                      <span>
                        Explore <ArrowRight size={14} aria-hidden="true" />
                      </span>
                    </Link>
                  )
                )}
              </div>
            </section>
          ) : null}

          {/* ── ITINERARY-SPECIFIC ENQUIRY FORM ──────────────────────────── */}
          <section
            id="plan-this-trip"
            className="guide-enquiry-section"
            aria-labelledby="guide-enquiry-heading"
          >
            <div className="guide-enquiry-grid">
              <div className="guide-enquiry-copy">
                <span className="guide-kicker guide-kicker--light">Custom Holiday Planning</span>
                <h2 id="guide-enquiry-heading">Plan This {guide.destination} Trip With CITraveller</h2>
                <p>
                  Share your travel dates, departure city, and group size. Our travel planners will
                  tailor this itinerary with verified hotels, private transfers, and transparent
                  pricing.
                </p>
                <div className="guide-enquiry-direct">
                  <a
                    href="tel:+917030306620"
                    className="guide-direct-btn"
                    onClick={() => trackContact({ channel: "guide_form_call", contentName: guide.h1 })}
                  >
                    <Phone size={15} aria-hidden="true" /> +91 70303 06620
                  </a>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="guide-direct-btn guide-direct-btn--wa"
                    onClick={() => trackContact({ channel: "guide_form_whatsapp", contentName: guide.h1 })}
                  >
                    <MessageCircle size={15} aria-hidden="true" /> WhatsApp Expert
                  </a>
                </div>
              </div>
              <div className="guide-enquiry-form-card">
                <GuideEnquiryForm
                  guideTitle={guide.h1}
                  destination={guide.destination}
                  guideSlug={guide.slug}
                />
              </div>
            </div>
          </section>
        </div>

        {/* ── DESKTOP STICKY SIDEBAR (TOC + QUICK CTA) ──────────────────── */}
        <aside className="guide-sidebar" aria-label="Guide navigation and quick enquiry">
          <div className="guide-sidebar-sticky">
            {tocItems.length > 0 ? (
              <nav className="guide-toc-card" aria-label="Table of contents">
                <h2 className="guide-toc-title">
                  <List size={15} aria-hidden="true" /> On This Page
                </h2>
                <ol className="guide-toc-list">
                  {tocItems.map((item) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`}>{item.label}</a>
                    </li>
                  ))}
                </ol>
              </nav>
            ) : null}

            <div className="guide-sidebar-cta">
              <h3>Plan This {guide.destination} Trip</h3>
              <p>Get a customised quote with handpicked stays &amp; private AC cab.</p>
              <Button
                fullWidth
                size="sm"
                onClick={() =>
                  document.getElementById("plan-this-trip")?.scrollIntoView({ behavior: "smooth" })
                }
              >
                Get Free Quote <ArrowRight size={15} aria-hidden="true" />
              </Button>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="guide-sidebar-wa"
                onClick={() => trackContact({ channel: "guide_sidebar_whatsapp", contentName: guide.h1 })}
              >
                <MessageCircle size={16} aria-hidden="true" /> Chat on WhatsApp
              </a>
            </div>
          </div>
        </aside>
      </div>
    </article>
  );
}
