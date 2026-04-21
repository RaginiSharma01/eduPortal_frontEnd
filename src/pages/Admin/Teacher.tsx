import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import "./AdminPages.css";

// ── Matches your actual API response exactly ──────────────────────────────
interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  age?: number;
  dob?: string;
  address?: string;
  qualification?: string;
  subjectsTeaching?: string;
  status?: "active" | "blocked";
}

interface EditForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  qualification: string;
  subjectsTeaching: string;
}

const API = "http://localhost:8090/api/smp/v1";
const authHeader = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

const initials = (first: string, last: string) =>
  `${first?.[0] ?? ""}${last?.[0] ?? ""}`.toUpperCase();

const fullName = (t: Teacher) =>
  `${t.firstName ?? ""} ${t.lastName ?? ""}`.trim();

// ── Component ─────────────────────────────────────────────────────────────
const Teachers = () => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [modal, setModal] = useState<"view" | "edit" | "delete" | null>(null);
  const [selected, setSelected] = useState<Teacher | null>(null);
  const [editForm, setEditForm] = useState<EditForm>({
    firstName: "", lastName: "", email: "", phone: "",
    address: "", qualification: "", subjectsTeaching: "",
  });
  const [saving, setSaving] = useState(false);

  // ── Fetch ───────────────────────────────────────────────────────────────
  const fetchTeachers = () => {
    setLoading(true);
    axios
      .get<Teacher[]>(`${API}/fetch/teachers`, { headers: authHeader() })
      .then((res) => {
        const data = res.data;
        setTeachers(Array.isArray(data) ? data : []);
      })
      .catch((err) =>
        toast.error(err?.response?.data?.message ?? "Failed to load teachers")
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchTeachers(); }, []);

  // ── Filter ──────────────────────────────────────────────────────────────
  const filtered = teachers.filter((t) => {
    const q = search.toLowerCase();
    return (
      fullName(t).toLowerCase().includes(q) ||
      t.email?.toLowerCase().includes(q) ||
      t.subjectsTeaching?.toLowerCase().includes(q) ||
      t.qualification?.toLowerCase().includes(q)
    );
  });

  // ── Handlers ────────────────────────────────────────────────────────────
  const openView = (t: Teacher) => { setSelected(t); setModal("view"); };

  const openEdit = (t: Teacher) => {
    setSelected(t);
    setEditForm({
      firstName: t.firstName,
      lastName: t.lastName,
      email: t.email,
      phone: t.phone ?? "",
      address: t.address ?? "",
      qualification: t.qualification ?? "",
      subjectsTeaching: t.subjectsTeaching ?? "",
    });
    setModal("edit");
  };

  const handleUpdate = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await axios.put(`${API}/teachers/${selected.id}`, editForm, {
        headers: authHeader(),
      });
      toast.success("Teacher updated");
      setModal(null);
      fetchTeachers();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      toast.error(e?.response?.data?.message ?? "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await axios.delete(`${API}/teachers/${selected.id}`, {
        headers: authHeader(),
      });
      toast.success("Teacher removed");
      setModal(null);
      fetchTeachers();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      toast.error(e?.response?.data?.message ?? "Delete failed");
    } finally {
      setSaving(false);
    }
  };

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="ap-page">
      {/* Toolbar */}
      <div className="ap-toolbar">
        <div className="ap-search-wrap">
          <svg className="ap-search-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
            <circle cx="9" cy="9" r="6" />
            <path d="M15 15l-3-3" strokeLinecap="round" />
          </svg>
          <input
            className="ap-search"
            placeholder="Search teachers…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="ap-count">
          {filtered.length} teacher{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Table */}
      <div className="ap-card">
        {loading ? (
          <div className="ap-loading"><div className="ap-spinner" /><span>Loading…</span></div>
        ) : filtered.length === 0 ? (
          <div className="ap-empty">No teachers found</div>
        ) : (
          <table className="ap-table">
            <thead>
              <tr>
                <th>Teacher</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Qualification</th>
                <th>Subjects</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => (
                <tr key={t.id}>
                  <td>
                    <div className="ap-name-cell">
                      <div className="ap-avatar ap-avatar--teal">
                        {initials(t.firstName, t.lastName)}
                      </div>
                      <span>{fullName(t)}</span>
                    </div>
                  </td>
                  <td className="ap-muted">{t.email}</td>
                  <td className="ap-muted">{t.phone ?? "—"}</td>
                  <td>{t.qualification ?? "—"}</td>
                  <td>
                    {t.subjectsTeaching ? (
                      <span className="ap-badge ap-badge--info">{t.subjectsTeaching}</span>
                    ) : "—"}
                  </td>
                  <td>
                    <span className={`ap-badge ${t.status === "blocked" ? "ap-badge--red" : "ap-badge--green"}`}>
                      {t.status === "blocked" ? "Blocked" : "Active"}
                    </span>
                  </td>
                  <td>
                    <div className="ap-actions">
                      <button className="ap-btn ap-btn--sm" onClick={() => openView(t)}>View</button>
                      <button className="ap-btn ap-btn--sm" onClick={() => openEdit(t)}>Edit</button>
                      <button
                        className="ap-btn ap-btn--sm ap-btn--danger"
                        onClick={() => { setSelected(t); setModal("delete"); }}
                      >
                        Del
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ── View Modal ── */}
      {modal === "view" && selected && (
        <div className="ap-overlay">
          <div className="ap-modal ap-modal--lg">
            <div className="ap-detail-header">
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div className="ap-avatar ap-avatar--teal" style={{ width: 48, height: 48, fontSize: 16 }}>
                  {initials(selected.firstName, selected.lastName)}
                </div>
                <div>
                  <h3 className="ap-modal-title" style={{ margin: 0 }}>{fullName(selected)}</h3>
                  <p className="ap-muted" style={{ fontSize: 13, marginTop: 2 }}>{selected.email}</p>
                </div>
              </div>
              <button className="ap-btn" onClick={() => setModal(null)}>Close</button>
            </div>
            <div className="ap-info-grid">
              <div className="ap-info-item"><span className="ap-info-label">Phone</span><span>{selected.phone || "—"}</span></div>
              <div className="ap-info-item"><span className="ap-info-label">Age</span><span>{selected.age ?? "—"}</span></div>
              <div className="ap-info-item"><span className="ap-info-label">Date of Birth</span><span>{selected.dob ? new Date(selected.dob).toLocaleDateString("en-IN") : "—"}</span></div>
              <div className="ap-info-item"><span className="ap-info-label">Address</span><span>{selected.address || "—"}</span></div>
              <div className="ap-info-item"><span className="ap-info-label">Qualification</span><span>{selected.qualification || "—"}</span></div>
              <div className="ap-info-item"><span className="ap-info-label">Subjects</span><span>{selected.subjectsTeaching || "—"}</span></div>
            </div>
          </div>
        </div>
      )}

      {/* ── Edit Modal ── */}
      {modal === "edit" && selected && (
        <div className="ap-overlay">
          <div className="ap-modal ap-modal--lg">
            <h3 className="ap-modal-title">Edit Teacher</h3>
            <div className="ap-form-row">
              <div className="ap-form-group" style={{ flex: 1 }}>
                <label className="ap-label">First Name</label>
                <input className="ap-input" value={editForm.firstName}
                  onChange={(e) => setEditForm((f) => ({ ...f, firstName: e.target.value }))} />
              </div>
              <div className="ap-form-group" style={{ flex: 1 }}>
                <label className="ap-label">Last Name</label>
                <input className="ap-input" value={editForm.lastName}
                  onChange={(e) => setEditForm((f) => ({ ...f, lastName: e.target.value }))} />
              </div>
            </div>
            <div className="ap-form-group">
              <label className="ap-label">Email</label>
              <input className="ap-input" value={editForm.email}
                onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))} />
            </div>
            <div className="ap-form-row">
              <div className="ap-form-group" style={{ flex: 1 }}>
                <label className="ap-label">Phone</label>
                <input className="ap-input" value={editForm.phone}
                  onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))} />
              </div>
              <div className="ap-form-group" style={{ flex: 1 }}>
                <label className="ap-label">Qualification</label>
                <input className="ap-input" value={editForm.qualification}
                  onChange={(e) => setEditForm((f) => ({ ...f, qualification: e.target.value }))} />
              </div>
            </div>
            <div className="ap-form-group">
              <label className="ap-label">Subjects Teaching</label>
              <input className="ap-input" value={editForm.subjectsTeaching}
                onChange={(e) => setEditForm((f) => ({ ...f, subjectsTeaching: e.target.value }))} />
            </div>
            <div className="ap-form-group">
              <label className="ap-label">Address</label>
              <input className="ap-input" value={editForm.address}
                onChange={(e) => setEditForm((f) => ({ ...f, address: e.target.value }))} />
            </div>
            <div className="ap-modal-footer">
              <button className="ap-btn" onClick={() => setModal(null)}>Cancel</button>
              <button className="ap-btn ap-btn--primary" onClick={handleUpdate} disabled={saving}>
                {saving ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Modal ── */}
      {modal === "delete" && selected && (
        <div className="ap-overlay">
          <div className="ap-modal ap-modal--sm">
            <h3 className="ap-modal-title">Remove Teacher</h3>
            <p className="ap-modal-body">
              Remove <strong>{fullName(selected)}</strong> from the system? This cannot be undone.
            </p>
            <div className="ap-modal-footer">
              <button className="ap-btn" onClick={() => setModal(null)}>Cancel</button>
              <button className="ap-btn ap-btn--danger" onClick={handleDelete} disabled={saving}>
                {saving ? "Removing…" : "Remove"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Teachers;