import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { apiError } from "../api/axios";
import ClicksChart from "../components/ClicksChart";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/stats/overview").then((res) => setData(res.data)).catch((err) => setError(apiError(err)));
  }, []);

  if (error) return <div className="alert bad">{error}</div>;
  if (!data) return <p className="muted">Loading…</p>;

  const stats = [
    ["Total links", data.links],
    ["Active", data.active],
    ["Total clicks", data.clicks.toLocaleString("en-IN")],
    ["Expired / off", data.expired],
  ];

  return (
    <>
      <p className="kicker">Overview</p>
      <h1>Dashboard</h1>

      <div className="grid stats" style={{ marginBottom: "0.9rem" }}>
        {stats.map(([k, n]) => (
          <div className="card stat" key={k}>
            <p className="k">{k}</p>
            <p className="n">{n}</p>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: "0.9rem" }}>
        <h2>Clicks, last 14 days</h2>
        <ClicksChart series={data.series} />
      </div>

      <div className="card">
        <h2>Most clicked links</h2>
        <table>
          <thead>
            <tr><th>Code</th><th>Title</th><th className="num">Clicks</th></tr>
          </thead>
          <tbody>
            {data.top.map((l) => (
              <tr key={l.code}>
                <td><span className="code">/{l.code}</span></td>
                <td className="muted">{l.title || l.longUrl}</td>
                <td className="num"><b>{l.clicks}</b></td>
              </tr>
            ))}
          </tbody>
        </table>
        <p style={{ margin: "0.9rem 0 0" }}>
          <Link to="/links" className="btn ghost tiny" style={{ textDecoration: "none" }}>View all links</Link>
        </p>
      </div>
    </>
  );
}
