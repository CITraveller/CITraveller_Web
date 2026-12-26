import { lazy, Suspense } from "react";
import { Route, Routes, Navigate, useParams } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import ProtectedAdminRoute from "../components/admin/ProtectedAdminRoute";

const GroupTours = lazy(() => import("../pages/GroupTours"));
const CorporateTravel = lazy(() => import("../pages/CorporateTravel"));
const Home = lazy(() => import("../pages/Home"));
const Tour = lazy(() => import("../features/packages/pages/TourPage"));
const DestinationDetails = lazy(() => import("../pages/destination/DestinationDetails"));
const DomesticDestinations = lazy(() => import("../pages/destination/DomesticDestinations"));
const InternationalDestinations = lazy(() => import("../pages/destination/InternationalDestinations"));
const PackageDetails = lazy(() => import("../features/packages/pages/PackageDetailsPage"));
const NotFoundPage = lazy(() => import("../pages/NotFoundPage"));
const CategoryPackages = lazy(() => import("../features/packages/pages/CategoryPackagesPage"));
const AboutUs = lazy(() => import("../pages/AboutUs"));
const ContactUs = lazy(() => import("../pages/ContactUs"));
const TermsConditions = lazy(() => import("../pages/TermsConditions"));
const PrivacyPolicy = lazy(() => import("../pages/PrivacyPolicy"));
const Blogs = lazy(() => import("../pages/Blogs"));
const BlogDetail = lazy(() => import("../pages/BlogDetail"));
const LandingPage = lazy(() => import("../pages/LandingPage"));
const ThankYouPage = lazy(() => import("../pages/ThankYouPage"));
const SeoGuidesIndexPage = lazy(() => import("../pages/seo/SeoGuidesIndexPage"));
const SeoGuidePage = lazy(() => import("../pages/seo/SeoGuidePage"));
const AdminDashboard = lazy(() => import("../pages/admin/AdminDashboard"));
const PackageManagement = lazy(() => import("../pages/admin/PackageManagement"));
const ManageCoupons = lazy(() => import("../pages/admin/ManageCoupons"));
const AddPackage = lazy(() => import("../pages/admin/AddPackage"));
const EditPackage = lazy(() => import("../pages/admin/EditPackage"));
const AddDestination = lazy(() => import("../pages/admin/AddDestination"));
const ManageDestinations = lazy(() => import("../pages/admin/ManageDestinations"));
const NewsletterSubscribers = lazy(() => import("../pages/admin/NewsletterSubscribers"));
const AdminQueries = lazy(() => import("../pages/admin/AdminQueries"));
const AdminInquiries = lazy(() => import("../pages/admin/AdminInquiries"));
const AdminLogin = lazy(() => import("../pages/admin/AdminLogin"));
const AdminCategories = lazy(() => import("../pages/admin/AdminCategories"));
const ManageBlogs = lazy(() => import("../pages/admin/ManageBlogs"));
const CreateBlog = lazy(() => import("../pages/admin/CreateBlog"));
const EditBlog = lazy(() => import("../pages/admin/EditBlog"));
const DynamicPromoPage = lazy(() => import("../pages/promos/DynamicPromoPage"));
const ManagePromos = lazy(() => import("../pages/admin/ManagePromos"));
const EditPromo      = lazy(() => import("../pages/admin/EditPromo"));
const HomeDestinationSections = lazy(() => import("../pages/admin/HomeDestinationSections"));
const ManageGuides = lazy(() => import("../pages/admin/ManageGuides"));
const GuideEditor = lazy(() => import("../pages/admin/GuideEditor"));

function RouteLoader() {
  return (
    <div style={{
      minHeight: "60vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "column",
      gap: "16px",
      color: "#888",
      fontSize: "15px",
    }}>
      <div style={{
        width: "36px",
        height: "36px",
        border: "3px solid #f0f0f0",
        borderTop: "3px solid #FFA500",
        borderRadius: "50%",
        animation: "spin 0.8s linear infinite",
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      Loading...
    </div>
  );
}

function DestinationRedirect() {
  const { slug } = useParams();
  return <Navigate to={`/destinations/${slug}`} replace />;
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoader />}>
      <Routes>
          <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="packages/:type" element={<CategoryPackages />} />
          <Route path="tours" element={<Tour />} />
          <Route path="domestic-destinations" element={<DomesticDestinations />} />
          <Route path="international-destinations" element={<InternationalDestinations />} />
          <Route path="destinations/:slug" element={<DestinationDetails />} />
          <Route path="destination/:slug" element={<DestinationRedirect />} />
          <Route path="package/:slug" element={<PackageDetails />} />
          <Route path="about" element={<AboutUs />} />
          <Route path="contact" element={<ContactUs />} />
          <Route path="promos/:slug" element={<DynamicPromoPage />} />
      <Route path="terms-and-conditions" element={<TermsConditions />} />
          <Route path="privacy-policy" element={<PrivacyPolicy />} />
          {/* Redirects for old URLs */}
          <Route path="terms" element={<Navigate to="/terms-and-conditions" replace />} />
          <Route path="privacy" element={<Navigate to="/privacy-policy" replace />} />
          <Route path="blogs" element={<Blogs />} />
          <Route path="blogs/:slug" element={<BlogDetail />} />
          <Route path="lp/:slug" element={<LandingPage />} />
          <Route path="thank-you" element={<ThankYouPage />} />
          <Route path="guides" element={<SeoGuidesIndexPage />} />
          <Route path="guides/:slug" element={<SeoGuidePage />} />
          <Route path="group-tours" element={<GroupTours />} />
          <Route path="corporate-travel" element={<CorporateTravel />} />
        </Route>

        <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route element={<ProtectedAdminRoute />}>
          <Route path="/admindashboard" element={<AdminDashboard />} />
          <Route path="/admin/packages" element={<PackageManagement />} />
          <Route path="/admin/coupons" element={<ManageCoupons />} />
          <Route path="/admin/categories" element={<AdminCategories />} />
          <Route path="/admin/add-package" element={<AddPackage />} />
          <Route path="/admin/edit-package/:id" element={<EditPackage />} />
          <Route path="/admin/add-destination" element={<AddDestination />} />
          <Route path="/admin/destinations" element={<ManageDestinations />} />
          <Route path="/admin/guides" element={<ManageGuides />} />
          <Route path="/admin/guides/create" element={<GuideEditor />} />
          <Route path="/admin/guides/edit/:id" element={<GuideEditor />} />
          <Route path="/admin/newsletter" element={<NewsletterSubscribers />} />
          <Route path="/admin/queries" element={<AdminQueries />} />
          <Route path="/admin/inquiries" element={<AdminInquiries />} />
          <Route path="/admin/blogs" element={<ManageBlogs />} />
          <Route path="/admin/blogs/create" element={<CreateBlog />} />
          <Route path="/admin/blogs/edit/:id" element={<EditBlog />} />
          <Route path="/admin/promos" element={<ManagePromos />} />
          <Route path="/admin/promos/create" element={<EditPromo />} />
          <Route path="/admin/promos/edit/:id" element={<EditPromo />} />
          <Route path="/admin/home-sections" element={<HomeDestinationSections />} />
          <Route path="/admin/destination/:id" element={<DestinationDetails />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
