import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginApi } from "../services/authApi";
import { jwtDecode } from "jwt-decode";
import OTPModal from "../components/Auth/OTPModal";
import "./Landing.css";

interface JwtPayload {
  role: string;
  email: string;
  id: string;
  exp: number;
}

const Landing = () => {
  const navigate = useNavigate();
  const [activeRole, setActiveRole] = useState("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showOtp, setShowOtp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const roles = ["Admin", "Teacher", "Student"];

  const handleLogin = async () => {
    if (!email || !password) {
      alert("Please fill all fields");
      return;
    }

    try {
      const res = await loginApi({ email, password, role: activeRole });
      const token = res.data.token;
      localStorage.setItem("token", token);

      const decoded = jwtDecode<JwtPayload>(token);
      if (decoded.role === "admin") navigate("/admin/dashboard");
      else if (decoded.role === "teacher") navigate("/teacher/dashboard");
      else if (decoded.role === "student") navigate("/student/dashboard");

    } catch (err: any) {
      const message = err?.response?.data?.error || "";
      if (message === "email not verified. OTP sent to your email") {
        setShowOtp(true);
      } else {
        alert(message || "Login failed");
      }
    }
  };

  return (
    <div className="landing-container">
      <div className="landing-card">
        <h1 className="landing-title">Welcome back</h1>
        <p className="landing-subtitle">Sign in to your account to continue</p>

        {/* Role tabs */}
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

        {/* Email */}
        <div className="field-group">
          <label className="field-label">EMAIL ADDRESS</label>
          <input
            type="email"
            className="field-input"
            placeholder="you@school.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {/* Password */}
        <div className="field-group">
          <label className="field-label">
            <span>PASSWORD</span>
            <button
              className="toggle-password"
              onClick={() => setShowPassword(!showPassword)}
              type="button"
            >
              {showPassword ? (
                <svg className="eye-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 4.411m0 0L21 21" />
                </svg>
              ) : (
                <svg className="eye-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
              {showPassword ? "Hide" : "Show"}
            </button>
          </label>
          <input
            type={showPassword ? "text" : "password"}
            className="field-input"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button className="login-btn" onClick={handleLogin}>
          Sign In
        </button>

        {/* Show register link only for student and teacher */}
        {activeRole !== "admin" && (
          <p className="register-link">
            Don't have an account?{" "}
            <a href="#" onClick={() => navigate(`/${activeRole}/register`)}>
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