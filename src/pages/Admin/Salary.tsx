import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import "./AdminPages.css";

// ── Matches your actual API response exactly ──────────────────────────────
interface SalaryRecord {
  id?: string;
  teacherId?: string;
  teacherName: string;       // API returns teacherName directly
  baseSalary: number;        // API returns baseSalary
  allowance: number;         // API returns allowance
  total: number;             // API returns total
  status: "paid" | "pending";
  month?: string;
  className?: string;
}

interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

interface SalaryForm {
  teacherId: string;
  baseSalary: string;
  allowance: string;
  month: string;
}

const API = "http://localhost:8090/api/smp/v1";
const authHeader = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

const fmt = (n: number) =>
  `₹${n.toLocaleString("en-IN")}`;

// ── Component ─────────────────────────────────────────────────────────────
const Salary = () => {
  const [records, setRecords] = useState<SalaryRecord[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);

  const [modal, setModal] = useState<"create" | "edit" | null>(null);
  const [selected, setSelected] = useState<SalaryRecord | null>(null);
  const [form, setForm] = useState<SalaryForm>({
    teacherId: "", baseSalary: "", allowance: "", month: "",
  });
  const [saving, setSaving] = useState(false);

  // ── Fetch ───────────────────────────────────────────────────────────────
  const fetchSalaries = () => {
    setLoading(true);
    axios
      .get<SalaryRecord[]>(`${API}/salaries/get`, { headers: authHeader() })
      .then((res) => {
        const data = res.data;
        setRecords(Array.isArray(data) ? data : []);
      })
      .catch((err) =>
        toast.error(err?.response?.data?.message ?? "Failed to load salaries")
      )
      .finally(() => setLoading(false));
  };

  const fetchTeachers = () => {
    axios
      .get<Teacher[]>(`${API}/fetch/teachers`, { headers: authHeader() })
      .then((res) => setTeachers(Array.isArray(res.data) ? res.data : []))
      .catch(() => {});
  };

  useEffect(() => {
    fetchSalaries();
    fetchTeachers();
  }, []);

  // ── Derived stats ────────────────────────────────────────────────────────
  const totalPaid = records
    .filter((r) => r.status === "paid")
    .reduce((s, r) => s + r.total, 0);
  const totalPending = records
    .filter((r) => r.status !== "paid")
    .reduce((s, r) => s + r.total, 0);

  // ── Handlers ────────────────────────────────────────────────────────────
  const openCreate = () => {
    setForm({ teacherId: "", baseSalary: "", allowance: "", month: "" });
    setModal("create");
  };

  const openEdit = (r: SalaryRecord) => {
    setSelected(r);
    setForm({
      teacherId: r.teacherId ?? "",
      baseSalary: String(r.baseSalary),
      allowance: String(r.allowance),
      month: r.month ?? "",
    });
    setModal("edit");
  };

  const handleCreate = async () => {
    if (!form.teacherId) { toast.error("Select a teacher"); return; }
    if (!form.baseSalary) { toast.error("Enter base salary"); return; }
    setSaving(true);
    try {
      await axios.post(
        `${API}/salaries/create`,
        {
          teacherId: form.teacherId,
          baseSalary: Number(form.baseSalary),
          allowance: Number(form.allowance),
          month: form.month,
        },
        { headers: authHeader() }
      );
      toast.success("Salary record created");
      setModal(null);
      fetchSalaries();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      toast.error(e?.response?.data?.message ?? "Create failed");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async () => {
    if (!selected?.teacherId) { toast.error("No teacher selected"); return; }
    setSaving(true);
    try {
      await axios.put(
        `${API}/salaries/${selected.teacherId}`,
        {
          baseSalary: Number(form.baseSalary),
          allowance: Number(form.allowance),
          month: form.month,
        },
        { headers: authHeader() }
      );
      toast.success("Salary updated");
      setModal(null);
      fetchSalaries();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      toast.error(e?.response?.data?.message ?? "Update failed");
    } finally {
      setSaving(false);
    }
  };

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="ap-page">
      {/* Summary cards */}
      <div className="ap-stat-row">
        <div className="ap-stat-mini">
          <p className="ap-stat-label">Total Records</p>
          <p className="ap-stat-val">{records.length}</p>
        </div>
        <div className="ap-stat-mini">
          <p className="ap-stat-label">Total Paid</p>
          <p className="ap-stat-val ap-stat-val--green">{fmt(totalPaid)}</p>
        </div>
        <div className="ap-stat-mini">
          <p className="ap-stat-label">Total Pending</p>
          <p className="ap-stat-val ap-stat-val--amber">{fmt(totalPending)}</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="ap-toolbar" style={{ marginTop: 16 }}>
        <span className="ap-count">
          {records.length} record{records.length !== 1 ? "s" : ""}
        </span>
        <button className="ap-btn ap-btn--primary" onClick={openCreate}>
          Set / Update Salary
        </button>
      </div>

      {/* Table */}
      <div className="ap-card">
        {loading ? (
          <div className="ap-loading"><div className="ap-spinner" /><span>Loading…</span></div>
        ) : records.length === 0 ? (
          <div className="ap-empty">No salary records yet</div>
        ) : (
          <table className="ap-table">
            <thead>
              <tr>
                <th>Teacher</th>
                <th>Month</th>
                <th>Basic Salary</th>
                <th>Allowances</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r, i) => (
                <tr key={r.id ?? i}>
                  <td>
                    <div className="ap-name-cell">
                      <div className="ap-avatar ap-avatar--amber">
                        {(r.teacherName ?? "?")
                          .split(" ")
                          .map((w: string) => w[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2)}
                      </div>
                      <span>{r.teacherName}</span>
                    </div>
                  </td>
                  <td className="ap-muted">{r.month ?? "—"}</td>
                  <td>{fmt(r.baseSalary)}</td>
                  <td>{fmt(r.allowance)}</td>
                  <td><strong>{fmt(r.total)}</strong></td>
                  <td>
                    <span className={`ap-badge ${r.status === "paid" ? "ap-badge--green" : "ap-badge--amber"}`}>
                      {r.status === "paid" ? "Paid" : "Pending"}
                    </span>
                  </td>
                  <td>
                    <button className="ap-btn ap-btn--sm" onClick={() => openEdit(r)}>
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ── Create / Edit Modal ── */}
      {(modal === "create" || modal === "edit") && (
        <div className="ap-overlay">
          <div className="ap-modal">
            <h3 className="ap-modal-title">
              {modal === "create" ? "Set Salary" : `Edit — ${selected?.teacherName}`}
            </h3>

            {modal === "create" && (
              <div className="ap-form-group">
                <label className="ap-label">Teacher *</label>
                <select
                  className="ap-input"
                  value={form.teacherId}
                  onChange={(e) => setForm((f) => ({ ...f, teacherId: e.target.value }))}
                >
                  <option value="">— Select teacher —</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {`${t.firstName} ${t.lastName}`.trim() || t.email}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="ap-form-row">
              <div className="ap-form-group" style={{ flex: 1 }}>
                <label className="ap-label">Basic Salary (₹) *</label>
                <input
                  type="number"
                  className="ap-input"
                  placeholder="e.g. 44000"
                  value={form.baseSalary}
                  onChange={(e) => setForm((f) => ({ ...f, baseSalary: e.target.value }))}
                />
              </div>
              <div className="ap-form-group" style={{ flex: 1 }}>
                <label className="ap-label">Allowance (₹)</label>
                <input
                  type="number"
                  className="ap-input"
                  placeholder="e.g. 11000"
                  value={form.allowance}
                  onChange={(e) => setForm((f) => ({ ...f, allowance: e.target.value }))}
                />
              </div>
            </div>

            {/* Live total preview */}
            {(form.baseSalary || form.allowance) && (
              <div className="ap-total-preview">
                <span className="ap-info-label">Total</span>
                <strong>{fmt((Number(form.baseSalary) || 0) + (Number(form.allowance) || 0))}</strong>
              </div>
            )}

            <div className="ap-form-group">
              <label className="ap-label">Month (optional)</label>
              <input
                type="month"
                className="ap-input"
                value={form.month}
                onChange={(e) => setForm((f) => ({ ...f, month: e.target.value }))}
              />
            </div>

            <div className="ap-modal-footer">
              <button className="ap-btn" onClick={() => setModal(null)}>Cancel</button>
              <button
                className="ap-btn ap-btn--primary"
                onClick={modal === "create" ? handleCreate : handleUpdate}
                disabled={saving}
              >
                {saving ? "Saving…" : modal === "create" ? "Create" : "Update"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Salary;