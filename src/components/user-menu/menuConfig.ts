import type { UserRole } from "@/lib/auth";
export interface MenuItem {
  label: string;
  href: string;
  icon: string;
  description?: string;
  badge?: string;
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
      { label: "My Profile", href: "/dashboard/patient/profile", icon: "user-round" },
      { label: "My Appointments", href: "/dashboard/patient/appointments", icon: "calendar-days" },
      { label: "Prescriptions", href: "/dashboard/patient/prescriptions", icon: "file-heart" },
      { label: "Health Records", href: "/dashboard/patient/records", icon: "file-heart" },
      { label: "Family Members", href: "/dashboard/patient/family", icon: "users" },
      { label: "Make Payment", href: "/dashboard/patient/checkout", icon: "wallet" },
      { label: "Payment History", href: "/dashboard/patient/payments", icon: "wallet" },
    { label: "Health Packages", href: "/health-packages", icon: "wallet" },
    ],
  },
  {
    title: "ACCOUNT",
    items: [
      { label: "Notifications", href: "/dashboard/patient/notifications", icon: "bell" },
      { label: "Help & Complaints", href: "/contact", icon: "life-buoy" },
      { label: "Account Settings", href: "/dashboard/patient/settings", icon: "settings" },
    ],
  },
];
const doctorMenu: MenuSection[] = [
  {
    title: "PRACTICE",
    items: [
      { label: "My Dashboard", href: "/dashboard/doctor", icon: "layout-dashboard" },
      { label: "My Profile", href: "/dashboard/doctor/profile", icon: "user-round" },
      { label: "Appointments", href: "/dashboard/doctor/appointments", icon: "calendar-days" },
      { label: "Prescriptions", href: "/dashboard/doctor/prescriptions", icon: "file-heart" },
      { label: "My Patients", href: "/dashboard/doctor/patients", icon: "users" },
      { label: "Schedule & Availability", href: "/dashboard/doctor/slots", icon: "clock" },
      { label: "Clinic Management", href: "/dashboard/doctor/clinic", icon: "hospital" },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { label: "Analytics", href: "/dashboard/doctor/analytics", icon: "chart-no-axes-combined" },
      { label: "Consultation Fees", href: "/dashboard/doctor/fees", icon: "badge-dollar-sign" },
      { label: "Earnings & Transactions", href: "/dashboard/doctor/earnings", icon: "wallet" },
      { label: "Patient Reviews", href: "/dashboard/doctor/reviews", icon: "star" },
      { label: "Help & Complaints", href: "/contact", icon: "life-buoy" },
      { label: "Account Settings", href: "/dashboard/doctor/settings", icon: "settings" },
    ],
  },
];
const adminMenu: MenuSection[] = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Admin Dashboard", href: "/dashboard/admin", icon: "layout-dashboard" },
      { label: "My Profile", href: "/dashboard/admin/profile", icon: "user-round" },
      { label: "Reports & Analytics", href: "/dashboard/admin/reports", icon: "chart-no-axes-combined" },
      { label: "Platform Revenue & Payouts", href: "/dashboard/admin/payments", icon: "wallet" },
    ],
  },
  {
    title: "PLATFORM MANAGEMENT",
    items: [
      { label: "User Management", href: "/dashboard/admin/users", icon: "users", description: "Patients & Operators" },
      { label: "Doctor Management", href: "/dashboard/admin/doctors", icon: "stethoscope" },
      { label: "Clinic Management", href: "/dashboard/admin/clinics", icon: "hospital" },
      { label: "Appointment Logs", href: "/dashboard/admin/appointments", icon: "calendar-days" },
      { label: "Departments & Specialties", href: "/dashboard/admin/departments", icon: "panels-top-left" },
    ],
  },
  {
    title: "SYSTEM & SUPPORT",
    items: [
      { label: "Support Tickets", href: "/dashboard/admin/support", icon: "life-buoy" },
      { label: "System Logs & Audit", href: "/dashboard/admin/activity", icon: "activity" },
      { label: "Settings", href: "/dashboard/admin/settings", icon: "settings" },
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