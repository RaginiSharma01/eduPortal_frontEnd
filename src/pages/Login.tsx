import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { loginApi } from "../services/authApi";
import { jwtDecode } from "jwt-decode";
import OTPModal from "../components/Auth/OTPModal";
import "./Login.css";

interface JwtPayload {
  role: string;
  email: string;
  id: string;
  exp: number;
}

const Login = () => {
  const { role } = useParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showOtp, setShowOtp] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      alert("Please fill all fields");
      return;
    }

    try {
      const res = await loginApi({ email, password, role });
      const token = res.data.token;
      localStorage.setItem("token", token);

      // Decode and redirect based on role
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
    <div className="login-container">
      <div className="login-card">
        <h2 className="login-title">Welcome back</h2>
        <p className="login-subtitle">Sign in to your account</p>

        <input
          type="email"
          className="login-input"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          className="login-input"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className="login-btn" onClick={handleLogin}>
          Sign In
        </button>

        {role !== "admin" && (
          <p className="register-link">
            Don't have an account?{" "}
            <a href="#" onClick={() => navigate(`/${role}/register`)}>Register</a>
          </p>
        )}
      </div>

      {showOtp && <OTPModal email={email} onClose={() => setShowOtp(false)} />}
    </div>
  );
};

export default Login;