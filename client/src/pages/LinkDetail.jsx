import { useEffect, useState } from "react";
import { useParams, Link as RouterLink } from "react-router-dom";
import api, { apiError } from "../api/axios";
import ClicksChart from "../components/ClicksChart";
import CopyButton from "../components/CopyButton";
import StatusBadge from "../components/StatusBadge";

function Breakdown({ title, rows }) {
  const total = rows.reduce((s, r) => s + r.count, 0) || 1;
  return (
    <div className="card">
      <h2>{title}</h2>
      {rows.length === 0 ? <p className="muted">No data yet.</p> : null}
      <table>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <td>{r.label}</td>
              <td className="num muted">{Math.round((r.count / total) * 100)}%</td>
              <td className="num"><b>{r.count}</b></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function LinkDetail() {
  const { id } = useParams();
  const [link, setLink] = useState(null);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get(`/links/${id}`), api.get(`/stats/link/${id}`)])
      .then(([a, b]) => { setLink(a.data); setStats(b.data); })
      .catch((err) => setError(apiError(err)));
  }, [id]);

  if (error) return <div className="alert bad">{error}</div>;
  if (!link || !stats) return <p className="muted">Loading…</p>;

  return (
    <>
      <p className="kicker">
        <RouterLink to="/links" style={{ textDecoration: "none" }}>← All links</RouterLink>
      </p>
      <h1 style={{ marginBottom: "0.4rem" }}>/{link.code}</h1>
      <p className="muted" style={{ margin: "0 0 1.2rem" }}>
        {link.title ? <strong style={{ color: "var(--ink)" }}>{link.title} · </strong> : null}
        <a href={link.longUrl} target="_blank" rel="noreferrer">{link.longUrl}</a>
      </p>

      <div className="card" style={{ marginBottom: "0.9rem" }}>
        <div className="link-row" style={{ borderBottom: 0, padding: 0 }}>
          <div className="link-main">
            <span className="code">{link.shortUrl}</span> <StatusBadge link={link} />
            <p className="dest">
              Created {new Date(link.createdAt).toLocaleDateString("en-IN")}
              {link.expiresAt ? ` · expires ${new Date(link.expiresAt).toLocaleDateString("en-IN")}` : " · no expiry"}
              {link.lastClickAt ? ` · last click ${new Date(link.lastClickAt).toLocaleDateString("en-IN")}` : ""}
            </p>
          </div>
          <div className="link-side">
            <div className="clicks"><b>{link.clicks}</b><span>clicks</span></div>
            <CopyButton value={link.shortUrl} label="Copy link" />
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: "0.9rem" }}>
        <h2>Clicks, last 14 days</h2>
        <ClicksChart series={stats.series} />
      </div>

      <div className="grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
        <Breakdown title="Referrers" rows={stats.referrers} />
        <Breakdown title="Devices" rows={stats.devices} />
        <Breakdown title="Browsers" rows={stats.browsers} />
      </div>
    </>
  );
}
