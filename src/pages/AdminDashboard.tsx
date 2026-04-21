import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import "./Dashboard.css";

interface AdminSummary {
  classrooms: number;
  events: number;
  students: number;
  teachers: number;
}

interface UpcomingEvent {
  title: string;
  date: string;
  location: string;
}

interface AdminDashboardData {
  summary: AdminSummary;
  upcomingEvents: UpcomingEvent[];
  recentActivities: string[];
}

const statCards: {
  key: keyof AdminSummary;
  label: string;
  iconColor: string;
  iconBg: string;
  icon: React.ReactNode;
}[] = [
  {
    key: "students",
    label: "TOTAL STUDENTS",
    iconColor: "#3b82f6",
    iconBg: "#eff6ff",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="7" r="4" />
        <path d="M5.5 21a8.38 8.38 0 0 1 13 0" />
      </svg>
    ),
  },
  {
    key: "teachers",
    label: "TEACHERS",
    iconColor: "#10b981",
    iconBg: "#ecfdf5",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="9" cy="7" r="4" />
        <path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" />
        <path d="M16 11l2 2 4-4" />
      </svg>
    ),
  },
  {
    key: "classrooms",
    label: "CLASSROOMS",
    iconColor: "#8b5cf6",
    iconBg: "#f5f3ff",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M3 9h18M9 21V9" />
      </svg>
    ),
  },
  {
    key: "events",
    label: "UPCOMING EVENTS",
    iconColor: "#f59e0b",
    iconBg: "#fffbeb",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </svg>
    ),
  },
];

function formatEventDate(dateStr: string) {
  const d = new Date(dateStr);
  return {
    day: d.getDate(),
    month: d.toLocaleString("default", { month: "short" }).toUpperCase(),
  };
}

const AdminDashboard = () => {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");

    axios
      .get<AdminDashboardData>("http://localhost:8090/api/smp/v1/dashboard/admin", {
        headers: { Authorization: `Bearer ${token}` }, // ✅ was missing in original
      })
      .then((res) => setData(res.data))
      .catch((err) => {
        const msg = err?.response?.data?.message ?? err.message ?? "Failed to load dashboard";
        toast.error(msg); // ✅ toast instead of setting error state
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="dashboard-center">
        <div className="spinner" />
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="dashboard-center">
        <p className="error">No data available</p>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <h1 className="dashboard-heading">Dashboard</h1>

      {/* Stat Cards */}
      <div className="stats-grid">
        {statCards.map((card) => (
          <div className="stat-card" key={card.key}>
            <div
              className="stat-icon-wrap"
              style={{ background: card.iconBg, color: card.iconColor }}
            >
              {card.icon}
            </div>
            <div className="stat-number">{data.summary?.[card.key] ?? 0}</div>
            <div className="stat-label">{card.label}</div>
          </div>
        ))}
      </div>

      {/* Bottom Row */}
      <div className="bottom-row">
        {/* Recent Activity */}
        <div className="dashboard-card">
          <h2 className="card-title">Recent Activity</h2>
          <div className="activity-list">
            {data.recentActivities && data.recentActivities.length > 0 ? ( // ✅ null guard
              data.recentActivities.map((activity, i) => (
                <div className="activity-item" key={i}>
                  <span className="activity-dot" />
                  <span className="activity-text">{activity}</span>
                </div>
              ))
            ) : (
              <p className="empty-text">No recent activity</p>
            )}
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="dashboard-card events-card">
          <h2 className="card-title">Upcoming Events</h2>
          <div className="event-list">
            {data.upcomingEvents && data.upcomingEvents.length > 0 ? ( // ✅ null guard
              data.upcomingEvents.map((event, i) => {
                const { day, month } = formatEventDate(event.date);
                return (
                  <div className="event-item" key={i}>
                    <div className="event-date">
                      <span className="event-day">{day}</span>
                      <span className="event-month">{month}</span>
                    </div>
                    <div>
                      <div className="event-title">{event.title}</div>
                      <div className="event-location">{event.location}</div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="empty-text">No upcoming events</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;