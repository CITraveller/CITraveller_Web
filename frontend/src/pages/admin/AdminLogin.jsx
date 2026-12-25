import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Lock, LogIn } from "lucide-react";
import { authService } from "../../services/authService";
import "../../styles/admin/AdminLogin.css";

export default function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    authService
      .me()
      .then((admin) => {
        if (!active || !admin) return;
        if (admin.role === "coupon_manager") {
          navigate("/admin/coupons", { replace: true });
        } else if (admin.role === "admin") {
          const next = location.state?.from?.pathname || "/admindashboard";
          navigate(next, { replace: true });
        }
      })
      .catch(() => {
        // Not logged in — stay on login page
      });
    return () => {
      active = false;
    };
  }, [navigate, location.state]);

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.username.trim() || !form.password) {
      setError("Enter your admin username and password.");
      return;
    }

    try {
      setLoading(true);
      const data = await authService.login(form);

      if (data.admin?.role === "coupon_manager") {
        navigate("/admin/coupons", { replace: true });
        return;
      }

      const next = location.state?.from?.pathname || "/admindashboard";
      navigate(next, { replace: true });
    } catch (err) {
      setError(err.message || "Login failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-login-page">
      <form className="admin-login-card" onSubmit={submit}>
        <div className="admin-login-icon"><Lock size={26} /></div>
        <h1>Admin Login</h1>
        <p>Sign in to manage packages, leads, destinations, and subscribers.</p>

        {error && <div className="admin-login-error">{error}</div>}

        <label>
          Username
          <input
            autoComplete="username"
            value={form.username}
            onChange={(event) => setForm((current) => ({ ...current, username: event.target.value }))}
          />
        </label>

        <label>
          Password
          <input
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
          />
        </label>

        <button type="submit" disabled={loading}>
          <LogIn size={18} />
          {loading ? "Signing in..." : "Login"}
        </button>
      </form>
    </main>
  );
}
