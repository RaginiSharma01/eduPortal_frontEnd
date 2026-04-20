import { jwtDecode } from "jwt-decode";
import { Navigate } from "react-router-dom";

interface JwtPayload {
  role: string;
  email: string;
  id: string;
  exp: number;
}

interface Props {
  children: React.ReactNode;
  allowedRole: string;
}

const ProtectedRoute = ({ children, allowedRole }: Props) => {
  const token = localStorage.getItem("token");

  // No token → redirect to login
  if (!token) {
    return <Navigate to="/" replace />;
  }

  try {
    const decoded = jwtDecode<JwtPayload>(token);

    // Token expired
    if (decoded.exp * 1000 < Date.now()) {
      localStorage.removeItem("token");
      return <Navigate to="/" replace />;
    }

    // Wrong role → redirect to their correct dashboard
    if (decoded.role !== allowedRole) {
      return <Navigate to={`/${decoded.role}/dashboard`} replace />;
    }

    return <>{children}</>;

  } catch {
    // Invalid token
    localStorage.removeItem("token");
    return <Navigate to="/" replace />;
  }
};

export default ProtectedRoute;