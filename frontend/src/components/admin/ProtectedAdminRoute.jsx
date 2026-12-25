import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { authService } from "../../services/authService";

export default function ProtectedAdminRoute() {
  const location = useLocation();
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let active = true;
    authService
      .me()
      .then(() => {
        if (active) setStatus("ok");
      })
      .catch(() => {
        authService.clear();
        if (active) setStatus("denied");
      });
    return () => {
      active = false;
    };
  }, [location.pathname]);

  if (status === "checking") {
    return (
      <div
        style={{
          minHeight: "60vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#64748b",
          fontSize: "15px",
        }}
        aria-busy="true"
      >
        Verifying admin session...
      </div>
    );
  }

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
