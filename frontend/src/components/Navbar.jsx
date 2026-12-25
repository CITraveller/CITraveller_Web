import { Link, useLocation } from "react-router-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { Menu, X, Phone, ChevronDown, MapPin, ArrowRight } from "lucide-react";
import PlanTripForm from "./PlanTripForm";
import QuoteModal from "./QuoteModal";
import Button from "./ui/Button";
import MegaMenu from "./MegaMenu";
import { useDomesticDestinations } from "../hooks/useDomesticDestinations";
import { useInternationalDestinations } from "../hooks/useInternationalDestinations";
import logoDark from "../assets/cit-logo-dark.png";
import logoLight from "../assets/cit-logo-light.png";
import planTripHero from "../assets/plan-trip-hero.webp";

const Nav = styled.header`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  background: ${p => p.$overlay ? "transparent" : "rgba(255,255,255,0.95)"};
  backdrop-filter: ${p => p.$overlay ? "none" : "blur(12px) saturate(180%)"};
  border-bottom: 1px solid ${p => p.$overlay ? "transparent" : "rgba(0,0,0,0.08)"};
  box-shadow: ${p => p.$overlay ? "none" : "0 2px 20px rgba(0,0,0,0.06)"};
  transition: background 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease, backdrop-filter 0.22s ease;
`;

const NavContainer = styled.div`
  max-width: 1220px;
  margin: 0 auto;
  padding: 0 24px;
  height: 82px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  @media (max-width: 480px) {
    padding: 0 12px;
    gap: 8px;
  }
`;

const Brand = styled(Link)`
  text-decoration: none;
  display: flex;
  align-items: center;
  flex-shrink: 0;
 padding-top: 20px;
 padding-bottom:10px;

  img {
    display: block;
    width: 190px;
    height: auto;
    max-height: 90px;
    object-fit: contain;
  }

  @media (max-width: 480px) {
    img {
      width: 142px;
      max-height:90;
    }
  }
`;

const NavLinks = styled.nav`
  display: flex;
  align-items: center;
  gap: 30px;
  @media (max-width: 1024px) { display: none; }
`;

const NavItemWrap = styled.div`
  position: relative;
  height: 100%;
  display: flex;
  align-items: center;
`;

const NavLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  font-weight: 600;
  color: ${p => p.$overlay ? "#ffffff" : (p.$active ? "#000000" : "#1A1A1A")};
  text-decoration: none;
  transition: color 0.2s;
  border-bottom: 2px solid ${p => p.$active && !p.$overlay ? "#000000" : "transparent"};
  padding-bottom: 2px;
  white-space: nowrap;
  &:hover { color: ${p => p.$overlay ? "#FFD700" : "#000000"}; }
`;

const Caret = styled(ChevronDown)`
  transition: transform 0.2s ease;
  transform: rotate(${p => p.$open ? "180deg" : "0deg"});
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;

  @media (max-width: 480px) {
    gap: 6px;
  }

  @media (max-width: 1024px) {
    .nav-header-quote {
      display: none !important;
    }
  }
`;

const PhoneLink = styled.a`
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 14px;
  font-weight: 700;
  color: ${p => p.$overlay ? "#ffffff" : "#475569"};
  text-decoration: none;
  padding: 7px 14px;
  border-radius: 10px;
  border: 1px solid ${p => p.$overlay ? "rgba(255, 255, 255, 0.48)" : "#e2e8f0"};
  transition: all 0.2s;
  white-space: nowrap;
  &:hover {
    border-color: ${p => p.$overlay ? "#ffffff" : "#000000"};
    color: ${p => p.$overlay ? "#ffffff" : "#000000"};
    background: ${p => p.$overlay ? "rgba(255, 255, 255, 0.12)" : "transparent"};
  }
  @media (max-width: 600px) { display: none; }
`;

const HamBtn = styled.button`
  display: none;
  background: transparent;
  border: none;
  color: ${p => p.$overlay ? "#ffffff" : "#475569"};
  cursor: pointer;
  padding: 8px;
  border-radius: 10px;
  align-items: center;
  justify-content: center;
  min-width: 40px;
  min-height: 40px;
  &:hover {
    background: ${p => p.$overlay ? "rgba(255, 255, 255, 0.12)" : "#f1f5f9"};
    color: ${p => p.$overlay ? "#ffffff" : "#000000"};
  }
  @media (max-width: 1024px) { display: flex; }
`;

const MobileMenu = styled.div`
  display: none;
  @media (max-width: 1024px) {
    display: ${p => p.$open ? "flex" : "none"};
    flex-direction: column;
    background: #fff;
    border-top: 1px solid #e2e8f0;
    padding: 12px 20px 20px;
    gap: 4px;
    box-shadow: 0 8px 20px rgba(0,0,0,0.08);
    position: absolute;
    top: 82px;
    left: 0;
    right: 0;
    z-index: 999;
    max-height: calc(100svh - 82px);
    overflow-y: auto;
    overscroll-behavior: contain;
  }
`;

const MobileRow = styled.div`
  display: flex;
  align-items: stretch;
`;

const MobileLink = styled(Link)`
  flex: 1;
  font-size: 16px;
  font-weight: 600;
  color: ${p => p.$active ? "#000000" : "#1A1A1A"};
  text-decoration: none;
  padding: 12px 16px;
  border-radius: 12px;
  background: ${p => p.$active ? "#fff7df" : "transparent"};
  border: 1px solid ${p => p.$active ? "rgba(255, 165, 0, 0.28)" : "transparent"};
  min-height: 44px;
  display: flex;
  align-items: center;
  &:hover {
    background: #fffaf0;
    border-color: rgba(255, 165, 0, 0.22);
    color: #000000;
  }
`;

const MobileExpandBtn = styled.button`
  background: transparent;
  border: none;
  padding: 0 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1A1A1A;
  cursor: pointer;
`;

const MobileSubList = styled.div`
  display: ${p => p.$open ? "grid" : "none"};
  grid-template-columns: repeat(2, 1fr);
  gap: 2px 12px;
  padding: 6px 16px 14px 24px;
`;

const MobileSubLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  font-size: 14px;
  font-weight: 500;
  color: #475569;
  text-decoration: none;
  padding: 8px 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  &:hover { color: #f97316; }
`;

function Navbar() {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showQuote, setShowQuote] = useState(false);
  const [megaOpen, setMegaOpen] = useState(null); // 'domestic' | 'international' | null
  const [mobileExpanded, setMobileExpanded] = useState({});
  const closeTimer = useRef(null);

  const { data: domesticData, loading: domesticLoading } = useDomesticDestinations();
  const { data: intlData, loading: intlLoading } = useInternationalDestinations();
  const domesticDestinations = domesticData?.data || [];
  const internationalDestinations = intlData?.data || [];

  useEffect(() => { const h = () => setShowQuote(true); window.addEventListener("openQuoteModal", h); return () => window.removeEventListener("openQuoteModal", h); }, []);
  const [isScrolled, setIsScrolled] = useState(false);
  const closeQuote = useCallback(() => setShowQuote(false), []);
  const isHome = pathname === "/";
  const isPromo = pathname.startsWith("/promos/");
  const isDestinationDetail = /^\/destinations?\/[^/]+$/i.test(pathname);
  const isHeroOverlay = (isHome || isPromo || isDestinationDetail) && !isScrolled;

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 24);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, [pathname]);

  useEffect(() => {
    setMegaOpen(null);
    setMobileOpen(false);
    setMobileExpanded({});
  }, [pathname]);

  const openMega = (key) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMegaOpen(key);
  };
  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMegaOpen(null), 150);
  };

  const megaData = {
    domestic: { destinations: domesticDestinations, loading: domesticLoading },
    international: { destinations: internationalDestinations, loading: intlLoading },
  };

  const navItems = [
    { to: "/domestic-destinations", label: "Domestic Tours", mega: "domestic" },
    { to: "/international-destinations", label: "International Tours", mega: "international" },
    { to: "/corporate-travel", label: "Corporate Travel" },
    { to: "/group-tours", label: "Group Tours" },
  ];
  const closeMobileMenu = () => setMobileOpen(false);
  const toggleMobileExpand = (key) => setMobileExpanded(prev => ({ ...prev, [key]: !prev[key] }));

  return (
    <Nav $overlay={isHeroOverlay}>
      <NavContainer>
        <Brand to="/" $overlay={isHeroOverlay} aria-label="CITraveller home">
          <img
            src={isHeroOverlay ? logoLight : logoDark}
            alt="Celebrate India Traveller"
            width="190"
            height="54"
            loading="eager"
            decoding="sync"
            fetchpriority="high"
          />
        </Brand>

        <NavLinks>
          {navItems.map(item => (
            item.mega ? (
              <NavItemWrap
                key={item.to}
                onMouseEnter={() => openMega(item.mega)}
                onMouseLeave={scheduleClose}
              >
                <NavLink
                  to={item.to}
                  $active={pathname.startsWith(item.to)}
                  $overlay={isHeroOverlay}
                >
                  {item.label}
                  <Caret size={15} $open={megaOpen === item.mega} />
                </NavLink>
                <MegaMenu
                  open={megaOpen === item.mega}
                  loading={megaData[item.mega].loading}
                  destinations={megaData[item.mega].destinations}
                  kind={item.mega}
                  onMouseEnter={() => openMega(item.mega)}
                  onMouseLeave={scheduleClose}
                  onItemClick={() => setMegaOpen(null)}
                />
              </NavItemWrap>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                $active={item.to === "/" ? pathname === "/" : pathname.startsWith(item.to)}
                $overlay={isHeroOverlay}
              >
                {item.label}
              </NavLink>
            )
          ))}
        </NavLinks>

        <Actions>
          <PhoneLink href="tel:+917030306620" $overlay={isHeroOverlay}><Phone size={15} /> +917030306620</PhoneLink>
          <Button
            size="sm"
            variant="primary"
            className="nav-header-quote"
            onClick={() => setShowQuote(true)}
          >
            Plan My Trip <ArrowRight size={15} aria-hidden="true" />
          </Button>
          <HamBtn type="button" onClick={() => setMobileOpen(o => !o)} aria-label="Toggle menu" $overlay={isHeroOverlay}>
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </HamBtn>
        </Actions>
      </NavContainer>

      <MobileMenu $open={mobileOpen}>
        {navItems.map(item => (
          item.mega ? (
            <div key={item.to}>
              <MobileRow>
                <MobileLink
                  to={item.to}
                  $active={pathname.startsWith(item.to)}
                  onClick={closeMobileMenu}
                >
                  {item.label}
                </MobileLink>
                <MobileExpandBtn
                  type="button"
                  aria-label={`Toggle ${item.label} destinations`}
                  onClick={() => toggleMobileExpand(item.mega)}
                >
                  <Caret size={18} $open={!!mobileExpanded[item.mega]} />
                </MobileExpandBtn>
              </MobileRow>
              <MobileSubList $open={!!mobileExpanded[item.mega]}>
                {megaData[item.mega].loading && <span>Loading…</span>}
                {!megaData[item.mega].loading &&
                  megaData[item.mega].destinations.map(dest => (
                    <MobileSubLink
                      key={dest.id || dest.slug}
                      to={`/destinations/${dest.slug || dest.id}`}
                      onClick={closeMobileMenu}
                    >
                      <MapPin size={13} style={{ marginRight: 6, flexShrink: 0 }} />
                      {dest.name}
                    </MobileSubLink>
                  ))}
              </MobileSubList>
            </div>
          ) : (
            <MobileLink
              key={item.to}
              to={item.to}
              $active={item.to === "/" ? pathname === "/" : pathname.startsWith(item.to)}
              onClick={closeMobileMenu}
            >
              {item.label}
            </MobileLink>
          )
        ))}
      </MobileMenu>

      <QuoteModal
        open={showQuote}
        title="Plan Your Dream Trip"
        subtitle="Tell us where you are planning to travel. We'll help you within 2 hours!"
        sideImage={planTripHero}
        onClose={closeQuote}
      >
        <PlanTripForm
          onClose={closeQuote}
          defaultDestination={(() => {
            const m = pathname.match(/^\/destinations?\/([^/]+)/i);
            if (!m) return "";
            return decodeURIComponent(m[1]).replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
          })()}
        />
      </QuoteModal>
    </Nav>
  );
}

export default Navbar;
