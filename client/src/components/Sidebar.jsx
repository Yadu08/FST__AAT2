import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function signOut() {
    logout();
    navigate("/");
  }

  return (
    <aside className="side">
      <div className="brand">
        <div className="brand-mark">LN</div>
        <div>
          <p className="kicker">LinkNest</p>
          <p className="muted" style={{ margin: 0, fontSize: "0.78rem" }}>Short links &amp; analytics</p>
        </div>
      </div>
      <nav>
        <NavLink to="/dashboard" className={({ isActive }) => (isActive ? "active" : undefined)}>Dashboard</NavLink>
        <NavLink to="/links" className={({ isActive }) => (isActive ? "active" : undefined)}>Links</NavLink>
      </nav>
      <div className="side-foot">
        <strong>{user?.name}</strong>
        <p className="muted" style={{ margin: "0 0 0.6rem", textTransform: "capitalize" }}>{user?.role}</p>
        <button className="btn ghost tiny" type="button" onClick={signOut}>Sign out</button>
      </div>
    </aside>
  );
}
