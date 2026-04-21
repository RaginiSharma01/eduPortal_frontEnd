import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminLayout.css";

// ── Icons ──────────────────────────────────────────────────────────────────
const DashboardIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
    <rect x="2" y="2" width="7" height="7" rx="1.5" />
    <rect x="11" y="2" width="7" height="7" rx="1.5" />
    <rect x="2" y="11" width="7" height="7" rx="1.5" />
    <rect x="11" y="11" width="7" height="7" rx="1.5" />
  </svg>
);
const StudentsIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
    <circle cx="10" cy="6" r="3.5" />
    <path d="M3 18c0-3.9 3.1-7 7-7s7 3.1 7 7" strokeLinecap="round" />
  </svg>
);
const TeachersIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
    <circle cx="7" cy="6" r="3" />
    <path d="M1 17v-1a6 6 0 0 1 6-6h2" strokeLinecap="round" />
    <circle cx="15" cy="12" r="3" />
    <path d="M12 19v-1a3 3 0 0 1 3-3 3 3 0 0 1 3 3v1" strokeLinecap="round" />
  </svg>
);
const ClassroomsIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
    <rect x="2" y="3" width="16" height="13" rx="1.5" />
    <path d="M5 9h10M5 13h6" strokeLinecap="round" />
  </svg>
);
const EventsIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
    <rect x="2" y="3" width="16" height="15" rx="1.5" />
    <path d="M6 1v4M14 1v4M2 8h16" strokeLinecap="round" />
  </svg>
);
const SalaryIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
    <rect x="1" y="4" width="18" height="13" rx="1.5" />
    <circle cx="10" cy="10.5" r="2.5" />
    <path d="M5 10.5h1M14 10.5h1" strokeLinecap="round" />
  </svg>
);
const LogoutIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M7 3H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h3" strokeLinecap="round" />
    <path d="M13 14l4-4-4-4M17 10H7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ── Nav config ─────────────────────────────────────────────────────────────
export type AdminPage =
  | "dashboard"
  | "students"
  | "teachers"
  | "classrooms"
  | "events"
  | "salary";

interface NavItem {
  id: AdminPage;
  label: string;
  icon: React.ReactNode;
  section: "overview" | "management" | "school";
}

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard",  label: "Dashboard",         icon: <DashboardIcon />,  section: "overview"    },
  { id: "students",   label: "Students",           icon: <StudentsIcon />,   section: "management"  },
  { id: "teachers",   label: "Teachers",           icon: <TeachersIcon />,   section: "management"  },
  { id: "classrooms", label: "Classrooms",         icon: <ClassroomsIcon />, section: "management"  },
  { id: "events",     label: "Events Calendar",    icon: <EventsIcon />,     section: "school"      },
  { id: "salary",     label: "Salary Management",  icon: <SalaryIcon />,     section: "school"      },
];

// ── Props ──────────────────────────────────────────────────────────────────
interface AdminLayoutProps {
  activePage: AdminPage;
  onNavigate: (page: AdminPage) => void;
  children: React.ReactNode;
  pageTitle: string;
  headerActions?: React.ReactNode;
}

// ── Component ──────────────────────────────────────────────────────────────
const AdminLayout = ({
  activePage,
  onNavigate,
  children,
  pageTitle,
  headerActions,
}: AdminLayoutProps) => {
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = () => {
    setLoggingOut(true);
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setTimeout(() => navigate("/admin/login"), 300);
  };

  const sections: Array<{ id: NavItem["section"]; label: string }> = [
    { id: "overview",   label: "Overview"    },
    { id: "management", label: "Management"  },
    { id: "school",     label: "School"      },
  ];

  return (
    <div className="admin-shell">
      {/* ── Sidebar ── */}
      <aside className="admin-sidebar">
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="logo-badge">E</div>
          <span className="logo-name">EduPortal</span>
        </div>

        {/* User pill */}
        <div className="sidebar-user">
          <div className="user-avatar">AU</div>
          <div className="user-meta">
            <p className="user-name">Admin User</p>
            <p className="user-role">Administrator</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="sidebar-nav">
          {sections.map((sec) => {
            const items = NAV_ITEMS.filter((n) => n.section === sec.id);
            return (
              <div key={sec.id} className="nav-section">
                <p className="nav-section-label">{sec.label}</p>
                {items.map((item) => (
                  <button
                    key={item.id}
                    className={`nav-item ${activePage === item.id ? "nav-item--active" : ""}`}
                    onClick={() => onNavigate(item.id)}
                  >
                    <span className="nav-item-icon">{item.icon}</span>
                    {item.label}
                  </button>
                ))}
              </div>
            );
          })}
        </nav>

        {/* Logout */}
        <button
          className={`sidebar-logout ${loggingOut ? "sidebar-logout--busy" : ""}`}
          onClick={handleLogout}
          disabled={loggingOut}
        >
          <span className="nav-item-icon"><LogoutIcon /></span>
          {loggingOut ? "Signing out…" : "Sign out"}
        </button>
      </aside>

      {/* ── Main area ── */}
      <div className="admin-main">
        <header className="admin-topbar">
          <h1 className="topbar-title">{pageTitle}</h1>
          {headerActions && (
            <div className="topbar-actions">{headerActions}</div>
          )}
        </header>
        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
};

export default AdminLayout;