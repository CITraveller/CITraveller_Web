import { useCallback, useEffect, useState } from "react";
import { Edit, Trash2, Plus, Loader2, X, Users } from "lucide-react";
import AdminSidebar from "../../components/admin/AdminSidebar";
import PackageMultiSelect from "../../components/admin/PackageMultiSelect";
import { couponService } from "../../services/couponService";
import { packageService } from "../../services/packageService";

const thStyle = {
  padding: "16px 24px",
  color: "#475569",
  fontWeight: 600,
  fontSize: 13,
  textTransform: "uppercase",
  letterSpacing: "0.05em",
};
const tdStyle = { padding: "16px 24px" };

const emptyForm = {
  id: null,
  code: "",
  discount_type: "percent",
  discount_value: "",
  package_ids: [],
  active: true,
  expires_at: "",
  usage_limit: "",
};

function iconBtn(bg, color) {
  return {
    background: bg,
    color,
    width: 36,
    height: 36,
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  };
}

export default function ManageCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [usersCoupon, setUsersCoupon] = useState(null);
  const [redemptions, setRedemptions] = useState([]);
  const [redemptionsLoading, setRedemptionsLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [couponRows, packageRes] = await Promise.all([
        couponService.list(),
        packageService.list({}, 1, 100),
      ]);
      setCoupons(Array.isArray(couponRows) ? couponRows : []);
      const packageRows = Array.isArray(packageRes) ? packageRes : packageRes?.data || [];
      setPackages(packageRows.map((p) => ({ id: p.id, title: p.title })));
    } catch {
      setCoupons([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const packageTitle = (id) => packages.find((p) => String(p.id) === String(id))?.title || `#${id}`;

  const openCreate = () => {
    setForm(emptyForm);
    setError("");
    setFormOpen(true);
  };

  const openEdit = (coupon) => {
    setForm({
      id: coupon.id,
      code: coupon.code,
      discount_type: coupon.discount_type,
      discount_value: coupon.discount_value,
      package_ids: coupon.package_ids || [],
      active: coupon.active,
      expires_at: coupon.expires_at ? coupon.expires_at.slice(0, 10) : "",
      usage_limit: coupon.usage_limit ?? "",
    });
    setError("");
    setFormOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        code: form.code,
        discount_type: form.discount_type,
        discount_value: Number(form.discount_value),
        package_ids: form.package_ids,
        active: form.active,
        expires_at: form.expires_at || null,
        usage_limit: form.usage_limit ? Number(form.usage_limit) : null,
      };
      if (form.id) {
        await couponService.update(form.id, payload);
      } else {
        await couponService.create(payload);
      }
      setFormOpen(false);
      load();
    } catch (err) {
      setError(err?.response?.data?.error || "Could not save coupon.");
    } finally {
      setSaving(false);
    }
  };

  const openUsers = async (coupon) => {
    setUsersCoupon(coupon);
    setRedemptions([]);
    setRedemptionsLoading(true);
    try {
      const rows = await couponService.getRedemptions(coupon.id);
      setRedemptions(Array.isArray(rows) ? rows : []);
    } catch {
      setRedemptions([]);
    } finally {
      setRedemptionsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this coupon? This cannot be undone.")) return;
    try {
      await couponService.remove(id);
      load();
    } catch {
      alert("Could not delete coupon.");
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc" }}>
      <AdminSidebar />
      <div style={{ flex: 1, padding: "30px 40px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: "#1e293b" }}>Coupon Codes</h1>
            <p style={{ color: "#64748b", marginTop: 6 }}>
              Create discount codes and choose which packages they apply to.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            style={{
              background: "#2563eb",
              color: "#fff",
              padding: "12px 24px",
              border: "none",
              borderRadius: 10,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontWeight: 600,
            }}
          >
            <Plus size={20} /> New Coupon
          </button>
        </div>

        <div style={{ background: "#fff", borderRadius: 16, overflow: "hidden", boxShadow: "0 4px 12px rgb(0 0 0 / 8%)" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f1f5f9", borderBottom: "1px solid #e2e8f0" }}>
                <th style={thStyle}>Code</th>
                <th style={thStyle}>Discount</th>
                <th style={thStyle}>Applies To</th>
                <th style={thStyle}>Usage</th>
                <th style={thStyle}>Status</th>
                <th style={{ ...thStyle, textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ padding: 40, textAlign: "center", color: "#64748b" }}>
                    <Loader2 size={18} style={{ animation: "spin 1s linear infinite", verticalAlign: "middle" }} /> Loading…
                  </td>
                </tr>
              ) : coupons.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: 40, textAlign: "center", color: "#64748b" }}>
                    No coupons yet — create one to get started.
                  </td>
                </tr>
              ) : (
                coupons.map((c) => {
                  const expired = c.expires_at && new Date(c.expires_at) < new Date();
                  const exhausted = c.usage_limit != null && c.used_count >= c.usage_limit;
                  const isLive = c.active && !expired && !exhausted;
                  return (
                    <tr key={c.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={tdStyle}>
                        <strong style={{ letterSpacing: "0.03em" }}>{c.code}</strong>
                        <div style={{ fontSize: 12, color: "#94a3b8" }}>#{c.id}</div>
                      </td>
                      <td style={tdStyle}>
                        {c.discount_type === "flat"
                          ? `₹${Number(c.discount_value).toLocaleString("en-IN")} off`
                          : `${c.discount_value}% off`}
                      </td>
                      <td style={tdStyle}>
                        {(c.package_ids || []).length === 0 ? (
                          <span style={{ color: "#94a3b8" }}>No packages</span>
                        ) : (
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, maxWidth: 260 }}>
                            {c.package_ids.map((pid) => (
                              <span
                                key={pid}
                                style={{
                                  background: "#f1f5f9",
                                  color: "#334155",
                                  fontSize: 12,
                                  padding: "3px 8px",
                                  borderRadius: 999,
                                }}
                              >
                                {packageTitle(pid)}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td style={tdStyle}>
                        {c.used_count}{c.usage_limit != null ? ` / ${c.usage_limit}` : ""}
                        {c.expires_at && (
                          <div style={{ fontSize: 12, color: "#94a3b8" }}>
                            Expires {new Date(c.expires_at).toLocaleDateString("en-IN")}
                          </div>
                        )}
                      </td>
                      <td style={tdStyle}>
                        <span
                          style={{
                            padding: "4px 10px",
                            borderRadius: 20,
                            fontSize: 12,
                            fontWeight: 600,
                            background: isLive ? "#dcfce7" : "#fee2e2",
                            color: isLive ? "#166534" : "#991b1b",
                          }}
                        >
                          {isLive ? "Active" : expired ? "Expired" : exhausted ? "Limit reached" : "Inactive"}
                        </span>
                      </td>
                      <td style={{ ...tdStyle, textAlign: "right" }}>
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                          <button
                            type="button"
                            title="View users who used this coupon"
                            onClick={() => openUsers(c)}
                            style={iconBtn(c.used_count > 0 ? "#dbeafe" : "#f1f5f9", c.used_count > 0 ? "#1d4ed8" : "#94a3b8")}
                          >
                            <Users size={18} />
                          </button>
                          <button type="button" title="Edit" onClick={() => openEdit(c)} style={iconBtn("#f1f5f9", "#2563eb")}>
                            <Edit size={18} />
                          </button>
                          <button type="button" title="Delete" onClick={() => handleDelete(c.id)} style={iconBtn("#fee2e2", "#ef4444")}>
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {formOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 100,
          }}
          onClick={() => setFormOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSave}
            style={{
              background: "#fff",
              borderRadius: 16,
              padding: 28,
              width: "min(520px, 92vw)",
              maxHeight: "88vh",
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ margin: 0, fontSize: 20 }}>{form.id ? "Edit Coupon" : "New Coupon"}</h2>
              <button type="button" onClick={() => setFormOpen(false)} style={iconBtn("#f1f5f9", "#64748b")}>
                <X size={18} />
              </button>
            </div>

            {error && (
              <div style={{ background: "#fee2e2", color: "#991b1b", padding: "10px 14px", borderRadius: 8, fontSize: 14 }}>
                {error}
              </div>
            )}

            <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 14, fontWeight: 600, color: "#334155" }}>
              Coupon Code
              <input
                value={form.code}
                onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
                placeholder="e.g. SUMMER25"
                required
                style={{ padding: "10px 14px", borderRadius: 10, border: "1px solid #e2e8f0", fontWeight: 400 }}
              />
            </label>

            <div style={{ display: "flex", gap: 12 }}>
              <label style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6, fontSize: 14, fontWeight: 600, color: "#334155" }}>
                Discount Type
                <select
                  value={form.discount_type}
                  onChange={(e) => setForm((f) => ({ ...f, discount_type: e.target.value }))}
                  style={{ padding: "10px 14px", borderRadius: 10, border: "1px solid #e2e8f0", fontWeight: 400 }}
                >
                  <option value="percent">Percentage (%)</option>
                  <option value="flat">Flat Amount (₹)</option>
                </select>
              </label>
              <label style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6, fontSize: 14, fontWeight: 600, color: "#334155" }}>
                Discount Value
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  value={form.discount_value}
                  onChange={(e) => setForm((f) => ({ ...f, discount_value: e.target.value }))}
                  required
                  style={{ padding: "10px 14px", borderRadius: 10, border: "1px solid #e2e8f0", fontWeight: 400 }}
                />
              </label>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 14, fontWeight: 600, color: "#334155" }}>
              Applicable Packages
              <PackageMultiSelect
                packages={packages}
                selectedIds={form.package_ids}
                onChange={(ids) => setForm((f) => ({ ...f, package_ids: ids }))}
              />
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              <label style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6, fontSize: 14, fontWeight: 600, color: "#334155" }}>
                Expiry Date <small style={{ fontWeight: 400, color: "#94a3b8" }}>(optional)</small>
                <input
                  type="date"
                  value={form.expires_at}
                  onChange={(e) => setForm((f) => ({ ...f, expires_at: e.target.value }))}
                  style={{ padding: "10px 14px", borderRadius: 10, border: "1px solid #e2e8f0", fontWeight: 400 }}
                />
              </label>
              <label style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6, fontSize: 14, fontWeight: 600, color: "#334155" }}>
                Usage Limit <small style={{ fontWeight: 400, color: "#94a3b8" }}>(optional)</small>
                <input
                  type="number"
                  min="1"
                  value={form.usage_limit}
                  onChange={(e) => setForm((f) => ({ ...f, usage_limit: e.target.value }))}
                  placeholder="Unlimited"
                  style={{ padding: "10px 14px", borderRadius: 10, border: "1px solid #e2e8f0", fontWeight: 400 }}
                />
              </label>
            </div>

            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 600, color: "#334155" }}>
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
              />
              Active
            </label>

            <button
              type="submit"
              disabled={saving}
              style={{
                background: "#2563eb",
                color: "#fff",
                padding: "12px 24px",
                border: "none",
                borderRadius: 10,
                cursor: saving ? "not-allowed" : "pointer",
                fontWeight: 600,
                opacity: saving ? 0.7 : 1,
              }}
            >
              {saving ? "Saving…" : form.id ? "Save Changes" : "Create Coupon"}
            </button>
          </form>
        </div>
      )}
      {usersCoupon && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 100,
          }}
          onClick={() => setUsersCoupon(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              borderRadius: 16,
              padding: 28,
              width: "min(640px, 92vw)",
              maxHeight: "88vh",
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 20 }}>Users who applied "{usersCoupon.code}"</h2>
                <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: 13 }}>
                  Recorded when someone submits a "Get Quote" request with this coupon applied.
                </p>
              </div>
              <button type="button" onClick={() => setUsersCoupon(null)} style={iconBtn("#f1f5f9", "#64748b")}>
                <X size={18} />
              </button>
            </div>

            {redemptionsLoading ? (
              <div style={{ padding: 30, textAlign: "center", color: "#64748b" }}>
                <Loader2 size={18} style={{ animation: "spin 1s linear infinite", verticalAlign: "middle" }} /> Loading…
              </div>
            ) : redemptions.length === 0 ? (
              <div style={{ padding: 30, textAlign: "center", color: "#64748b" }}>
                No one has used this coupon yet.
              </div>
            ) : (
              <div style={{ border: "1px solid #e2e8f0", borderRadius: 12, overflow: "hidden" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "#f1f5f9" }}>
                      <th style={{ ...thStyle, padding: "10px 14px" }}>Name</th>
                      <th style={{ ...thStyle, padding: "10px 14px" }}>Contact</th>
                      <th style={{ ...thStyle, padding: "10px 14px" }}>Package</th>
                      <th style={{ ...thStyle, padding: "10px 14px" }}>Saved</th>
                      <th style={{ ...thStyle, padding: "10px 14px" }}>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {redemptions.map((r) => (
                      <tr key={r.id} style={{ borderTop: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "10px 14px" }}>{r.name || "—"}</td>
                        <td style={{ padding: "10px 14px" }}>
                          <div>{r.phone || "—"}</div>
                          {r.email ? <div style={{ fontSize: 12, color: "#94a3b8" }}>{r.email}</div> : null}
                        </td>
                        <td style={{ padding: "10px 14px" }}>{r.package_title || `#${r.package_id}`}</td>
                        <td style={{ padding: "10px 14px" }}>₹{Number(r.discount_amount || 0).toLocaleString("en-IN")}</td>
                        <td style={{ padding: "10px 14px", fontSize: 13, color: "#64748b" }}>
                          {new Date(r.created_at).toLocaleString("en-IN")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
