export default function Navbar({ page, setPage, cartCount }) {
  const links = [
    { key: "catalog", label: "Catalog" },
    { key: "cart", label: "Cart" },
    { key: "orders", label: "Orders" },
  ];
  return (
    <div className="nav">
      <div className="nav-inner">
        <div className="brand">
          <span className="brand-mark">▣</span> NORTHLINE
        </div>
        <div className="nav-links">
          {links.map((l) => (
            <button
              key={l.key}
              className={`nav-link ${page === l.key ? "active" : ""}`}
              onClick={() => setPage(l.key)}
            >
              {l.label}
              {l.key === "cart" && cartCount > 0 && (
                <span className="nav-badge">{cartCount}</span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
