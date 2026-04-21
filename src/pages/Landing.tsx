import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginApi } from "../services/authApi";
import { jwtDecode } from "jwt-decode";
import OTPModal from "../components/Auth/OTPModal";
import toast from "react-hot-toast";
import "./Landing.css";

interface JwtPayload {
  role: string;
  email: string;
  empId: string;
  exp: number;
}

const Landing = () => {
  const navigate = useNavigate();

  const [activeRole, setActiveRole] = useState("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showOtp, setShowOtp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const roles = ["Admin", "Teacher", "Student"];

  const handleLogin = async () => {
    setError("");

    if (!email || !password) {
      setError("Please enter the proper credentials");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    try {
      const res = await loginApi({ email, password, role: activeRole });
      const token = res.data.token;

      // ✅ token is defined here — safe to decode and store
      const decoded = jwtDecode<JwtPayload>(token);
      console.log("Decode JWt:",decoded);
      localStorage.setItem("token", token);
      localStorage.setItem("userId", decoded.empId);
      localStorage.setItem("role", decoded.role);

      toast.success("Login successful 🎉");

      if (decoded.role === "admin") navigate("/admin/dashboard");
      else if (decoded.role === "teacher") navigate("/teacher/dashboard");
      else if (decoded.role === "student") navigate("/student/dashboard");

    } catch (err: any) {
      const message = err?.response?.data?.error || "";

      if (message === "email not verified. OTP sent to your email") {
        toast("OTP sent to your email 📩");
        setShowOtp(true);
      } else {
        toast.error(message || "Login failed");
      }
    }
  };

  return (
    <div className="landing-container">
      <div className="landing-card">
        <h1 className="landing-title">Welcome back</h1>
        <p className="landing-subtitle">Sign in to your account to continue</p>

        {error && <p className="error-text">{error}</p>}

        <div className="role-tabs">
          {roles.map((role) => (
            <button
              key={role}
              className={`role-tab ${activeRole === role.toLowerCase() ? "role-tab-active" : ""}`}
              onClick={() => setActiveRole(role.toLowerCase())}
            >
              {role}
            </button>
          ))}
        </div>

        <div className="field-group">
          <label className="field-label">EMAIL ADDRESS</label>
          <input
            type="email"
            className="field-input"
            placeholder="you@school.edu"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(""); }}
          />
        </div>

        <div className="field-group">
          <label className="field-label">
            <span>PASSWORD</span>
            <button
              className="toggle-password"
              onClick={() => setShowPassword(!showPassword)}
              type="button"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </label>
          <input
            type={showPassword ? "text" : "password"}
            className="field-input"
            placeholder="••••••••"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(""); }}
          />
        </div>

        <button className="login-btn" onClick={handleLogin}>
          Sign In
        </button>

        {activeRole !== "admin" && (
          <p className="register-link">
            Don't have an account?{" "}
            <a href="#" onClick={(e) => { e.preventDefault(); navigate(`/${activeRole}/register`); }}>
              Sign up
            </a>
          </p>
        )}
      </div>

      {showOtp && <OTPModal email={email} onClose={() => setShowOtp(false)} />}
    </div>
  );
};

export default Landing;