import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { authService } from "../../services/authService";

export default function ProtectedAdminRoute() {
  const location = useLocation();
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      setStatus("denied");
      return;
    }
    authService
      .me()
      .then(() => setStatus("ok"))
      .catch(() => {
        authService.clear();
        setStatus("denied");
      });
  }, [location.pathname]);

  if (status === "checking") return null;

  if (status === "denied") {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  if (authService.isQuotationAdmin()) {
    authService.clear();
    return <Navigate to="/admin/login" replace />;
  }

  // Coupon managers can access ONLY the coupon-management page.
  if (authService.isCouponManager() && location.pathname !== "/admin/coupons") {
    return <Navigate to="/admin/coupons" replace />;
  }

  return <Outlet />;
}
