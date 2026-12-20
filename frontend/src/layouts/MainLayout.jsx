import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import WhatsAppButton from "../components/WhatsAppButton";

function MainLayout() {
  const { pathname } = useLocation();

  const isHomePage  = pathname === "/";
  const isPromoPage = pathname.startsWith("/promos/");
  // Broad match — used only for the WhatsApp button mobile-hide rule.
  // Covers /destination/:slug, /destinations/:slug, /domestic-destinations,
  // /international-destinations — i.e. any "Destinations" page.
  const isDestinationPage = /destinations?(\/|$)/i.test(pathname);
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
      {/* Desktop: floating WhatsApp shows on every non-admin page.
          Mobile: hidden only on Destinations pages. */}
      {!isAdmin && <WhatsAppButton hideOnMobile={isDestinationPage} />}
    </div>
  );
}

export default MainLayout;
