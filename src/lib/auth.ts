const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
export type UserRole = "patient" | "doctor" | "admin";
export type UserGender =
  | "Male"
  | "Female"
  | "Other"
  | "Prefer not to say"
  | "";
export const extraKeys = ["division", "district", "upazila", "postCode", "nid", "maritalStatus", "bio", "blood", "body", "allergy", "chronic", "emergency"] as const;
export type ExtraProfile = Partial<Record<(typeof extraKeys)[number], string>>;
export const extraFrom = (source: ExtraProfile | null) =>
  Object.fromEntries(extraKeys.map((k) => [k, source?.[k]?.trim() || ""])) as Required<ExtraProfile>;
export interface AuthUser extends ExtraProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  profileImage?: string;
  phone?: string;
  dob?: string;
  gender?: UserGender;
  occupation?: string;
  address?: string;
  isVerified?: boolean;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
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
export interface UpdateProfileData extends ExtraProfile {
  currentPassword?: string;
  name: string;
  email: string;
  phone?: string;
  dob?: string;
  gender?: UserGender;
  occupation?: string;
  address?: string;
  profileImage?: string;
}
export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}
async function authRequest<T>(
  endpoint: string,
  method: "GET" | "POST" | "PUT",
  data?: object,
  token?: string
): Promise<T> {
  const response = await fetch(`${API_URL}/api/auth${endpoint}`, {
    method,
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
export async function registerUser(data: RegisterData): Promise<AuthResponse> {
  const result = await authRequest<AuthResponse>("/register", "POST", data);
  if (result.token) {
    localStorage.setItem("solvmed_token", result.token);
  }
  return result;
}
export async function loginUser(data: LoginData): Promise<AuthResponse> {
  const result = await authRequest<AuthResponse>("/login", "POST", data);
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
  return authRequest<AuthResponse>("/me", "GET", undefined, token);
}
export async function updateCurrentUser(
  data: UpdateProfileData
): Promise<AuthResponse> {
  const token = localStorage.getItem("solvmed_token");
  if (!token) {
    throw new Error("You are not logged in.");
  }
  return authRequest<AuthResponse>("/me", "PUT", data, token);
}
export async function changeCurrentPassword(
  data: ChangePasswordData
): Promise<AuthResponse> {
  const token = localStorage.getItem("solvmed_token");
  if (!token) {
    throw new Error("You are not logged in.");
  }
  return authRequest<AuthResponse>("/change-password", "POST", data, token);
}
export async function deactivateCurrentAccount(
  currentPassword: string
): Promise<AuthResponse> {
  const token = localStorage.getItem("solvmed_token");
  if (!token) {
    throw new Error("You are not logged in.");
  }
  return authRequest<AuthResponse>(
    "/deactivate",
    "POST",
    { currentPassword },
    token
  );
}
export function logoutUser(): void {
  if (typeof window !== "undefined" && localStorage.getItem("solvmed_token")) {
    fetch((process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$|\/$/, "") + "/api/logs/logout", { method: "POST", keepalive: true, headers: { Authorization: "Bearer " + localStorage.getItem("solvmed_token") } }).catch(() => {});
  }
  if (typeof window !== "undefined" && localStorage.getItem("solvmed_token")) {
    sessionStorage.setItem("solvmed_logged_out", "1");
    window.dispatchEvent(new Event("solvmed-logout"));
  }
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

