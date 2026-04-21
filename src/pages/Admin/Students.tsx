import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import "./AdminPages.css";

// ── Matches your actual API response exactly ──────────────────────────────
interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  age?: number;
  dob?: string;
  address?: string;
  fatherName?: string;
  motherName?: string;
  guardianName?: string;
  occupation?: string;
  height?: number;
  weight?: number;
  status?: "active" | "blocked";
  classroom?: string;
  classroomId?: string;
}

interface EditForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
}

const API = "http://localhost:8090/api/smp/v1";
const authHeader = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

const initials = (first: string, last: string) =>
  `${first?.[0] ?? ""}${last?.[0] ?? ""}`.toUpperCase();

const fullName = (s: Student) =>
  `${s.firstName ?? ""} ${s.lastName ?? ""}`.trim();

// ── Component ─────────────────────────────────────────────────────────────
const Students = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [modal, setModal] = useState<"view" | "edit" | "delete" | null>(null);
  const [selected, setSelected] = useState<Student | null>(null);
  const [editForm, setEditForm] = useState<EditForm>({
    firstName: "", lastName: "", email: "", phone: "", address: "",
  });
  const [saving, setSaving] = useState(false);

  // ── Fetch ───────────────────────────────────────────────────────────────
  const fetchStudents = () => {
    setLoading(true);
    axios
      .get<Student[]>(`${API}/fetch/students`, { headers: authHeader() })
      .then((res) => {
        const data = res.data;
        setStudents(Array.isArray(data) ? data : []);
      })
      .catch((err) =>
        toast.error(err?.response?.data?.message ?? "Failed to load students")
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchStudents(); }, []);

  // ── Filter ──────────────────────────────────────────────────────────────
  const filtered = students.filter((s) => {
    const q = search.toLowerCase();
    return (
      fullName(s).toLowerCase().includes(q) ||
      s.email?.toLowerCase().includes(q) ||
      s.phone?.includes(q)
    );
  });

  // ── Handlers ────────────────────────────────────────────────────────────
  const openView = (s: Student) => { setSelected(s); setModal("view"); };

  const openEdit = (s: Student) => {
    setSelected(s);
    setEditForm({
      firstName: s.firstName,
      lastName: s.lastName,
      email: s.email,
      phone: s.phone ?? "",
      address: s.address ?? "",
    });
    setModal("edit");
  };

  const handleUpdate = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await axios.put(`${API}/students/${selected.id}`, editForm, {
        headers: authHeader(),
      });
      toast.success("Student updated");
      setModal(null);
      fetchStudents();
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
      await axios.delete(`${API}/students/${selected.id}`, {
        headers: authHeader(),
      });
      toast.success("Student removed");
      setModal(null);
      fetchStudents();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      toast.error(e?.response?.data?.message ?? "Delete failed");
    } finally {
      setSaving(false);
    }
  };

  const handleBlock = async (s: Student) => {
    try {
      await axios.patch(`${API}/students/${s.id}/block`, {}, {
        headers: authHeader(),
      });
      toast.success(s.status === "blocked" ? "Student unblocked" : "Student blocked");
      fetchStudents();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      toast.error(e?.response?.data?.message ?? "Action failed");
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
            placeholder="Search students…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="ap-count">
          {filtered.length} student{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Table */}
      <div className="ap-card">
        {loading ? (
          <div className="ap-loading"><div className="ap-spinner" /><span>Loading…</span></div>
        ) : filtered.length === 0 ? (
          <div className="ap-empty">No students found</div>
        ) : (
          <table className="ap-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Age</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div className="ap-name-cell">
                      <div className="ap-avatar ap-avatar--blue">
                        {initials(s.firstName, s.lastName)}
                      </div>
                      <span>{fullName(s)}</span>
                    </div>
                  </td>
                  <td className="ap-muted">{s.age ?? "—"}</td>
                  <td className="ap-muted">{s.email}</td>
                  <td className="ap-muted">{s.phone ?? "—"}</td>
                  <td>
                    <span className={`ap-badge ${s.status === "blocked" ? "ap-badge--red" : "ap-badge--green"}`}>
                      {s.status === "blocked" ? "Blocked" : "Active"}
                    </span>
                  </td>
                  <td>
                    <div className="ap-actions">
                      <button className="ap-btn ap-btn--sm" onClick={() => openView(s)}>View</button>
                      <button className="ap-btn ap-btn--sm" onClick={() => openEdit(s)}>Edit</button>
                      <button
                        className={`ap-btn ap-btn--sm ${s.status === "blocked" ? "ap-btn--success" : "ap-btn--warning"}`}
                        onClick={() => handleBlock(s)}
                      >
                        {s.status === "blocked" ? "Unblock" : "Block"}
                      </button>
                      <button
                        className="ap-btn ap-btn--sm ap-btn--danger"
                        onClick={() => { setSelected(s); setModal("delete"); }}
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
                <div className="ap-avatar ap-avatar--blue" style={{ width: 48, height: 48, fontSize: 16 }}>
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
              <div className="ap-info-item"><span className="ap-info-label">Father's Name</span><span>{selected.fatherName || "—"}</span></div>
              <div className="ap-info-item"><span className="ap-info-label">Mother's Name</span><span>{selected.motherName || "—"}</span></div>
              <div className="ap-info-item"><span className="ap-info-label">Guardian</span><span>{selected.guardianName || "—"}</span></div>
              <div className="ap-info-item"><span className="ap-info-label">Occupation</span><span>{selected.occupation || "—"}</span></div>
              <div className="ap-info-item"><span className="ap-info-label">Height</span><span>{selected.height ? `${selected.height} cm` : "—"}</span></div>
              <div className="ap-info-item"><span className="ap-info-label">Weight</span><span>{selected.weight ? `${selected.weight} kg` : "—"}</span></div>
            </div>
          </div>
        </div>
      )}

      {/* ── Edit Modal ── */}
      {modal === "edit" && selected && (
        <div className="ap-overlay">
          <div className="ap-modal ap-modal--lg">
            <h3 className="ap-modal-title">Edit Student</h3>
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
                <label className="ap-label">Address</label>
                <input className="ap-input" value={editForm.address}
                  onChange={(e) => setEditForm((f) => ({ ...f, address: e.target.value }))} />
              </div>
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
            <h3 className="ap-modal-title">Remove Student</h3>
            <p className="ap-modal-body">
              Remove <strong>{fullName(selected)}</strong>? This cannot be undone.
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

export default Students;