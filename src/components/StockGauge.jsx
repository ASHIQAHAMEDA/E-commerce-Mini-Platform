export default function StockGauge({ stock }) {
  const max = 20; // ticks represent stock relative to a 20-unit "full shelf"
  const filledCount = Math.min(5, Math.ceil((stock / max) * 5));
  const isLow = stock <= 5;
  const ticks = Array.from({ length: 5 }, (_, i) => (
    <span
      key={i}
      className={`tick ${i < filledCount ? "filled" : ""} ${isLow ? "low" : ""}`}
    />
  ));
  return (
    <div className="stock-gauge">
      <div className="stock-ticks">{ticks}</div>
      <span>{stock === 0 ? "out of stock" : `${stock} left`}</span>
    </div>
  );
}
