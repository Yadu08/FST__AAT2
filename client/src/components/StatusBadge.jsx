export default function StatusBadge({ link }) {
  if (!link.active) return <span className="badge disabled">Disabled</span>;
  if (link.expired) return <span className="badge expired">Expired</span>;
  return <span className="badge live">Live</span>;
}
