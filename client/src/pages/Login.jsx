import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiError } from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, register, user } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "admin@linknest.local", password: "linknest@2026" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) navigate("/dashboard", { replace: true });

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (mode === "login") await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
      navigate("/dashboard");
    } catch (err) {
      setError(apiError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <section className="auth-art">
        <p className="kicker">LinkNest</p>
        <h1 className="display">Short links that tell you what happened next.</h1>
        <p className="muted" style={{ margin: 0 }}>
          Shorten a URL, share it anywhere, and see the clicks arrive — by day, referrer, device and browser.
        </p>
        <div className="preview">
          <div className="link-row" style={{ borderBottom: 0, padding: 0 }}>
            <div className="link-main">
              <span className="code">lnk.st/launch26</span>
              <p className="dest">example.com/blog/launch-2026</p>
            </div>
            <div className="clicks"><b>248</b><span>clicks</span></div>
          </div>
        </div>
      </section>

      <section className="auth-form">
        <form className="inner" onSubmit={submit}>
          <div>
            <h2 style={{ marginBottom: "0.2rem" }}>{mode === "login" ? "Sign in" : "Create account"}</h2>
            <p className="muted" style={{ margin: 0, fontSize: "0.88rem" }}>
              {mode === "login" ? "Use the demo account, or register your own." : "Your first account becomes the admin."}
            </p>
          </div>

          {error ? <div className="alert bad">{error}</div> : null}

          {mode === "register" ? (
            <div>
              <label htmlFor="name">Name</label>
              <input id="name" value={form.name} onChange={set("name")} required />
            </div>
          ) : null}

          <div>
            <label htmlFor="email">Email</label>
            <input id="email" type="email" value={form.email} onChange={set("email")} required />
          </div>
          <div>
            <label htmlFor="password">Password</label>
            <input id="password" type="password" value={form.password} onChange={set("password")} required />
          </div>

          <button className="btn" type="submit" disabled={busy}>
            {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
          </button>

          <button
            className="btn ghost"
            type="button"
            onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}
          >
            {mode === "login" ? "Need an account? Register" : "Already have an account? Sign in"}
          </button>

          <div className="demo">Demo login · admin@linknest.local · linknest@2026</div>
        </form>
      </section>
    </div>
  );
}
