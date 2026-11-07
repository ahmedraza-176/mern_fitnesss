export default function StatCard({ icon: Icon, label, value, hint, accent = 'green' }) {
  return (
    <div className={`stat-card accent-${accent}`}>
      <div className="stat-card-icon">{Icon && <Icon size={18} />}</div>
      <div>
        <strong>{value}</strong>
        <span>{label}</span>
        {hint && <small>{hint}</small>}
      </div>
    </div>
  );
}
