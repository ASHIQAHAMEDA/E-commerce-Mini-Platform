import { api, money } from "../api.js";

export default function CartPage({ cart, refreshCart, setPage, showToast }) {
  const updateQty = async (productId, quantity) => {
    try {
      await api(`/cart/${productId}`, { method: "PUT", body: JSON.stringify({ quantity }) });
      refreshCart();
    } catch (e) {
      showToast(e.message);
    }
  };

  const removeItem = async (productId) => {
    await api(`/cart/${productId}`, { method: "DELETE" });
    refreshCart();
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div className="page">
        <h1 className="page-title">Cart</h1>
        <div className="empty-state">
          <div className="empty-state-emoji">🛒</div>
          Your cart is empty.
          <div style={{ marginTop: 16 }}>
            <button className="btn btn-accent" onClick={() => setPage("catalog")}>
              Browse products
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <h1 className="page-title">Cart</h1>
      <p className="page-sub">Review items, adjust quantities, then checkout.</p>

      <div className="receipt">
        {cart.items.map((item) => (
          <div className="receipt-row" key={item.product_id}>
            <div>
              <div className="receipt-item-name">{item.name}</div>
              <div className="receipt-item-meta">{money(item.price)} each</div>
              <button className="remove-link" onClick={() => removeItem(item.product_id)}>
                Remove
              </button>
            </div>
            <div className="qty-control">
              <button className="qty-btn" onClick={() => updateQty(item.product_id, item.quantity - 1)}>
                −
              </button>
              {item.quantity}
              <button
                className="qty-btn"
                disabled={item.quantity >= item.stock}
                onClick={() => updateQty(item.product_id, item.quantity + 1)}
              >
                +
              </button>
            </div>
            <div className="line-total">{money(item.price * item.quantity)}</div>
          </div>
        ))}

        <div className="summary-total">
          <span className="summary-total-label">Subtotal</span>
          <span className="summary-total-value">{money(cart.subtotal)}</span>
        </div>
      </div>

      <div style={{ marginTop: 20, display: "flex", gap: 10 }}>
        <button className="btn btn-outline" onClick={() => setPage("catalog")}>
          Continue shopping
        </button>
        <button className="btn btn-primary" onClick={() => setPage("checkout")}>
          Checkout
        </button>
      </div>
    </div>
  );
}
