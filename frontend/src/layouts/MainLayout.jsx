import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import WhatsAppButton from "../components/WhatsAppButton";
import CookieConsentBanner from "../components/CookieConsentBanner";
import { captureAttribution } from "../utils/utm";
import { trackPageView } from "../utils/tracking";

function MainLayout() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    captureAttribution(search, window.location.href);
    trackPageView();
  }, [pathname, search]);

  const isHomePage  = pathname === "/";
  const isPromoPage = pathname.startsWith("/promos/");
  const isLandingPage = pathname.startsWith("/lp/");
  // Broad match — used only for the WhatsApp button mobile-hide rule.
  // Covers /destination/:slug, /destinations/:slug, /domestic-destinations,
  // /international-destinations — i.e. any "Destinations" page.
  const isDestinationPage = /destinations?(\/|$)/i.test(pathname);
  const isPackagePage = pathname.startsWith("/package/");
  // Narrow match — only the individual destination detail page (which has
  // its own full-bleed "bali-hero" section, same as promo pages).
  const isDestinationDetailPage = /^\/destinations?\/[^/]+$/i.test(pathname);
  const isAdmin     = pathname.startsWith("/admin");

  // Promo pages (like Bali) and destination detail pages get the same
  // hero-overlay shell as the homepage: transparent navbar, no top padding
  // on app-main, so the hero image runs edge-to-edge behind the navbar.
  const isHeroShell = isHomePage || isPromoPage || isDestinationDetailPage;

  return (
    <div className={isHeroShell ? "app-shell app-shell-home" : "app-shell"}>
      <Navbar />
      <main className="app-main">
        <Outlet />
      </main>
      <Footer />
      {/* Desktop: floating WhatsApp shows on every non-admin, non-LP page (LP has its own sticky bar).
          Mobile: also hidden on /package/:slug since PDP has its own sticky bottom bar with WhatsApp. */}
      {!isAdmin && !isLandingPage && <WhatsAppButton hideOnMobile={isDestinationPage || isPackagePage} />}
      {!isAdmin && <CookieConsentBanner />}
    </div>
  );
}

export default MainLayout;
