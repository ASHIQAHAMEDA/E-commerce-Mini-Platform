import { useEffect, useState } from "react";
import { api } from "../api.js";
import ProductCard from "./ProductCard.jsx";

export default function Recommendations({ productId, onAdd, onView }) {
  const [recs, setRecs] = useState([]);

  useEffect(() => {
    let cancelled = false;
    api(`/products/${productId}/recommendations`)
      .then((data) => !cancelled && setRecs(data))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [productId]);

  if (recs.length === 0) return null;
  return (
    <div className="rec-section">
      <div className="rec-title">You might also like</div>
      <div className="grid">
        {recs.map((p) => (
          <ProductCard key={p.id} product={p} onAdd={onAdd} onView={onView} />
        ))}
      </div>
    </div>
  );
}
