const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
export type UserRole = "patient" | "doctor" | "admin";
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  profileImage?: string;
}
export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: AuthUser;
}
interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: "patient" | "doctor";
  profileImage?: string;
}
interface LoginData {
  email: string;
  password: string;
}
async function authRequest<T>(
  endpoint: string,
  data?: object,
  token?: string
): Promise<T> {
  const response = await fetch(`${API_URL}/api/auth${endpoint}`, {
    method: data ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(data ? { body: JSON.stringify(data) } : {}),
    cache: "no-store",
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || "Something went wrong.");
  }
  return result as T;
}
export async function registerUser(
  data: RegisterData
): Promise<AuthResponse> {
  const result = await authRequest<AuthResponse>("/register", data);
  if (result.token) {
    localStorage.setItem("solvmed_token", result.token);
  }
  return result;
}
export async function loginUser(
  data: LoginData
): Promise<AuthResponse> {
  const result = await authRequest<AuthResponse>("/login", data);
  if (result.token) {
    localStorage.setItem("solvmed_token", result.token);
  }
  return result;
}
export async function getCurrentUser(): Promise<AuthResponse> {
  const token = localStorage.getItem("solvmed_token");
  if (!token) {
    throw new Error("You are not logged in.");
  }
  return authRequest<AuthResponse>("/me", undefined, token);
}
export function logoutUser(): void {
  localStorage.removeItem("solvmed_token");
}
export function getDashboardPath(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/dashboard/admin";
    case "doctor":
      return "/dashboard/doctor";
    case "patient":
    default:
      return "/dashboard/patient";
  }
}
