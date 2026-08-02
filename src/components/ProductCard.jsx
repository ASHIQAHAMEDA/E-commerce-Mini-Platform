import StockGauge from "./StockGauge.jsx";
import { money } from "../api.js";

export default function ProductCard({ product, onAdd, onView }) {
  return (
    <div className="card">
      <div className="card-emoji" onClick={() => onView(product)} style={{ cursor: "pointer" }}>
        {product.image}
      </div>
      <div className="card-category">{product.category}</div>
      <h3 className="card-name" onClick={() => onView(product)} style={{ cursor: "pointer" }}>
        {product.name}
      </h3>
      <p className="card-desc">{product.description}</p>
      <div className="card-price">{money(product.price)}</div>
      <StockGauge stock={product.stock} />
      <button
        className="btn btn-primary"
        disabled={product.stock === 0}
        onClick={() => onAdd(product)}
      >
        {product.stock === 0 ? "Out of stock" : "Add to cart"}
      </button>
    </div>
  );
}
