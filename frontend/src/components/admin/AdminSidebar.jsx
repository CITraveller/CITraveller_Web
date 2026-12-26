import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, MapPinPlus, MapPinned, Layers, Tags,
  ShieldCheck, Mail, MessageSquare, ClipboardList,
  LogOut, BookOpen, Megaphone, Menu, X, Home, Ticket, Compass,
} from "lucide-react";
import "../../styles/admin/AdminSidebar.css";
import { authService } from "../../services/authService";

const ALL_NAV_ITEMS = [
  { name: "Dashboard",          url: "/admindashboard",        icon: <LayoutDashboard size={20} />, fullAdminOnly: true },
  { name: "Packages",           url: "/admin/packages",        icon: <Layers size={20} />,         fullAdminOnly: true },
  { name: "Coupons",            url: "/admin/coupons",         icon: <Ticket size={20} />,         fullAdminOnly: true },
  { name: "Promo Pages",        url: "/admin/promos",          icon: <Megaphone size={20} />,      fullAdminOnly: true },
  { name: "Home Sections",      url: "/admin/home-sections",   icon: <Home size={20} />,           fullAdminOnly: true },
  { name: "Tour Categories",    url: "/admin/categories",      icon: <Tags size={20} />,           fullAdminOnly: true },
  { name: "Add Destination",    url: "/admin/add-destination", icon: <MapPinPlus size={20} />,     fullAdminOnly: true },
  { name: "Edit Destinations",  url: "/admin/destinations",    icon: <MapPinned size={20} />,      fullAdminOnly: true },
  { name: "Travel Guides",      url: "/admin/guides",          icon: <Compass size={20} />,        fullAdminOnly: true },
  { name: "Inquiries / Leads",  url: "/admin/inquiries",       icon: <ClipboardList size={20} />,  fullAdminOnly: true },
  { name: "Blogs",              url: "/admin/blogs",           icon: <BookOpen size={20} />,       fullAdminOnly: true },
  { name: "Newsletter",         url: "/admin/newsletter",      icon: <Mail size={20} />,           fullAdminOnly: true },
  { name: "Queries",            url: "/admin/queries",         icon: <MessageSquare size={20} />,  fullAdminOnly: true },
];

export default function AdminSidebar() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const isQuotationOnly = authService.isQuotationAdmin();
  const isCouponManager = authService.isCouponManager();

  const navItems = isQuotationOnly
    ? []
    : isCouponManager
      ? ALL_NAV_ITEMS.filter((item) => item.url === "/admin/coupons")
      : ALL_NAV_ITEMS;

  const logout = async () => {
    await authService.logout();
    navigate("/admin/login", { replace: true });
  };

  const sidebarContent = (
    <>
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon"><ShieldCheck size={22} /></div>
          <span>
            {isQuotationOnly ? "Quotation" : isCouponManager ? "Coupons" : "Admin"}
          </span>
        </div>
        {/* Mobile close button */}
        <button className="sidebar-close-btn" onClick={() => setOpen(false)} aria-label="Close menu">
          <X size={20} />
        </button>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item, index) => (
          <NavLink
            key={index}
            to={item.url}
            className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
            onClick={() => setOpen(false)}
          >
            <span className="icon-container">{item.icon}</span>
            <span className="link-text">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="logout-btn" onClick={logout}>
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* ── Mobile hamburger button ── */}
      <button
        className="sidebar-hamburger"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
      >
        <Menu size={22} />
      </button>

      {/* ── Mobile backdrop ── */}
      {open && (
        <div
          className="sidebar-backdrop"
          onClick={() => setOpen(false)}
        />
      )}

      {/* ── Sidebar (desktop: always visible, mobile: slide-in) ── */}
      <div className={`sidebar ${open ? "sidebar--open" : ""}`}>
        {sidebarContent}
      </div>
    </>
  );
}
