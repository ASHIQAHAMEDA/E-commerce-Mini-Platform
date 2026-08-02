import { useEffect, useState } from "react";
import { api, money } from "../api.js";

export default function OrdersPage({ setPage }) {
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    api("/orders").then(setOrders).catch(() => setOrders([]));
  }, []);

  if (orders === null) {
    return (
      <div className="page">
        <p className="page-sub">Loading orders…</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="page">
        <h1 className="page-title">Order history</h1>
        <div className="empty-state">
          <div className="empty-state-emoji">🧾</div>
          No orders yet.
          <div style={{ marginTop: 16 }}>
            <button className="btn btn-accent" onClick={() => setPage("catalog")}>
              Start shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <h1 className="page-title">Order history</h1>
      <p className="page-sub">
        {orders.length} order{orders.length > 1 ? "s" : ""} placed.
      </p>

      {orders.map((order) => (
        <div className="order-card" key={order.id}>
          <div className="order-card-head">
            <span>ORDER #{order.id}</span>
            <span>{new Date(order.created_at).toLocaleString()}</span>
          </div>
          {order.items.map((item) => (
            <div className="order-item-line" key={item.id}>
              <span>
                {item.product_name} × {item.quantity}
              </span>
              <span className="line-total">{money(item.price * item.quantity)}</span>
            </div>
          ))}
          <div className="summary-total">
            <span className="summary-total-label">Total</span>
            <span className="summary-total-value">{money(order.total)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
