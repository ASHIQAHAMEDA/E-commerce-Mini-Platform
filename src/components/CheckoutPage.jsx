import { useState } from "react";
import { api, money } from "../api.js";

export default function CheckoutPage({ cart, refreshCart, setPage, refreshAlerts }) {
  const [status, setStatus] = useState("form"); // form | placing | done | error
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const [form, setForm] = useState({ name: "", address: "", card: "" });

  const placeOrder = async (e) => {
    e.preventDefault();
    setStatus("placing");
    try {
      const data = await api("/checkout", { method: "POST" });
      setConfirmation(data);
      setStatus("done");
      refreshCart();
      refreshAlerts();
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  };

  if (status === "done" && confirmation) {
    return (
      <div className="page">
        <div className="success-box">
          <div className="success-check">✓</div>
          <h1 className="page-title">Order placed</h1>
          <p className="page-sub">
            Order #{confirmation.order_id} — total {money(confirmation.total)}
          </p>
          {confirmation.low_stock_warnings.length > 0 && (
            <div className="alert-banner" style={{ display: "inline-flex", marginTop: 8 }}>
              ⚠ Now low on stock: {confirmation.low_stock_warnings.map((w) => w.name).join(", ")}
            </div>
          )}
          <div style={{ marginTop: 20, display: "flex", gap: 10, justifyContent: "center" }}>
            <button className="btn btn-outline" onClick={() => setPage("catalog")}>
              Continue shopping
            </button>
            <button className="btn btn-primary" onClick={() => setPage("orders")}>
              View order history
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="page">
        <h1 className="page-title">Checkout</h1>
        <div className="empty-state">Your cart is empty — add something first.</div>
      </div>
    );
  }

  return (
    <div className="page">
      <h1 className="page-title">Checkout</h1>
      <p className="page-sub">This is a simulation — no real payment is processed.</p>

      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 24 }}>
        <form className="receipt" onSubmit={placeOrder}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <label>
              <div className="receipt-item-meta">Full name</div>
              <input
                className="search-input"
                style={{ maxWidth: "100%" }}
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </label>
            <label>
              <div className="receipt-item-meta">Shipping address</div>
              <input
                className="search-input"
                style={{ maxWidth: "100%" }}
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </label>
            <label>
              <div className="receipt-item-meta">Card number (simulation)</div>
              <input
                className="search-input"
                style={{ maxWidth: "100%" }}
                required
                placeholder="4242 4242 4242 4242"
                value={form.card}
                onChange={(e) => setForm({ ...form, card: e.target.value })}
              />
            </label>
          </div>

          {status === "error" && <div className="alert-banner" style={{ marginTop: 16 }}>{error}</div>}

          <button className="btn btn-primary" style={{ marginTop: 16, width: "100%" }} disabled={status === "placing"}>
            {status === "placing" ? "Placing order…" : `Place order — ${money(cart.subtotal)}`}
          </button>
        </form>

        <div className="receipt">
          <div className="receipt-item-meta" style={{ marginBottom: 8 }}>
            ORDER SUMMARY
          </div>
          {cart.items.map((item) => (
            <div className="order-item-line" key={item.product_id}>
              <span>
                {item.name} × {item.quantity}
              </span>
              <span className="line-total">{money(item.price * item.quantity)}</span>
            </div>
          ))}
          <div className="summary-total">
            <span className="summary-total-label">Total</span>
            <span className="summary-total-value">{money(cart.subtotal)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
