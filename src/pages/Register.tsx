import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { signupApi } from "../services/authApi";
import OTPModal from "../components/Auth/OTPModal";
import "./Register.css";

const Register = () => {
  const navigate = useNavigate();
  const [showOtp, setShowOtp] = useState(false);
  const [error, setError] = useState("");
  const [userType, setUserType] = useState<"student" | "teacher">("student");

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    age: "",
    dob: "",
    address: "",
    password: "",
    qualification: "",
    subjectsTeaching: "",
    fatherName: "",
    motherName: "",
    guardianName: "",
    occupation: "",
    height: "",
    weight: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleDobChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dob = e.target.value;
    const birthDate = new Date(dob);
    const today = new Date();

    if (birthDate > today) {
      setError("Date of birth cannot be in the future");
      return;
    }

    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    if (age > 120) {
      setError("Please enter a valid date of birth");
      return;
    }

    setError("");
    setForm({ ...form, dob, age: age.toString() });
  };

  const validateForm = () => {
    if (!form.firstName) { setError("First name is required"); return false; }
    if (!form.lastName) { setError("Last name is required"); return false; }
    if (!form.email) { setError("Email is required"); return false; }
    if (!form.phone) { setError("Phone number is required"); return false; }
    if (!form.dob) { setError("Date of birth is required"); return false; }
    if (new Date(form.dob) > new Date()) { setError("Date of birth cannot be in the future"); return false; }
    if (!form.address) { setError("Address is required"); return false; }
    if (!form.password) { setError("Password is required"); return false; }
    if (form.password.length < 8) { setError("Password must be at least 8 characters"); return false; }

    if (userType === "student") {
      if (!form.fatherName) { setError("Father's name is required"); return false; }
      if (!form.motherName) { setError("Mother's name is required"); return false; }
      // ✅ Bug 2 fixed: guardianName is optional ("if applicable"), removed from validation
      if (!form.occupation) { setError("Parent occupation is required"); return false; }
      if (!form.height) { setError("Height is required"); return false; }
      if (!form.weight) { setError("Weight is required"); return false; }
    }

    if (userType === "teacher") {
      if (!form.qualification) { setError("Qualification is required"); return false; }
      if (!form.subjectsTeaching) { setError("Subjects teaching is required"); return false; }
    }

    setError("");
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      let payload: any = {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        age: form.age ? parseInt(form.age) : undefined,
        dob: form.dob,
        address: form.address,
        password: form.password,
      };

      if (userType === "student") {
        payload.fatherName = form.fatherName;
        payload.motherName = form.motherName;
        // ✅ Only include guardianName if filled in
        if (form.guardianName) payload.guardianName = form.guardianName;
        payload.occupation = form.occupation;
        payload.height = form.height ? parseInt(form.height) : undefined;
        payload.weight = form.weight ? parseInt(form.weight) : undefined;
      }

      if (userType === "teacher") {
        payload.qualification = form.qualification;
        payload.subjectsTeaching = form.subjectsTeaching;
      }

      // ✅ Bug 4 fixed: only strip null/undefined/empty string, not 0
      Object.keys(payload).forEach((key) => {
        const val = payload[key];
        if (val === undefined || val === null || val === "" || (typeof val === "number" && isNaN(val))) {
          delete payload[key];
        }
      });

      await signupApi(userType, payload);
      toast.success("Account created! Verify your email 📩");
      setShowOtp(true);
    } catch (error) {
      toast.error("Registration failed");
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <h2 className="register-title">Create account</h2>
        <p className="register-subtitle">
          Fill in your details — your email will be verified before you can login
        </p>

        {/* ✅ Show inline error */}
        {error && <p className="error-text">{error}</p>}

        <div className="role-tabs">
          <button
            className={`tab-btn ${userType === "teacher" ? "active" : ""}`}
            onClick={() => setUserType("teacher")}
          >
            Teacher
          </button>
          <button
            className={`tab-btn ${userType === "student" ? "active" : ""}`}
            onClick={() => setUserType("student")}
          >
            Student
          </button>
        </div>

        <div className="form-row">
          <input name="firstName" className="register-input" placeholder="First Name" value={form.firstName} onChange={handleChange} />
          <input name="lastName" className="register-input" placeholder="Last Name" value={form.lastName} onChange={handleChange} />
        </div>

        <input name="email" type="email" className="register-input" placeholder="Email" value={form.email} onChange={handleChange} />
        <input name="phone" className="register-input" placeholder="Phone" value={form.phone} onChange={handleChange} />

        <div className="form-row">
          <input name="age" className="register-input" placeholder="Age" value={form.age} readOnly />
          {/* ✅ Bug 1 fixed: added name="dob" */}
          <input name="dob" type="date" className="register-input" onChange={handleDobChange} />
        </div>

        <input name="address" className="register-input" placeholder="Full address" value={form.address} onChange={handleChange} />

        {userType === "student" && (
          <>
            <div className="form-row">
              <input name="fatherName" className="register-input" placeholder="Father's name" value={form.fatherName} onChange={handleChange} />
              <input name="motherName" className="register-input" placeholder="Mother's name" value={form.motherName} onChange={handleChange} />
            </div>

            <input name="guardianName" className="register-input" placeholder="Guardian name (if applicable)" value={form.guardianName} onChange={handleChange} />

            {/* ✅ Bug 3 fixed: added mb class to last form-row before password */}
            <div className="form-row form-row-mb">
              <input name="occupation" className="register-input" placeholder="Parent occupation" value={form.occupation} onChange={handleChange} />
              <input name="height" type="number" className="register-input" placeholder="Height (cm)" value={form.height} onChange={handleChange} />
              <input name="weight" type="number" className="register-input" placeholder="Weight (kg)" value={form.weight} onChange={handleChange} />
            </div>
          </>
        )}

        {userType === "teacher" && (
          <>
            <input name="qualification" className="register-input" placeholder="Qualification" value={form.qualification} onChange={handleChange} />
            <input name="subjectsTeaching" className="register-input" placeholder="Subjects teaching" value={form.subjectsTeaching} onChange={handleChange} />
          </>
        )}

        <input name="password" type="password" className="register-input" placeholder="Password" value={form.password} onChange={handleChange} />

        <button className="register-btn" onClick={handleSubmit}>
          Create Account & Verify Email
        </button>

        <p className="login-link">
          Already have an account?{" "}
          <a href="#" onClick={(e) => { e.preventDefault(); navigate(`/${userType}/login`); }}>
            Sign in
          </a>
        </p>
      </div>

      {showOtp && <OTPModal email={form.email} onClose={() => setShowOtp(false)} />}
    </div>
  );
};

export default Register;