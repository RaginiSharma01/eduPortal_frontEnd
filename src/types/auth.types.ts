// Shape of the login API response
export interface LoginResponse {
  token: string;
  role: "admin" | "teacher" | "student";
  userId: string;         // used by TeacherDashboard to POST { teacherId }
  firstName: string;
  lastName: string;
  email: string;
}

// What gets persisted to localStorage after login
export interface StoredAuth {
  token: string;
  role: "admin" | "teacher" | "student";
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
}

// localStorage keys — import these everywhere so the key is never mistyped
export const AUTH_KEYS = {
  token:     "token",
  role:      "role",
  userId:    "userId",
  firstName: "firstName",
  lastName:  "lastName",
  email:     "email",
} as const;

// Helper: save all auth fields after login
export function saveAuth(data: StoredAuth) {
  localStorage.setItem(AUTH_KEYS.token,     data.token);
  localStorage.setItem(AUTH_KEYS.role,      data.role);
  localStorage.setItem(AUTH_KEYS.userId,    data.userId);
  localStorage.setItem(AUTH_KEYS.firstName, data.firstName);
  localStorage.setItem(AUTH_KEYS.lastName,  data.lastName);
  localStorage.setItem(AUTH_KEYS.email,     data.email);
}

// Helper: clear everything on logout
export function clearAuth() {
  Object.values(AUTH_KEYS).forEach((k) => localStorage.removeItem(k));
}

// Helper: get the stored role
export function getStoredRole(): StoredAuth["role"] | null {
  return localStorage.getItem(AUTH_KEYS.role) as StoredAuth["role"] | null;
}