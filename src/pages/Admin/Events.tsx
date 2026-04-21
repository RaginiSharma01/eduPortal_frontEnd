import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import "./AdminPages.css";

interface Event {
  id?: string;
  title: string;
  date: string;
  location: string;
  description?: string;
}

const API = "http://localhost:8090/api/smp/v1";
const authHeader = () => ({ Authorization: `Bearer ${localStorage.getItem("token")}` });

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return {
    day: d.getDate(),
    month: d.toLocaleString("default", { month: "short" }).toUpperCase(),
    full: d.toLocaleDateString("en-IN", { weekday: "short", year: "numeric", month: "short", day: "numeric" }),
  };
}

const Events = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: "", date: "", location: "", description: "" });
  const [saving, setSaving] = useState(false);

  const fetchEvents = () => {
    setLoading(true);
    axios
      .get<Event[]>(`${API}/events/get`, { headers: authHeader() })
      .then((res) => setEvents(Array.isArray(res.data) ? res.data : []))
      .catch((err) => toast.error(err?.response?.data?.message ?? "Failed to load events"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchEvents(); }, []);

  const handleCreate = async () => {
    if (!form.title || !form.date || !form.location) {
      toast.error("Title, date and location are required");
      return;
    }
    setSaving(true);
    try {
      await axios.post(`${API}/events/create`, form, { headers: authHeader() });
      toast.success("Event created");
      setShowModal(false);
      setForm({ title: "", date: "", location: "", description: "" });
      fetchEvents();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string };
      toast.error(e?.response?.data?.message ?? "Create failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="ap-page">
      <div className="ap-toolbar">
        <span className="ap-count">{events.length} event{events.length !== 1 ? "s" : ""}</span>
        <button className="ap-btn ap-btn--primary" onClick={() => setShowModal(true)}>
          + New Event
        </button>
      </div>

      {loading ? (
        <div className="ap-loading"><div className="ap-spinner" /><span>Loading…</span></div>
      ) : events.length === 0 ? (
        <div className="ap-empty ap-card">No events scheduled</div>
      ) : (
        <div className="ap-event-grid">
          {events.map((ev, i) => {
            const { day, month, full } = formatDate(ev.date);
            return (
              <div className="ap-event-card" key={ev.id ?? i}>
                <div className="ap-event-date-block">
                  <span className="ap-event-day">{day}</span>
                  <span className="ap-event-month">{month}</span>
                </div>
                <div className="ap-event-body">
                  <p className="ap-event-title">{ev.title}</p>
                  <p className="ap-event-meta">{full}</p>
                  <p className="ap-event-meta">
                    <svg style={{ width: 12, height: 12, marginRight: 4, verticalAlign: "middle" }} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <path d="M8 1.5A5.5 5.5 0 0 1 13.5 7c0 3.5-5.5 8-5.5 8S2.5 10.5 2.5 7A5.5 5.5 0 0 1 8 1.5z" />
                      <circle cx="8" cy="7" r="2" />
                    </svg>
                    {ev.location}
                  </p>
                  {ev.description && <p className="ap-event-desc">{ev.description}</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="ap-overlay">
          <div className="ap-modal">
            <h3 className="ap-modal-title">Create Event</h3>
            <div className="ap-form-group">
              <label className="ap-label">Title</label>
              <input className="ap-input" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            </div>
            <div className="ap-form-group">
              <label className="ap-label">Date</label>
              <input type="date" className="ap-input" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
            </div>
            <div className="ap-form-group">
              <label className="ap-label">Location</label>
              <input className="ap-input" value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} />
            </div>
            <div className="ap-form-group">
              <label className="ap-label">Description (optional)</label>
              <input className="ap-input" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
            </div>
            <div className="ap-modal-footer">
              <button className="ap-btn" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="ap-btn ap-btn--primary" onClick={handleCreate} disabled={saving}>
                {saving ? "Creating…" : "Create Event"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Events;