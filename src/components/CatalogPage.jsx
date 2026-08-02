import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import ProductCard from "./ProductCard.jsx";
import Recommendations from "./Recommendations.jsx";

export default function CatalogPage({ onAdd, showToast }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(["All"]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [viewingId, setViewingId] = useState(null);

  const loadProducts = useCallback(() => {
    const params = new URLSearchParams();
    if (category !== "All") params.set("category", category);
    if (search) params.set("q", search);
    api(`/products?${params.toString()}`).then(setProducts).catch(() => {});
  }, [category, search]);

  useEffect(() => {
    api("/categories").then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleAdd = (product) => {
    onAdd(product, 1);
    showToast(`Added "${product.name}" to cart`);
  };

  return (
    <div className="page">
      <h1 className="page-title">Catalog</h1>
      <p className="page-sub">Browse products, filter by category, or search by name.</p>

      <div className="search-row">
        <input
          className="search-input"
          placeholder="Search products…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="chip-row">
        {categories.map((c) => (
          <button
            key={c}
            className={`chip ${category === c ? "active" : ""}`}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {products.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-emoji">🔍</div>
          No products match your filters.
        </div>
      ) : (
        <div className="grid">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} onAdd={handleAdd} onView={(pr) => setViewingId(pr.id)} />
          ))}
        </div>
      )}

      {viewingId && (
        <Recommendations productId={viewingId} onAdd={handleAdd} onView={(pr) => setViewingId(pr.id)} />
      )}
    </div>
  );
}
