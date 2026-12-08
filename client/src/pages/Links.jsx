import { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import api, { apiError } from "../api/axios";
import CopyButton from "../components/CopyButton";
import StatusBadge from "../components/StatusBadge";

const blank = { longUrl: "", alias: "", title: "", expiresAt: "" };

export default function Links() {
  const [links, setLinks] = useState([]);
  const [form, setForm] = useState(blank);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("recent");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  function load() {
    api.get("/links", { params: { q, sort } })
      .then((res) => setLinks(res.data))
      .catch((err) => setError(apiError(err)));
  }

  useEffect(load, [q, sort]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function create(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNote("");
    try {
      const body = { longUrl: form.longUrl, title: form.title };
      if (form.alias.trim()) body.alias = form.alias.trim();
      if (form.expiresAt) body.expiresAt = new Date(form.expiresAt).toISOString();
      const { data } = await api.post("/links", body);
      setForm(blank);
      setNote(`Created ${data.shortUrl}`);
      load();
    } catch (err) {
      setError(apiError(err));
    } finally {
      setBusy(false);
    }
  }

  async function toggle(link) {
    await api.patch(`/links/${link.id}`, { active: !link.active });
    load();
  }

  async function remove(link) {
    if (!window.confirm(`Delete /${link.code}? Its click history goes too.`)) return;
    await api.delete(`/links/${link.id}`);
    load();
  }

  return (
    <>
      <p className="kicker">Manage</p>
      <h1>Links</h1>

      <div className="card" style={{ marginBottom: "0.9rem" }}>
        <h2>Shorten a URL</h2>
        {error ? <div className="alert bad">{error}</div> : null}
        {note ? <div className="alert good">{note}</div> : null}
        <form onSubmit={create}>
          <div className="row" style={{ marginBottom: "0.7rem" }}>
            <div style={{ flex: "3 1 280px" }}>
              <label htmlFor="longUrl">Destination URL</label>
              <input id="longUrl" placeholder="https://example.com/page" value={form.longUrl} onChange={set("longUrl")} required />
            </div>
            <div>
              <label htmlFor="alias">Custom alias (optional)</label>
              <input id="alias" placeholder="launch26" value={form.alias} onChange={set("alias")} />
            </div>
          </div>
          <div className="row">
            <div style={{ flex: "2 1 220px" }}>
              <label htmlFor="title">Title (optional)</label>
              <input id="title" placeholder="Product launch announcement" value={form.title} onChange={set("title")} />
            </div>
            <div>
              <label htmlFor="expiresAt">Expires (optional)</label>
              <input id="expiresAt" type="date" value={form.expiresAt} onChange={set("expiresAt")} />
            </div>
            <button className="btn" type="submit" disabled={busy}>{busy ? "Creating…" : "Create link"}</button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="row" style={{ marginBottom: "0.8rem" }}>
          <div style={{ flex: "3 1 220px" }}>
            <label htmlFor="q">Search</label>
            <input id="q" placeholder="code, title, URL or tag" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div style={{ flex: "0 0 160px" }}>
            <label htmlFor="sort">Sort by</label>
            <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="recent">Newest first</option>
              <option value="clicks">Most clicks</option>
            </select>
          </div>
        </div>

        <div className="list">
          {links.length === 0 ? <p className="muted">No links match.</p> : null}
          {links.map((l) => (
            <div className="link-row" key={l.id}>
              <div className="link-main">
                <RouterLink to={`/links/${l.id}`} className="code">/{l.code}</RouterLink>{" "}
                <StatusBadge link={l} />{" "}
                {l.tags.map((t) => <span className="badge tag" key={t}>{t}</span>)}
                <p className="dest">{l.title ? `${l.title} — ` : ""}{l.longUrl}</p>
              </div>
              <div className="link-side">
                <div className="clicks"><b>{l.clicks}</b><span>clicks</span></div>
                <CopyButton value={l.shortUrl} />
                <button className="btn ghost tiny" type="button" onClick={() => toggle(l)}>
                  {l.active ? "Disable" : "Enable"}
                </button>
                <button className="btn ghost tiny" type="button" onClick={() => remove(l)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
