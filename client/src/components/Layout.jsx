
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  AlertCircle,
  Activity,
  ShieldCheck,
  LogOut,
  UserCircle,
  Menu,
  Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login");
    }
  };

  const navigation = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Incidents",
      path: "/incidents",
      icon: AlertCircle,
    },
    ...(user?.role === "admin" || user?.role === "engineer"
      ? [
          {
            name: "Activity Logs",
            path: "/activity-logs",
            icon: Activity,
          },
        ]
      : []),
    ...(user?.role === "admin"
      ? [
          {
            name: "User Management",
            path: "/users",
            icon: Users,
          },
        ]
      : []),
  ];

  return (
    <div className="app-layout">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">
            <ShieldCheck size={25} />
          </div>
          <div>
            <h2>CloudOps</h2>
            <span>Incident Management</span>
          </div>
        </div>

        <div className="sidebar-section-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="user-profile">
            <div className="user-avatar">
              <UserCircle size={25} />
            </div>

            <div className="user-info">
              <strong>{user?.name}</strong>
              <span>{user?.role}</span>
            </div>
          </div>

          <button className="logout-button" onClick={handleLogout}>
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="mobile-header">
          <button
            className="icon-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            <Menu size={22} />
          </button>
          <strong>CloudOps</strong>
        </header>

        <div className="main-inner">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
