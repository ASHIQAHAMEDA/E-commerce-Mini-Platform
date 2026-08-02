import { useCallback, useEffect, useState } from "react";
import { api } from "./api.js";
import Navbar from "./components/Navbar.jsx";
import InventoryAlertBanner from "./components/InventoryAlertBanner.jsx";
import CatalogPage from "./components/CatalogPage.jsx";
import CartPage from "./components/CartPage.jsx";
import CheckoutPage from "./components/CheckoutPage.jsx";
import OrdersPage from "./components/OrdersPage.jsx";

export default function App() {
  const [page, setPage] = useState("catalog");
  const [cart, setCart] = useState({ items: [], subtotal: 0 });
  const [alerts, setAlerts] = useState([]);
  const [toast, setToast] = useState("");

  const refreshCart = useCallback(() => {
    api("/cart").then(setCart).catch(() => {});
  }, []);

  const refreshAlerts = useCallback(() => {
    api("/inventory/alerts").then(setAlerts).catch(() => {});
  }, []);

  useEffect(() => {
    refreshCart();
    refreshAlerts();
  }, [refreshCart, refreshAlerts]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  };

  const addToCart = async (product, quantity) => {
    try {
      const data = await api("/cart", {
        method: "POST",
        body: JSON.stringify({ product_id: product.id, quantity }),
      });
      setCart(data);
    } catch (e) {
      showToast(e.message);
    }
  };

  const cartCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="app">
      <Navbar page={page} setPage={setPage} cartCount={cartCount} />

      {page === "catalog" && <InventoryAlertBanner alerts={alerts} />}
      {page === "catalog" && <CatalogPage onAdd={addToCart} showToast={showToast} />}
      {page === "cart" && (
        <CartPage cart={cart} refreshCart={refreshCart} setPage={setPage} showToast={showToast} />
      )}
      {page === "checkout" && (
        <CheckoutPage cart={cart} refreshCart={refreshCart} setPage={setPage} refreshAlerts={refreshAlerts} />
      )}
      {page === "orders" && <OrdersPage setPage={setPage} />}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
