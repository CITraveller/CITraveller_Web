import { useState } from "react";
import { Lock, ShieldCheck, X } from "lucide-react";
import { apiFetch } from "../../services/apiClient";

const FEATURE_ENABLED = import.meta.env.VITE_ENABLE_SEAT_LOCK === "true";

function loadRazorpaySdk() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

/**
 * Optional, feature-flagged refundable Seat-Lock CTA (Phase 6).
 * Disabled by default unless VITE_ENABLE_SEAT_LOCK=true at build time
 * AND ENABLE_SEAT_LOCK=true with Razorpay test/live keys on the backend.
 */
export default function SeatLockButton({ pkg, tokenAmountInr = 2000 }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);

  if (!FEATURE_ENABLED) return null;

  const handlePay = async (e) => {
    e.preventDefault();
    if (!name.trim() || phone.replace(/[^\d]/g, "").length < 10) {
      setError("Please enter your full name and 10-digit mobile number.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const sdkReady = await loadRazorpaySdk();
      if (!sdkReady) throw new Error("Could not load Razorpay Checkout.");

      const orderRes = await apiFetch("/api/payments/seat-lock/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: pkg?.id,
          packageTitle: pkg?.title,
          customerName: name.trim(),
          customerPhone: phone.trim(),
          amountInr: tokenAmountInr,
        }),
      });
      const order = await orderRes.json();
      if (!orderRes.ok) throw new Error(order.error || "Could not start seat-lock order.");

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "CITraveller",
        description: `Refundable Seat-Lock — ${pkg?.title || "Tour Package"}`,
        order_id: order.orderId,
        prefill: { name: name.trim(), contact: phone.trim() },
        theme: { color: "#0f172a" },
        handler: async (response) => {
          const verifyRes = await apiFetch("/api/payments/seat-lock/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          const verifyData = await verifyRes.json();
          if (verifyRes.ok && verifyData.verified) {
            setReceipt(verifyData);
          } else {
            setError("Payment verification failed. Contact support with your payment ID.");
          }
        },
      });
      rzp.open();
    } catch (err) {
      setError(err.message || "Unable to open checkout.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={{
          width: "100%",
          minHeight: "48px",
          borderRadius: "10px",
          border: "1.5px solid #0f172a",
          background: "#ffffff",
          color: "#0f172a",
          fontWeight: 700,
          fontSize: "14.5px",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "8px",
          cursor: "pointer",
        }}
      >
        <Lock size={16} /> Lock Seat — ₹{tokenAmountInr.toLocaleString("en-IN")} (Refundable)
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Refundable seat-lock checkout"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 10000,
            background: "rgba(15, 23, 42, 0.65)",
            display: "grid",
            placeItems: "center",
            padding: "16px",
          }}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "16px",
              maxWidth: "440px",
              width: "100%",
              padding: "24px",
              position: "relative",
              color: "#0f172a",
            }}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close seat-lock dialog"
              style={{
                position: "absolute",
                top: "12px",
                right: "12px",
                minWidth: "44px",
                minHeight: "44px",
                border: "none",
                background: "transparent",
                cursor: "pointer",
              }}
            >
              <X size={20} />
            </button>

            {receipt ? (
              <div style={{ textAlign: "center", display: "grid", gap: "10px" }}>
                <ShieldCheck size={42} color="#22c55e" style={{ margin: "0 auto" }} />
                <h3 style={{ margin: 0 }}>Seat-Lock Confirmed</h3>
                <p style={{ margin: 0, fontSize: "14px", color: "#475569" }}>
                  Order ID: <strong>{receipt.orderId}</strong><br />
                  Payment ID: <strong>{receipt.paymentId}</strong>
                </p>
              </div>
            ) : (
              <form onSubmit={handlePay} style={{ display: "grid", gap: "12px" }}>
                <h3 style={{ margin: 0, fontSize: "20px" }}>Refundable Seat-Lock (UPI / Cards)</h3>
                <p style={{ margin: 0, fontSize: "13.5px", color: "#475569", lineHeight: 1.5 }}>
                  Reserve your preferred departure for <strong>₹{tokenAmountInr.toLocaleString("en-IN")}</strong>.
                  100% refundable if you cancel before hotel/flight ticketing (see Cancellation &amp; Refund Policy).
                </p>
                <label style={{ display: "grid", gap: "4px", fontSize: "13px", fontWeight: 600 }}>
                  Full Name *
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    style={{ minHeight: "44px", padding: "0 12px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                  />
                </label>
                <label style={{ display: "grid", gap: "4px", fontSize: "13px", fontWeight: 600 }}>
                  Phone / WhatsApp *
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    style={{ minHeight: "44px", padding: "0 12px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                  />
                </label>
                {error ? <p style={{ margin: 0, color: "#dc2626", fontSize: "13px" }}>{error}</p> : null}
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    minHeight: "48px",
                    border: "none",
                    borderRadius: "10px",
                    background: "linear-gradient(135deg, #FFD700, #FFA500)",
                    color: "#0f172a",
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  {loading ? "Opening Razorpay..." : `Pay ₹${tokenAmountInr.toLocaleString("en-IN")} via Razorpay`}
                </button>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
