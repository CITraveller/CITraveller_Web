import { useEffect, useState, useCallback, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import styled from "styled-components";
import { FaSearch, FaStar, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { destinationService } from "../../services/destinationService";
import { packageService } from "../../services/packageService";
import { uploadUrl } from "../../utils/imageUrl";
import SeoHead from "../../seo/SeoHead";
import { SITE_URL } from "../../seo/destinationClusters";
import Pagination from "../../components/ui/Pagination";
import Breadcrumbs from "../../components/seo/Breadcrumbs";
import PackageQuoteForm from "../../components/PackageQuoteForm";
import QuoteModal from "../../components/QuoteModal";
import { getPackageQuoteSummary } from "../../utils/packagePricing";
import { fallbackStaySummary, packageStaySummary } from "../../utils/staySummary";

function uniquePackageImages(pkg) {
  return [
    ...(Array.isArray(pkg?.images) ? pkg.images : []),
    ...(Array.isArray(pkg?.gallery) ? pkg.gallery : []),
    pkg?.image,
  ]
    .filter(Boolean)
    .filter((image, index, images) => images.indexOf(image) === index);
}

// ── Styled components ─────────────────────────────────────────────────────────
const Hero = styled.section`
  background: #000;
  padding: 90px 0;
  color: white;
  @media (max-width: 650px) { padding: 70px 20px; }
`;

const Container = styled.div`
  max-width: 1380px;
  margin: 0 auto;
  padding: 0 20px;
`;

const HeroContent = styled.div`
  max-width: 1150px;
  margin: 0 auto;
  text-align: left;
  h1 { font-size: 40px; font-weight: 700; margin-bottom: 12px; @media (max-width: 650px) { font-size: 30px; } }
  p { font-size: 14px; opacity: 0.9; margin-bottom: 30px; max-width: 600px; }
`;

const SearchWrapper = styled.div`
  position: relative;
  max-width: 500px;
  width: 100%;
`;

const SearchBox = styled.div`
  display: flex;
  align-items: center;
  background: white;
  border-radius: 8px;
  width: 100%;
  padding: 6px;
  position: relative;
  z-index: 12;

  > svg {
    flex: 0 0 auto;
    margin-left: 12px;
    color: #64748b;
  }

  input {
    flex: 1;
    min-width: 0;
    border: none;
    padding: 10px;
    outline: none;
    font-size: 15px;
    color: #111827;
    background: transparent;
  }

  button {
    background: linear-gradient(135deg, #FFD700, #FFA500);
    color: #000;
    border: none;
    padding: 10px 18px;
    border-radius: 999px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
  }

  button:hover {
    filter: brightness(1.03);
  }

  @media (max-width: 650px) {
    button {
      padding: 10px 14px;
    }
  }
`;

const SearchDropdown = styled.div`
  position: absolute;
  top: calc(100% + 7px);
  left: 0;
  right: 0;
  z-index: 50;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 14px 35px rgba(15, 23, 42, 0.18);
  max-height: 310px;
  overflow-y: auto;
`;

const SearchResult = styled.button`
  width: 100%;
  border: 0;
  border-bottom: 1px solid #f1f5f9;
  background: ${({ $active }) => $active ? "#fff7d6" : "#fff"};
  color: #111827;
  padding: 13px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  text-align: left;
  cursor: pointer;
  border-radius: 0 !important;

  &:last-child {
    border-bottom: 0;
  }

  &:hover {
    background: #fff7d6;
  }

  strong {
    display: block;
    font-size: 14px;
    font-weight: 700;
  }

  span {
    font-size: 12px;
    color: #64748b;
    font-weight: 500;
  }
`;

const SearchEmpty = styled.div`
  padding: 15px 16px;
  color: #64748b;
  font-size: 14px;
  background: #fff;
`;

const BreadcrumbWrapper = styled.div`
  max-width: 1150px;
  margin: 0 auto;
  padding: 14px 20px 0;
  .seo-breadcrumbs {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    font-size: 13px;
    color: #64748b;
    a { color: #f97316; text-decoration: none; &:hover { text-decoration: underline; } }
    span[aria-hidden] { color: #94a3b8; margin: 0 2px; }
    strong { color: #1e293b; font-weight: 600; }
  }
`;

const Section = styled.section`
  max-width: 1150px;
  margin: 60px auto;
  padding: 0 20px;
`;

const SectionHeading = styled.h2`
  text-align: left;
  font-size: clamp(24px, 2.6vw, 34px);
  font-weight: 700;
  color: #000;
  line-height: 1.16;
  margin: 0 0 12px;
  @media (max-width: 650px) { font-size: 24px; }
`;

const SeoCopy = styled.p`
  max-width: 980px;
  margin: 0 0 28px;
  color: var(--color-text-light, #64748b);
  font-size: 15px;
  line-height: 1.75;
`;

const DestinationCarouselWrapper = styled.div`
  position: relative;
  width: 100%;
`;

const CardGrid = styled.div`
  display: flex;
  gap: 22px;
  overflow-x: auto;
  scroll-behavior: smooth;
  scroll-snap-type: x proximity;
  scrollbar-width: none;
  padding: 2px 2px 10px;

  &::-webkit-scrollbar {
    display: none;
  }

  @media (max-width: 650px) {
    gap: 14px;
    scroll-snap-type: x mandatory;
  }
`;

const DestinationGridCard = styled(Link)`
  position: relative;
  flex: 0 0 210px;
  height: 262px;
  border-radius: 9px;
  overflow: hidden;
  display: block;
  cursor: pointer;
  text-decoration: none;
  border: 2px solid #f4cf00;
  background: #111;
  scroll-snap-align: start;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: transform 0.25s ease, box-shadow 0.25s ease;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.45s ease;
  }

  &::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(
      to top,
      rgba(0,0,0,0.90) 0%,
      rgba(0,0,0,0.62) 25%,
      rgba(0,0,0,0.15) 55%,
      transparent 74%
    );
    pointer-events: none;
  }

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.16);
  }

  &:hover img {
    transform: scale(1.055);
  }

  @media (max-width: 650px) {
    flex-basis: 185px;
    height: 235px;
  }
`;

const DestinationGridOverlay = styled.div`
  position: absolute;
  z-index: 2;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 18px 20px 20px;

  h3 {
    color: #fff;
    font-size: 20px;
    font-weight: 700;
    margin: 0 0 7px;
    line-height: 1.12;
    letter-spacing: -0.25px;
    text-shadow: 0 1px 3px rgba(0,0,0,0.4);
  }

  p {
    color: #fff;
    font-size: 14px;
    line-height: 1.25;
    font-weight: 600;
    margin: 0;
    text-shadow: 0 1px 3px rgba(0,0,0,0.45);
  }

  @media (max-width: 650px) {
    padding: 16px;

    h3 {
      font-size: 18px;
    }

    p {
      font-size: 13px;
    }
  }
`;

const DestinationScrollBtn = styled.button`
  position: absolute;
  top: 50%;
  ${({ side }) => side === "left" ? "left: -52px;" : "right: -52px;"}
  transform: translateY(-50%);
  width: 42px;
  height: 42px;
  border-radius: 50%;
  border: 1px solid #e5e7eb;
  background: #fff;
  color: #111827;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 5;
  box-shadow: 0 5px 18px rgba(0,0,0,0.13);
  font-size: 15px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-50%) scale(1.06);
    box-shadow: 0 7px 22px rgba(0,0,0,0.18);
  }

  @media (max-width: 1250px) {
    ${({ side }) => side === "left" ? "left: -14px;" : "right: -14px;"}
  }

  @media (max-width: 650px) {
    display: none;
  }
`;

const BestTimeWrapper = styled.div`
  margin: 32px 0 0;
`;

const BestTimeTitle = styled.h3`
  font-size: 20px;
  font-weight: 700;
  color: #111;
  margin: 0 0 14px;
`;

const BestTimeTable = styled.table`
  width: 100%;
  max-width: 560px;
  border-collapse: collapse;
  font-size: 14px;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 1px 8px rgba(0,0,0,0.08);
  thead tr {
    background: #1e293b;
    th {
      padding: 11px 18px;
      text-align: left;
      font-weight: 700;
      color: #fff;
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.4px;
    }
  }
  tbody tr {
    background: #fff;
    border-bottom: 1px solid #f1f5f9;
    &:last-child { border-bottom: none; }
    &:nth-child(even) { background: #f8fafc; }
    td {
      padding: 10px 18px;
      color: #334155;
      &:first-child { font-weight: 600; color: #111; }
      &:last-child { color: #334155; font-weight: 500; }
    }
  }
`;

const ScrollerSection = styled.div`
  max-width: 1150px;
  margin: 0 auto 60px;
  padding: 0 20px;
`;

const ScrollerHeading = styled.h2`
  font-size: clamp(22px, 2.4vw, 30px);
  font-weight: 700;
  color: #000;
  margin: 0 0 8px;
`;

const ScrollerSubtitle = styled.p`
  font-size: 15px;
  color: #64748b;
  line-height: 1.7;
  margin: 0 0 22px;
  max-width: 800px;
`;

const ScrollerTrackWrapper = styled.div`
  position: relative;
`;

const ScrollerTrack = styled.div`
  display: flex;
  gap: 18px;
  overflow-x: auto;
  scroll-behavior: smooth;
  padding-bottom: 6px;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
`;

const ScrollBtn = styled.button`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  ${({ side }) => side === "left" ? "left: -18px;" : "right: -18px;"}
  width: 38px; height: 38px;
  border-radius: 50%;
  border: 1px solid #e2e8f0;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0,0,0,0.12);
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  color: #334155;
  font-size: 14px;
  z-index: 2;
  transition: background 0.2s;
  &:hover { background: #fff7ed; color: #f97316; }
  @media (max-width: 650px) { display: none; }
`;

const PackageCard = styled.div`
  min-width: 240px;
  max-width: 240px;
  background: #fff;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(0,0,0,0.08);
  cursor: pointer;
  transition: transform 0.25s, box-shadow 0.25s;
  flex-shrink: 0;
  &:hover { transform: translateY(-4px); box-shadow: 0 6px 20px rgba(0,0,0,0.13); }
`;

const PackageCardImg = styled.div`
  position: relative;
  height: 150px;
  overflow: hidden;
  img {
    flex: 0 0 100%;
    width: 100%;
    height: 100%;
    object-fit: cover;
    scroll-snap-align: start;
    display: block;
  }
`;

const PackageImageTrack = styled.div`
  display: flex;
  width: 100%;
  height: 100%;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
`;

const PackageImageDots = styled.div`
  position: absolute;
  left: 50%;
  bottom: 9px;
  transform: translateX(-50%);
  display: flex;
  gap: 5px;
  padding: 4px 7px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.18);
  span {
    width: 6px;
    height: 6px;
    border-radius: 999px;
    background: rgba(255,255,255,0.9);
    box-shadow: 0 1px 3px rgba(15,23,42,0.2);
  }
  span:first-child { width: 20px; }
`;

const PackageCardBody = styled.div`
  padding: 12px 14px 14px;
`;

const PackageCardTitle = styled.h4`
  flex: 1;
  font-size: 14px;
  font-weight: 700;
  color: #111;
  margin: 0;
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const PackageCardTitleRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 0 0 8px;
`;

const PackageDurationPill = styled.span`
  flex: 0 0 auto;
  border: 1px solid #ff5a3d;
  border-radius: 6px;
  color: #111;
  font-size: 12px;
  font-weight: 800;
  line-height: 1;
  padding: 5px 6px;
  white-space: nowrap;
`;

const PackageStayStrip = styled.div`
  margin: 0 0 9px;
  padding: 8px 10px;
  border-radius: 6px;
  background: #fff3df;
  color: #3f3f46;
  font-size: 12px;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const PackageCardMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #64748b;
  margin-bottom: 8px;
  svg { color: #f97316; font-size: 11px; }
`;

const PackageCardPrice = styled.div`
  font-size: 16px;
  font-weight: 700;
  color: #111;
  span { font-size: 11px; font-weight: 400; color: #94a3b8; margin-left: 3px; }
`;

const PackageCardOldPrice = styled.span`
  display: inline;
  font-size: 12px;
  color: #94a3b8;
  text-decoration: line-through;
  margin-left: 4px;
`;

const PackagePriceRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const PackageSaveBadge = styled.span`
  flex: 0 0 auto;
  border-radius: 4px;
  background: #dcfce7;
  color: #16803c;
  font-size: 10px;
  font-weight: 800;
  line-height: 1;
  padding: 7px 8px;
  text-transform: uppercase;
  white-space: nowrap;
`;

const QuoteBtn = styled.button`
  width: 100%;
  margin-top: 10px;
  padding: 8px;
  background: linear-gradient(135deg, #FFD700, #FFA500);
  border: none;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  color: #000;
  cursor: pointer;
  transition: filter 0.2s;
  &:hover { filter: brightness(1.06); }
`;

// ── Sub-components ────────────────────────────────────────────────────────────
function DestinationTile({ destination }) {
  const startingPrice = Number(destination.starting_price);

  return (
    <DestinationGridCard to={`/destinations/${destination.slug || destination.id}`}>
      <img
        src={uploadUrl(destination.image_url)}
        alt={destination.name}
        loading="lazy"
      />

      <DestinationGridOverlay>
        <h3>{destination.name}</h3>
        <p>
          {startingPrice > 0
            ? `Starting from ₹${startingPrice.toLocaleString("en-IN")}/-`
            : `${destination.package_count || 0} tours`}
        </p>
      </DestinationGridOverlay>
    </DestinationGridCard>
  );
}

function DestinationCarousel({ destinations }) {
  const trackRef = useRef(null);

  const scroll = (direction) => {
    if (!trackRef.current) return;

    trackRef.current.scrollBy({
      left: direction * 700,
      behavior: "smooth",
    });
  };

  return (
    <DestinationCarouselWrapper>

      <DestinationScrollBtn
        type="button"
        side="left"
        onClick={() => scroll(-1)}
        aria-label="Previous destinations"
      >
        <FaChevronLeft />
      </DestinationScrollBtn>

      <CardGrid ref={trackRef}>
        {destinations.map((destination) => (
          <DestinationTile
            key={destination.id}
            destination={destination}
          />
        ))}
      </CardGrid>

      <DestinationScrollBtn
        type="button"
        side="right"
        onClick={() => scroll(1)}
        aria-label="Next destinations"
      >
        <FaChevronRight />
      </DestinationScrollBtn>

    </DestinationCarouselWrapper>
  );
}

function PkgCard({ pkg, onGetQuote }) {
  const navigate = useNavigate();
  const price = parseInt(pkg.price) || 0;
  const discounted = pkg.discount > 0 ? Math.round(price * (1 - pkg.discount / 100)) : null;
  const display = discounted ?? price;
  const savings = discounted ? price - discounted : 0;
  const images = uniquePackageImages(pkg);
  const staySummary = packageStaySummary(pkg) || fallbackStaySummary(pkg);
  const nights = Number(pkg.nights) || 0;
  const days = Number(pkg.days) || (nights ? nights + 1 : 0);
  const rating = pkg.review_count > 0
    ? parseFloat(pkg.calculated_rating).toFixed(1)
    : pkg.hotel_rating ? parseFloat(pkg.hotel_rating).toFixed(1) : null;

  return (
    <PackageCard onClick={() => navigate(`/package/${pkg.slug || pkg.id}`)}>
      <PackageCardImg>
        <PackageImageTrack>
          {images.map((image, index) => (
            <img key={`${image || "package"}-${index}`} src={uploadUrl(image)} alt={pkg.title} />
          ))}
        </PackageImageTrack>
        {images.length > 1 && (
          <PackageImageDots aria-hidden="true">
            {images.slice(0, 5).map((image, index) => <span key={`${image}-${index}`} />)}
          </PackageImageDots>
        )}
      </PackageCardImg>
      <PackageCardBody>
        <PackageCardTitleRow>
          <PackageCardTitle>{pkg.title}</PackageCardTitle>
          {(days || nights) && <PackageDurationPill>{nights}N/{days}D</PackageDurationPill>}
        </PackageCardTitleRow>
        {staySummary && (
          <PackageStayStrip>
            {staySummary}
          </PackageStayStrip>
        )}
        <PackageCardMeta>
          {rating && <><FaStar /><span>{rating}</span></>}
          <span>{days} days / {nights} nights</span>
        </PackageCardMeta>
        <PackagePriceRow>
          <PackageCardPrice>
            Rs. {display.toLocaleString("en-IN")}
            {discounted && <PackageCardOldPrice>Rs. {price.toLocaleString("en-IN")}</PackageCardOldPrice>}
            <span> / person</span>
          </PackageCardPrice>
          {savings > 0 && <PackageSaveBadge>Save Rs. {savings.toLocaleString("en-IN")}</PackageSaveBadge>}
        </PackagePriceRow>
        <QuoteBtn onClick={(e) => { e.stopPropagation(); onGetQuote(pkg); }}>
          Get Quote
        </QuoteBtn>
      </PackageCardBody>
    </PackageCard>
  );
}

function PackageScroller({ title, subtitle, packages, onGetQuote }) {
  const trackRef = useRef(null);
  const scroll = (dir) => {
    if (trackRef.current) trackRef.current.scrollBy({ left: dir * 270, behavior: "smooth" });
  };
  if (!packages.length) return null;
  return (
    <ScrollerSection>
      <ScrollerHeading>{title}</ScrollerHeading>
      <ScrollerSubtitle>{subtitle}</ScrollerSubtitle>
      <ScrollerTrackWrapper>
        <ScrollBtn side="left" onClick={() => scroll(-1)} aria-label="Scroll left"><FaChevronLeft /></ScrollBtn>
        <ScrollerTrack ref={trackRef}>
          {packages.map(pkg => (
            <PkgCard key={pkg.id} pkg={pkg} onGetQuote={onGetQuote} />
          ))}
        </ScrollerTrack>
        <ScrollBtn side="right" onClick={() => scroll(1)} aria-label="Scroll right"><FaChevronRight /></ScrollBtn>
      </ScrollerTrackWrapper>
    </ScrollerSection>
  );
}

const INTL_BEST_TIME = [
  { destination: "Bali",      time: "April – October" },
  { destination: "Thailand",  time: "November – March" },
  { destination: "Vietnam",   time: "October – April" },
  { destination: "Sri Lanka", time: "December – April" },
  { destination: "Cambodia",  time: "November – March" },
  { destination: "Laos",      time: "November – February" },
  { destination: "Maldives",  time: "November – April" },
  { destination: "Dubai",     time: "November – March" },
  { destination: "Singapore", time: "February – April" },
  { destination: "Europe",    time: "April – June & September – October" },
];

// ── Main component ────────────────────────────────────────────────────────────
function InternationalDestinations() {
    const navigate = useNavigate();
const [destinations, setDestinations] = useState([]);
  const [pagination, setPagination]     = useState(null);
  const [page, setPage]                 = useState(1);
  const [search, setSearch]             = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeSearchIndex, setActiveSearchIndex] = useState(-1);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState("");
  const [familyPackages,    setFamilyPackages]    = useState([]);
  const [honeymoonPackages, setHoneymoonPackages] = useState([]);
  const [inquiryPkg, setInquiryPkg]               = useState(null);

  const PAGE_SIZE = 24;

  useEffect(() => {
    let active = true;
    setLoading(true);
    destinationService
      .popularInternational(page, PAGE_SIZE)
      .then(({ data, pagination: pg }) => {
        if (active) { setDestinations(Array.isArray(data) ? data : []); setPagination(pg); }
      })
      .catch(() => { if (active) setError("Unable to load international destinations right now."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [page]);

  useEffect(() => {
    packageService
      .list({ destinationType: "International", category: "Family", sortBy: "created_at", order: "desc" }, 1, 10)
      .then((res) => {
        const pkgs = Array.isArray(res) ? res : (res?.data ?? []);
        setFamilyPackages(pkgs.slice(0, 10));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    packageService
      .list({ destinationType: "International", category: "Honeymoon", sortBy: "created_at", order: "desc" }, 1, 10)
      .then((res) => {
        const pkgs = Array.isArray(res) ? res : (res?.data ?? []);
        setHoneymoonPackages(pkgs.slice(0, 10));
      })
      .catch(() => {});
  }, []);
  const searchResults = search.trim()
    ? destinations
        .filter((destination) =>
          destination.name
            ?.toLowerCase()
            .includes(search.trim().toLowerCase())
        )
        .slice(0, 8)
    : [];

  const openDestination = (destination) => {
    if (!destination) return;

    setSearch(destination.name);
    setSearchOpen(false);
    setActiveSearchIndex(-1);

    navigate(`/destinations/${destination.slug || destination.id}`);
  };

  const handleSearchSubmit = () => {
    const query = search.trim();

    if (!query) {
      setSearchOpen(true);
      return;
    }

    const exactMatch = destinations.find(
      (destination) =>
        destination.name?.toLowerCase() === query.toLowerCase()
    );

    const destination = exactMatch || searchResults[0];

    if (destination) {
      openDestination(destination);
    } else {
      setSearchOpen(true);
    }
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();

      if (!searchResults.length) return;

      setSearchOpen(true);
      setActiveSearchIndex((current) =>
        current < searchResults.length - 1 ? current + 1 : 0
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      if (!searchResults.length) return;

      setSearchOpen(true);
      setActiveSearchIndex((current) =>
        current > 0 ? current - 1 : searchResults.length - 1
      );
    }

    if (event.key === "Enter") {
      event.preventDefault();

      const destination =
        activeSearchIndex >= 0
          ? searchResults[activeSearchIndex]
          : searchResults[0];

      if (destination) {
        openDestination(destination);
      }
    }

    if (event.key === "Escape") {
      setSearchOpen(false);
      setActiveSearchIndex(-1);
    }
  };


  const filtered = destinations.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase())
  );

  const handlePage = useCallback((n) => {
    setPage(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <>
      <SeoHead
        title="International Tour Packages"
        description="Explore handpicked international tour packages to Bali, Maldives, Thailand, Europe, Dubai & more. Customized family, honeymoon & group holidays with visa support."
        path="/international-destinations"
        image={`${SITE_URL}/og-hero.jpg`}
      />
      <Hero>
        <Container>
          <HeroContent>
            <h1>International Tour Packages</h1>
            <p>Discover the world with our expertly planned international travel experiences.</p>
            <SearchWrapper>
                <SearchBox>
                  <FaSearch />

                  <input
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setSearchOpen(true);
                      setActiveSearchIndex(-1);
                    }}
                    onFocus={() => setSearchOpen(true)}
                    onKeyDown={handleSearchKeyDown}
                    placeholder="Search international destinations..."
                    autoComplete="off"
                    aria-label="Search destinations"
                    aria-expanded={searchOpen}
                  />

                  <button
                    type="button"
                    onClick={handleSearchSubmit}
                  >
                    Search
                  </button>
                </SearchBox>

                {searchOpen && search.trim() && (
                  <SearchDropdown>
                    {searchResults.length > 0 ? (
                      searchResults.map((destination, index) => (
                        <SearchResult
                          key={destination.id}
                          type="button"
                          $active={index === activeSearchIndex}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => openDestination(destination)}
                        >
                          <strong>{destination.name}</strong>
                          <span>View destination →</span>
                        </SearchResult>
                      ))
                    ) : (
                      <SearchEmpty>
                        No destinations found for "{search}"
                      </SearchEmpty>
                    )}
                  </SearchDropdown>
                )}
              </SearchWrapper>
          </HeroContent>
        </Container>
      </Hero>

      <BreadcrumbWrapper>
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: "International Tour Packages" },
          ]}
        />
      </BreadcrumbWrapper>

      {loading && <Section><SectionHeading>Loading destinations...</SectionHeading></Section>}
      {error   && <Section><SectionHeading>{error}</SectionHeading></Section>}

      {!loading && !error && (
        <Section>
          <SectionHeading>International Tour Packages</SectionHeading>
          <SeoCopy>
            Discover the world with our international tour packages designed for seamless and memorable travel experiences. Explore trending destinations like Bali, Dubai, Thailand, Maldives, and Europe with expertly planned itineraries, guided tours, and hassle-free bookings. Whether you're looking for luxury escapes, adventure trips, or romantic holidays, our global travel packages offer the perfect balance of comfort, value, and unforgettable experiences.
          </SeoCopy>

          <BestTimeWrapper>
            <BestTimeTitle>Best Time To Visit</BestTimeTitle>
            <BestTimeTable>
              <thead>
                <tr>
                  <th>Destination</th>
                  <th>Best Time to Visit</th>
                </tr>
              </thead>
              <tbody>
                {INTL_BEST_TIME.map(({ destination, time }) => (
                  <tr key={destination}>
                    <td>{destination}</td>
                    <td>{time}</td>
                  </tr>
                ))}
              </tbody>
            </BestTimeTable>
          </BestTimeWrapper>

          <div style={{ marginTop: 40 }}>
            {filtered.length > 0 ? (
              <DestinationCarousel destinations={filtered} />
            ) : (
              <p style={{ color: "#64748b", fontSize: "16px" }}>No international destinations found.</p>
            )}
            {!loading && !error && !search && pagination && (
              <Pagination page={pagination.page} totalPages={pagination.totalPages} onPage={handlePage} />
            )}
          </div>
        </Section>
      )}

      <PackageScroller
        title="Trending International Family Tour Packages"
        subtitle="Explore the latest international family tour packages carefully curated for unforgettable vacations across the world's most loved destinations. Discover newly added family-friendly holidays with comfortable stays, sightseeing experiences, guided tours, and memorable travel moments."
        packages={familyPackages}
        onGetQuote={setInquiryPkg}
      />

      <PackageScroller
        title="Trending International Honeymoon Tour Packages"
        subtitle="Discover trending international honeymoon packages designed for romantic escapes, luxury stays, and unforgettable couple experiences. Explore newly added honeymoon holidays across beautiful destinations like Bali, Maldives, Thailand, Europe, and Dubai for the perfect romantic getaway."
        packages={honeymoonPackages}
        onGetQuote={setInquiryPkg}
      />

      <QuoteModal
        open={Boolean(inquiryPkg)}
        packageSummary={getPackageQuoteSummary(inquiryPkg)}
        onClose={() => setInquiryPkg(null)}
      >
        {inquiryPkg && (
          <PackageQuoteForm
            packageName={inquiryPkg.title}
            packageId={inquiryPkg.id}
            destination={inquiryPkg.destination}
            onClose={() => setInquiryPkg(null)}
          />
        )}
      </QuoteModal>
    </>
  );
}

export default InternationalDestinations;
