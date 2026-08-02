export default function InventoryAlertBanner({ alerts }) {
  if (!alerts || alerts.length === 0) return null;
  const names = alerts.slice(0, 3).map((a) => a.name).join(", ");
  const more = alerts.length > 3 ? ` +${alerts.length - 3} more` : "";
  return (
    <div className="page" style={{ paddingBottom: 0 }}>
      <div className="alert-banner">
        ⚠ LOW STOCK — {names}
        {more}
      </div>
    </div>
  );
}
