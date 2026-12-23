import type { UserRole } from "@/lib/auth";
export interface MenuItem {
  label: string;
  href: string;
  icon: string;
  description?: string;
}
export interface MenuSection {
  title: string;
  items: MenuItem[];
}
const patientMenu: MenuSection[] = [
  {
    title: "MY HEALTH",
    items: [
      { label: "My Dashboard", href: "/dashboard/patient", icon: "layout-dashboard" },
      { label: "My Appointments", href: "/dashboard/patient/appointments", icon: "calendar-days" },
      { label: "Health Records", href: "/dashboard/patient/records", icon: "file-heart" },
      { label: "Family Members", href: "/dashboard/patient/family", icon: "users" },
      { label: "Payment History", href: "/dashboard/patient/payments", icon: "wallet" },
    ],
  },
  {
    title: "ACCOUNT",
    items: [
      { label: "My Profile", href: "/dashboard/patient/profile", icon: "user-round" },
      { label: "Notifications", href: "/dashboard/patient/notifications", icon: "bell" },
      { label: "Account Settings", href: "/dashboard/patient/settings", icon: "settings" },
    ],
  },
];
const doctorMenu: MenuSection[] = [
  {
    title: "PRACTICE",
    items: [
      { label: "My Dashboard", href: "/dashboard/doctor", icon: "layout-dashboard" },
      { label: "Appointments", href: "/dashboard/doctor/appointments", icon: "calendar-days" },
      { label: "My Patients", href: "/dashboard/doctor/patients", icon: "users" },
      { label: "Schedule & Availability", href: "/dashboard/doctor/schedule", icon: "clock" },
      { label: "Clinic Management", href: "/dashboard/doctor/clinic", icon: "hospital" },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { label: "Professional Profile", href: "/dashboard/doctor/profile", icon: "user-round" },
      { label: "Consultation Fees", href: "/dashboard/doctor/fees", icon: "badge-dollar-sign" },
      { label: "Earnings & Transactions", href: "/dashboard/doctor/earnings", icon: "wallet" },
      { label: "Patient Reviews", href: "/dashboard/doctor/reviews", icon: "star" },
      { label: "Account Settings", href: "/dashboard/doctor/settings", icon: "settings" },
    ],
  },
];
const adminMenu: MenuSection[] = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Admin Dashboard", href: "/dashboard/admin", icon: "layout-dashboard" },
      { label: "Reports & Analytics", href: "/dashboard/admin/reports", icon: "chart-no-axes-combined" },
    ],
  },
  {
    title: "PLATFORM MANAGEMENT",
    items: [
      { label: "User Management", href: "/dashboard/admin/users", icon: "users" },
      { label: "Doctor Management", href: "/dashboard/admin/doctors", icon: "stethoscope" },
      { label: "Clinic Management", href: "/dashboard/admin/clinics", icon: "hospital" },
      { label: "Appointments", href: "/dashboard/admin/appointments", icon: "calendar-days" },
      { label: "Departments", href: "/dashboard/admin/departments", icon: "panels-top-left" },
      { label: "Payments & Transactions", href: "/dashboard/admin/payments", icon: "wallet" },
      { label: "Reviews & Moderation", href: "/dashboard/admin/reviews", icon: "message-square" },
    ],
  },
  {
    title: "SYSTEM",
    items: [
      { label: "Support Tickets", href: "/dashboard/admin/support", icon: "life-buoy" },
      { label: "Roles & Permissions", href: "/dashboard/admin/permissions", icon: "shield-check" },
      { label: "Activity Logs", href: "/dashboard/admin/activity", icon: "activity" },
      { label: "System Settings", href: "/dashboard/admin/settings", icon: "settings" },
    ],
  },
];
export function getRoleMenu(role: UserRole): MenuSection[] {
  switch (role) {
    case "admin":
      return adminMenu;
    case "doctor":
      return doctorMenu;
    case "patient":
    default:
      return patientMenu;
  }
}
export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case "admin":
      return "Administrator";
    case "doctor":
      return "Doctor / Operator";
    case "patient":
    default:
      return "Patient";
  }
}
