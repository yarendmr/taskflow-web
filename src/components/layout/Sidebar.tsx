
import { NavLink } from "react-router";
import "../../styles/sidebar.css";

type SidebarProps = {
  onLogout: () => void;
};

function Sidebar({ onLogout }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <NavLink className="brand" to="/">
          <span className="brand-mark">T</span>
          <span>TaskFlow</span>
        </NavLink>

        <button
          type="button"
          className="mobile-logout"
          onClick={onLogout}
        >
          Çıkış Yap
        </button>
      </div>

      <nav
        className="navigation"
        aria-label="Ana menü"
      >
        <NavLink
          className="nav-link"
          to="/"
          end
        >
          Genel Bakış
        </NavLink>

        <NavLink
          className="nav-link"
          to="/projects"
        >
          Projeler
        </NavLink>

        <NavLink
          className="nav-link"
          to="/tasks"
        >
          Görevler
        </NavLink>

        <NavLink
          className="nav-link"
          to="/profile"
        >
          Hesabım
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <span className="version-label">
          Frontend Preview
        </span>

        <p>TaskFlow Web v0.1</p>

        <button
          type="button"
          className="nav-link logout-link"
          onClick={onLogout}
        >
          Çıkış Yap
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
