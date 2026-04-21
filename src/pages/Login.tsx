import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { loginApi } from "../services/authApi";
import { jwtDecode } from "jwt-decode";
import OTPModal from "../components/Auth/OTPModal";
import toast from "react-hot-toast"; // ✅ added
import "./Login.css";

interface JwtPayload {
  role: string;
  email: string;
  empId: string;
  exp: number;
}

const Login = () => {
  const { role } = useParams();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showOtp, setShowOtp] = useState(false);
  const [error, setError] = useState(""); // ✅ inline error

  const handleLogin = async () => {
    setError(""); // reset

    // ✅ Inline validations
    if (!email || !password) {
      setError("All fields are required");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    try {
      const res = await loginApi({ email, password, role });
      const token = res.data.token;
      localStorage.setItem("token", token);

      const decoded = jwtDecode<JwtPayload>(token);

      toast.success("Login successful "); // ✅ toast instead of alert

      if (decoded.role === "admin") navigate("/admin/dashboard");
      else if (decoded.role === "teacher") navigate("/teacher/dashboard");
      else if (decoded.role === "student") navigate("/student/dashboard");

    } catch (err: any) {
      const message = err?.response?.data?.error || "";

      if (message === "email not verified. OTP sent to your email") {
        toast("OTP sent to your email 📩");
        setShowOtp(true);
      } else {
        toast.error(message || "Login failed"); // ✅ API error via toast
      }
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 className="login-title">Welcome back</h2>
        <p className="login-subtitle">Sign in to your account</p>

        {/* ✅ Inline error */}
        {error && <p className="error-text">{error}</p>}

        <input
          type="email"
          className="login-input"
          placeholder="Email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError(""); // clear on typing
          }}
        />

        <input
          type="password"
          className="login-input"
          placeholder="Password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError(""); // clear on typing
          }}
        />

        <button className="login-btn" onClick={handleLogin}>
          Sign In
        </button>

        {role !== "admin" && (
          <p className="register-link">
            Don't have an account?{" "}
           <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                navigate(`/${role}/register`);
              }}
            >
              Register
                </a>
          </p>
        )}
      </div>

      {showOtp && (
        <OTPModal email={email} onClose={() => setShowOtp(false)} />
      )}
    </div>
  );
};

export default Login;