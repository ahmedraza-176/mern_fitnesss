export default function Spinner({ full = false, label = 'Loading…' }) {
  if (full) return <div className="spinner-screen"><span className="spinner" aria-hidden="true" /><p>{label}</p></div>;
  return <span className="spinner" role="status" aria-label={label} />;
}
