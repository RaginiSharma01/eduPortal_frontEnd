import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import "./AdminPages.css";

// ── Types ─────────────────────────────────────────────────────────────────
interface ClassroomCard {
  id: string;
  name: string;
  teacherName: string;
  studentsCount: number;
  subjectsCount: number;
}

interface StudentInClass {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

interface ClassroomDetail {
  id: string;
  name: string;
  teacherName: string;
  academicYear: string;
  subjects: string[];
  students: StudentInClass[];
}

interface Teacher {
  id: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  email: string;
}

// Subject from DB — adjust if your API returns a different shape
interface Subject {
  id: string;
  name: string;
}

interface CreateClassroomPayload {
  name: string;
  teacherId: string;
  academicYear: string;
  subjects: string[]; // array of subject NAMES (matches your repo: LOWER(name) lookup)
}

// ── Constants ─────────────────────────────────────────────────────────────
const API = "http://localhost:8090/api/smp/v1";
const authHeader = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

const initials = (name: string) =>
  (name ?? "?")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

const EMPTY_FORM: CreateClassroomPayload = {
  name: "",
  teacherId: "",
  academicYear: "",
  subjects: [],
};

// ── Component ─────────────────────────────────────────────────────────────
const Classrooms = () => {
  const [classrooms, setClassrooms] = useState<ClassroomCard[]>([]);
  const [loading, setLoading] = useState(true);

  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectsLoading, setSubjectsLoading] = useState(false);

  const [modal, setModal] = useState<
    "create" | "detail" | "addStudents" | "delete" | null
  >(null);
  const [selected, setSelected] = useState<ClassroomCard | null>(null);
  const [detail, setDetail] = useState<ClassroomDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [form, setForm] = useState<CreateClassroomPayload>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [studentIdsInput, setStudentIdsInput] = useState("");

  // ── Fetch ───────────────────────────────────────────────────────────────
  const fetchClassrooms = () => {
    setLoading(true);
    axios
      .get<ClassroomCard[]>(`${API}/classrooms/get`, { headers: authHeader() })
      .then((res) => setClassrooms(Array.isArray(res.data) ? res.data : []))
      .catch((err) =>
        toast.error(err?.response?.data?.message ?? "Failed to load classrooms")
      )
      .finally(() => setLoading(false));
  };

  const fetchTeachers = () => {
    axios
      .get<Teacher[]>(`${API}/fetch/teachers`, { headers: authHeader() })
      .then((res) => setTeachers(Array.isArray(res.data) ? res.data : []))
      .catch(() => {});
  };

  /**
   * Fetch subjects from DB.
   * Common endpoint patterns — tries /subjects/get, falls back to /subjects.
   * Adjust the URL to match whatever route your Go backend exposes.
   */
  const fetchSubjects = () => {
    setSubjectsLoading(true);
    axios
      .get<Subject[]>(`${API}/subjects/get`, { headers: authHeader() })
      .then((res) => {
        const data = res.data;
        setSubjects(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        // fallback — try /subjects
        axios
          .get<Subject[]>(`${API}/subjects`, { headers: authHeader() })
          .then((res) => {
            const data = res.data;
            setSubjects(Array.isArray(data) ? data : []);
          })
          .catch(() => {
            // silently fail — user can still type
            setSubjects([]);
          });
      })
      .finally(() => setSubjectsLoading(false));
  };

  const fetchDetail = (id: string) => {
    setDetailLoading(true);
    axios
      .get<ClassroomDetail>(`${API}/classrooms/${id}`, { headers: authHeader() })
      .then((res) => setDetail(res.data))
      .catch((err) =>
        toast.error(err?.response?.data?.message ?? "Failed to load classroom detail")
      )
      .finally(() => setDetailLoading(false));
  };

  useEffect(() => {
    fetchClassrooms();
    fetchTeachers();
    fetchSubjects();
  }, []);

  // ── Subject toggle ───────────────────────────────────────────────────────
  const toggleSubject = (name: string) => {
    setForm((f) =>
      f.subjects.includes(name)
        ? { ...f, subjects: f.subjects.filter((s) => s !== name) }
        : { ...f, subjects: [...f.subjects, name] }
    );
  };

  const isSelected = (name: string) => form.subjects.includes(name);

  // ── Handlers ────────────────────────────────────────────────────────────
  const handleCreate = async () => {
    if (!form.name.trim())         { toast.error("Classroom name is required"); return; }
    if (!form.teacherId)           { toast.error("Please select a teacher"); return; }
    if (!form.academicYear.trim()) { toast.error("Academic year is required"); return; }
    if (form.subjects.length === 0){ toast.error("Select at least one subject"); return; }

    setSaving(true);
    try {
      await axios.post(`${API}/classrooms/create`, form, { headers: authHeader() });
      toast.success("Classroom created");
      setModal(null);
      setForm(EMPTY_FORM);
      fetchClassrooms();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      toast.error(e?.response?.data?.message ?? "Create failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await axios.delete(`${API}/classrooms/${selected.id}`, { headers: authHeader() });
      toast.success("Classroom deleted");
      setModal(null);
      fetchClassrooms();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      toast.error(e?.response?.data?.message ?? "Delete failed");
    } finally {
      setSaving(false);
    }
  };

  const handleAddStudents = async () => {
    if (!selected) return;
    const ids = studentIdsInput.split(",").map((s) => s.trim()).filter(Boolean);
    if (ids.length === 0) { toast.error("Enter at least one student ID"); return; }

    setSaving(true);
    try {
      await axios.post(
        `${API}/classrooms/${selected.id}/students`,
        { studentIds: ids },
        { headers: authHeader() }
      );
      toast.success("Students added");
      setModal(null);
      setStudentIdsInput("");
      if (detail?.id === selected.id) fetchDetail(selected.id);
      fetchClassrooms();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      toast.error(e?.response?.data?.message ?? "Failed to add students");
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveStudent = async (studentId: string) => {
    if (!detail) return;
    try {
      await axios.delete(
        `${API}/classrooms/${detail.id}/students/${studentId}`,
        { headers: authHeader() }
      );
      toast.success("Student removed");
      fetchDetail(detail.id);
      fetchClassrooms();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      toast.error(e?.response?.data?.message ?? "Failed to remove student");
    }
  };

  const openDetail = (c: ClassroomCard) => {
    setSelected(c);
    setDetail(null);
    setModal("detail");
    fetchDetail(c.id);
  };

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="ap-page">
      {/* Toolbar */}
      <div className="ap-toolbar">
        <span className="ap-count">
          {classrooms.length} classroom{classrooms.length !== 1 ? "s" : ""}
        </span>
        <button
          className="ap-btn ap-btn--primary"
          onClick={() => { setForm(EMPTY_FORM); setModal("create"); }}
        >
          + New Classroom
        </button>
      </div>

      {/* Table */}
      <div className="ap-card">
        {loading ? (
          <div className="ap-loading"><div className="ap-spinner" /><span>Loading…</span></div>
        ) : classrooms.length === 0 ? (
          <div className="ap-empty">No classrooms yet</div>
        ) : (
          <table className="ap-table">
            <thead>
              <tr>
                <th>Classroom</th>
                <th>Teacher</th>
                <th>Students</th>
                <th>Subjects</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {classrooms.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div className="ap-name-cell">
                      <div className="ap-avatar ap-avatar--purple">{initials(c.name)}</div>
                      <span>{c.name}</span>
                    </div>
                  </td>
                  <td className="ap-muted">{c.teacherName || "Unassigned"}</td>
                  <td><span className="ap-badge ap-badge--blue">{c.studentsCount}</span></td>
                  <td><span className="ap-badge ap-badge--green">{c.subjectsCount}</span></td>
                  <td>
                    <div className="ap-actions">
                      <button className="ap-btn ap-btn--sm" onClick={() => openDetail(c)}>View</button>
                      <button
                        className="ap-btn ap-btn--sm ap-btn--warning"
                        onClick={() => { setSelected(c); setStudentIdsInput(""); setModal("addStudents"); }}
                      >
                        + Students
                      </button>
                      <button
                        className="ap-btn ap-btn--sm ap-btn--danger"
                        onClick={() => { setSelected(c); setModal("delete"); }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ── Create Modal ── */}
      {modal === "create" && (
        <div className="ap-overlay">
          <div className="ap-modal ap-modal--lg">
            <h3 className="ap-modal-title">Create Classroom</h3>

            {/* Name + Academic Year */}
            <div className="ap-form-row">
              <div className="ap-form-group" style={{ flex: 1 }}>
                <label className="ap-label">Classroom Name *</label>
                <input
                  className="ap-input"
                  placeholder="e.g. Grade 10 - Section A"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>
              <div className="ap-form-group" style={{ flex: 1 }}>
                <label className="ap-label">Academic Year *</label>
                <input
                  className="ap-input"
                  placeholder="e.g. 2024-2025"
                  value={form.academicYear}
                  onChange={(e) => setForm((f) => ({ ...f, academicYear: e.target.value }))}
                />
              </div>
            </div>

            {/* Teacher dropdown */}
            <div className="ap-form-group">
              <label className="ap-label">Assign Teacher *</label>
              <select
                className="ap-input"
                value={form.teacherId}
                onChange={(e) => setForm((f) => ({ ...f, teacherId: e.target.value }))}
              >
                <option value="">— Select a teacher —</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name || `${t.firstName ?? ""} ${t.lastName ?? ""}`.trim() || t.email}
                  </option>
                ))}
              </select>
            </div>

            {/* Subject picker */}
            <div className="ap-form-group">
              <label className="ap-label">
                Subjects *
                {form.subjects.length > 0 && (
                  <span className="ap-label-count"> — {form.subjects.length} selected</span>
                )}
              </label>

              {subjectsLoading ? (
                <div className="ap-subject-loading">
                  <div className="ap-spinner ap-spinner--sm" />
                  <span>Loading subjects…</span>
                </div>
              ) : subjects.length > 0 ? (
                /* ── Checkbox grid from DB ── */
                <div className="ap-subject-grid">
                  {subjects.map((s) => (
                    <label
                      key={s.id}
                      className={`ap-subject-option ${isSelected(s.name) ? "ap-subject-option--active" : ""}`}
                    >
                      <input
                        type="checkbox"
                        className="ap-subject-checkbox"
                        checked={isSelected(s.name)}
                        onChange={() => toggleSubject(s.name)}
                      />
                      <span>{s.name}</span>
                    </label>
                  ))}
                </div>
              ) : (
                /* ── Fallback: manual chip input if subjects endpoint unavailable ── */
                <SubjectFallback
                  subjects={form.subjects}
                  onAdd={(name) => {
                    if (!form.subjects.includes(name))
                      setForm((f) => ({ ...f, subjects: [...f.subjects, name] }));
                  }}
                  onRemove={(name) =>
                    setForm((f) => ({ ...f, subjects: f.subjects.filter((s) => s !== name) }))
                  }
                />
              )}

              {/* Selected chips preview */}
              {form.subjects.length > 0 && subjects.length > 0 && (
                <div className="ap-chip-list" style={{ marginTop: 10 }}>
                  {form.subjects.map((s) => (
                    <span key={s} className="ap-chip">
                      {s}
                      <button
                        className="ap-chip-remove"
                        onClick={() => toggleSubject(s)}
                        type="button"
                      >×</button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="ap-modal-footer">
              <button className="ap-btn" onClick={() => setModal(null)}>Cancel</button>
              <button
                className="ap-btn ap-btn--primary"
                onClick={handleCreate}
                disabled={saving}
              >
                {saving ? "Creating…" : "Create Classroom"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Detail Modal ── */}
      {modal === "detail" && selected && (
        <div className="ap-overlay">
          <div className="ap-modal ap-modal--xl">
            <div className="ap-detail-header">
              <div>
                <h3 className="ap-modal-title" style={{ margin: 0 }}>{selected.name}</h3>
                {detail && (
                  <p className="ap-muted" style={{ fontSize: 13, marginTop: 4 }}>
                    {detail.teacherName} · {detail.academicYear}
                  </p>
                )}
              </div>
              <button className="ap-btn" onClick={() => setModal(null)}>Close</button>
            </div>

            {detailLoading ? (
              <div className="ap-loading" style={{ padding: "32px 0" }}>
                <div className="ap-spinner" /><span>Loading detail…</span>
              </div>
            ) : detail ? (
              <>
                <div className="ap-detail-section">
                  <p className="ap-detail-section-title">Subjects</p>
                  <div className="ap-chip-list">
                    {detail.subjects.length > 0 ? (
                      detail.subjects.map((s) => (
                        <span key={s} className="ap-chip ap-chip--readonly">{s}</span>
                      ))
                    ) : (
                      <span className="ap-muted" style={{ fontSize: 13 }}>No subjects assigned</span>
                    )}
                  </div>
                </div>

                <div className="ap-detail-section">
                  <p className="ap-detail-section-title">Students ({detail.students.length})</p>
                  {detail.students.length === 0 ? (
                    <p className="ap-muted" style={{ fontSize: 13 }}>No students enrolled yet</p>
                  ) : (
                    <table className="ap-table">
                      <thead>
                        <tr><th>Name</th><th>Email</th><th>Phone</th><th></th></tr>
                      </thead>
                      <tbody>
                        {detail.students.map((s) => (
                          <tr key={s.id}>
                            <td>
                              <div className="ap-name-cell">
                                <div className="ap-avatar ap-avatar--blue">
                                  {initials(`${s.firstName} ${s.lastName}`)}
                                </div>
                                {s.firstName} {s.lastName}
                              </div>
                            </td>
                            <td className="ap-muted">{s.email}</td>
                            <td className="ap-muted">{s.phone || "—"}</td>
                            <td>
                              <button
                                className="ap-btn ap-btn--sm ap-btn--danger"
                                onClick={() => handleRemoveStudent(s.id)}
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}

      {/* ── Add Students Modal ── */}
      {modal === "addStudents" && selected && (
        <div className="ap-overlay">
          <div className="ap-modal">
            <h3 className="ap-modal-title">Add Students to {selected.name}</h3>
            <div className="ap-form-group">
              <label className="ap-label">Student IDs (comma-separated)</label>
              <textarea
                className="ap-input ap-textarea"
                placeholder="uuid-1, uuid-2, uuid-3"
                value={studentIdsInput}
                onChange={(e) => setStudentIdsInput(e.target.value)}
                rows={3}
              />
              <p className="ap-hint">Paste one or more student UUIDs separated by commas.</p>
            </div>
            <div className="ap-modal-footer">
              <button className="ap-btn" onClick={() => setModal(null)}>Cancel</button>
              <button className="ap-btn ap-btn--primary" onClick={handleAddStudents} disabled={saving}>
                {saving ? "Adding…" : "Add Students"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirm ── */}
      {modal === "delete" && selected && (
        <div className="ap-overlay">
          <div className="ap-modal ap-modal--sm">
            <h3 className="ap-modal-title">Delete Classroom</h3>
            <p className="ap-modal-body">
              Delete <strong>{selected.name}</strong>? This will remove all student
              enrolments and subject assignments permanently.
            </p>
            <div className="ap-modal-footer">
              <button className="ap-btn" onClick={() => setModal(null)}>Cancel</button>
              <button className="ap-btn ap-btn--danger" onClick={handleDelete} disabled={saving}>
                {saving ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Fallback chip input (if subjects API is unavailable) ──────────────────
const SubjectFallback = ({
  subjects,
  onAdd,
  onRemove,
}: {
  subjects: string[];
  onAdd: (name: string) => void;
  onRemove: (name: string) => void;
}) => {
  const [input, setInput] = useState("");

  const add = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setInput("");
  };

  return (
    <>
      <div className="ap-subject-row">
        <input
          className="ap-input"
          placeholder="Type subject name…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
        />
        <button className="ap-btn ap-btn--primary" style={{ flexShrink: 0 }} onClick={add} type="button">
          Add
        </button>
      </div>
      {subjects.length > 0 && (
        <div className="ap-chip-list" style={{ marginTop: 8 }}>
          {subjects.map((s) => (
            <span key={s} className="ap-chip">
              {s}
              <button className="ap-chip-remove" onClick={() => onRemove(s)} type="button">×</button>
            </span>
          ))}
        </div>
      )}
    </>
  );
};

export default Classrooms;