import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import "./Dashboard.css";

interface TeacherSummary {
  students: number;
  subjects: number;
  pendingMarks: number;
  events: number;
}

interface UpcomingEvent {
  title: string;
  date: string;
  location: string;
}

interface RecentActivity {
  type: string;
  message: string;
}

interface TeacherDashboardData {
  summary: TeacherSummary;
  upcomingEvents: UpcomingEvent[];
  recentActivities: RecentActivity[];
}

const activityMeta: Record<string, { emoji: string; color: string; bg: string }> = {
  student:   { emoji: "👤", color: "#3b82f6", bg: "#eff6ff" },
  event:     { emoji: "📅", color: "#10b981", bg: "#ecfdf5" },
  salary:    { emoji: "💰", color: "#f59e0b", bg: "#fffbeb" },
  classroom: { emoji: "🏫", color: "#8b5cf6", bg: "#f5f3ff" },
  teacher:   { emoji: "🧑‍🏫", color: "#ef4444", bg: "#fef2f2" },
};

const statCards: {
  key: keyof TeacherSummary;
  label: string;
  iconColor: string;
  iconBg: string;
  icon: React.ReactNode;
}[] = [
  {
    key: "students",
    label: "MY STUDENTS",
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
    key: "subjects",
    label: "SUBJECTS",
    iconColor: "#10b981",
    iconBg: "#ecfdf5",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <path d="M8 12h8M12 8v8" />
      </svg>
    ),
  },
  {
    key: "pendingMarks",
    label: "PENDING MARKS",
    iconColor: "#8b5cf6",
    iconBg: "#f5f3ff",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
  },
  {
    key: "events",
    label: "EVENTS THIS WEEK",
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

const TeacherDashboard = () => {
  const [data, setData] = useState<TeacherDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const teacherId = localStorage.getItem("userId"); // ✅ matches what jwtDecode saves in Login
    console.log("sending teacgerId" , teacherId)

    if (!teacherId) {
      toast.error("Session expired. Please log in again."); // ✅ toast not error state
      setLoading(false);
      return;
    }

    axios
      .post<TeacherDashboardData>(
        "http://localhost:8090/api/smp/v1/dashboard/teacher",
        { teacherId },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      .then((res) => setData(res.data))
      .catch((err) => {
        const msg = err?.response?.data?.message ?? err.message ?? "Failed to load dashboard";
        toast.error(msg); // ✅ toast instead of error state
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
              data.recentActivities.map((activity, i) => {
                const meta = activityMeta[activity.type] ?? {
                  emoji: "•",
                  color: "#6b7280",
                  bg: "#f3f4f6",
                };
                return (
                  <div className="activity-item" key={i}>
                    <div
                      className="activity-icon"
                      style={{ background: meta.bg, color: meta.color }}
                    >
                      {meta.emoji}
                    </div>
                    <span className="activity-text">{activity.message}</span>
                  </div>
                );
              })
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

export default TeacherDashboard;