"use client";
import { useEffect, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { notifyProfilePhotoChange } from "@/lib/profilePhoto";
import { createFaceFocusedProfileImage } from "@/lib/faceCrop";
import {
  Activity,
  AlertTriangle,
  CalendarDays,
  Camera,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Download,
  FileBarChart,
  KeyRound,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Save,
  ShieldCheck,
  Stethoscope,
  Trash2,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  changeCurrentPassword,
  deactivateCurrentAccount,
  getCurrentUser,
  getDashboardPath,
  logoutUser,
  updateCurrentUser,
  extraFrom,
  type ExtraProfile,
  type AuthUser,
  type UserGender,
  type UserRole,
} from "@/lib/auth";
import { prettyName } from "@/lib/displayName";
import MedicalInfo from "./MedicalInfo";
type LocalData = Record<string, string>;
type ProfileForm = Required<ExtraProfile> & {
  name: string;
  email: string;
  phone: string;
  dob: string;
  gender: UserGender;
  occupation: string;
  address: string;
};
const personalFields = [
  ["phone", "Phone Number"],
  ["dob", "Date of Birth"],
  ["gender", "Gender"],
  ["occupation", "Occupation"],
  ["address", "Full Address"],
] as const;
const adminLinks = [
  {
    label: "Manage Users",
    description: "User accounts and access",
    href: "/dashboard/admin/users",
    icon: Users,
  },
  {
    label: "Doctors",
    description: "Doctor management",
    href: "/dashboard/admin/doctors",
    icon: Stethoscope,
  },
  {
    label: "Appointments",
    description: "Appointment overview",
    href: "/dashboard/admin/appointments",
    icon: CalendarDays,
  },
  {
    label: "Payments",
    description: "Payment management",
    href: "/dashboard/admin/payments",
    icon: CreditCard,
  },
  {
    label: "Reports",
    description: "Platform reports",
    href: "/dashboard/admin/reports",
    icon: FileBarChart,
  },
  {
    label: "Activity",
    description: "Admin activity section",
    href: "/dashboard/admin/activity",
    icon: Activity,
  },
];
const card =
  "rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.035)] sm:p-6";
const input =
  "mt-2 min-h-[45px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[13px] font-medium text-[#0A2D4D] outline-none transition placeholder:font-normal placeholder:text-slate-400 disabled:cursor-not-allowed disabled:opacity-80 enabled:border-sky-200 enabled:bg-white focus:border-[#0B84C6] focus:ring-4 focus:ring-[#0B84C6]/10";
const labelClass = "block text-[12px] font-semibold text-slate-600";
function formatDate(value?: string) {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
export default function ProfileView({ role }: { role: UserRole }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [data, setData] = useState<LocalData>({});
  const [profile, setProfile] = useState<ProfileForm>({
    name: "",
    email: "",
    phone: "",
    dob: "",
    gender: "",
    occupation: "",
    address: "",
    ...extraFrom(null),
  });
  const [edit, setEdit] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [deactivating, setDeactivating] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [deactivatePassword, setDeactivatePassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [deactivateMessage, setDeactivateMessage] = useState("");
  const [note, setNote] = useState("");
  const [ask, setAsk] = useState<"logout" | "deactivate" | null>(null);
  const [emailPassword, setEmailPassword] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then(({ user: currentUser }) => {
        if (!currentUser) {
          router.replace("/login");
          return;
        }
        if (currentUser.role !== role) {
          router.replace(getDashboardPath(currentUser.role));
          return;
        }
        if (!active) return;
        setUser(currentUser);
        setProfile({
          name: currentUser.name || "",
          email: currentUser.email || "",
          phone: currentUser.phone || "",
          dob: currentUser.dob || "",
          gender: currentUser.gender || "",
          occupation: currentUser.occupation || "",
          address: currentUser.address || "",
          ...extraFrom(currentUser),
        });
        try {
          const saved = localStorage.getItem(
            `solvmed_profile_${currentUser.email}`
          );
          setData(saved ? JSON.parse(saved) : {});
          const old = saved ? JSON.parse(saved) : {};
          setProfile((p) => ({
            ...p,
            blood: p.blood || old.blood || "",
            body: p.body || old.body || "",
            allergy: p.allergy || old.allergy || "",
            chronic: p.chronic || old.chronic || "",
            emergency: p.emergency || old.emergency || "",
          }));
        } catch {
          setData({});
        }
      })
      .catch(() => {
        router.replace("/login");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [role, router]);
  function saveLocalData(next: LocalData, email: string) {
    setData(next);
    localStorage.setItem(`solvmed_profile_${email}`, JSON.stringify(next));
    notifyProfilePhotoChange(email);
  }
  function updateField<K extends keyof ProfileForm>(
    key: K,
    value: ProfileForm[K]
  ) {
    setProfile((previous) => ({
      ...previous,
      [key]: value,
    }));
  }
  async function saveProfile() {
    if (!user || saving) return;
    const normalizedName = profile.name.trim();
    const normalizedEmail = profile.email.trim().toLowerCase();
    if (normalizedName.length < 2 || normalizedName.length > 100) {
      setNote("Name must contain 2 to 100 characters.");
      return;
    }
    if (
      normalizedEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      setNote("Please enter a valid email address.");
      return;
    }
    if (profile.phone.trim().length > 30) {
      setNote("Phone number must not exceed 30 characters.");
      return;
    }
    if (profile.occupation.trim().length > 100) {
      setNote("Occupation must not exceed 100 characters.");
      return;
    }
    if (profile.address.trim().length > 500) {
      setNote("Address must not exceed 500 characters.");
      return;
    }
    if (normalizedEmail !== user.email && !emailPassword) {
      setNote("Enter your current password to change email.");
      return;
    }
    if (profile.postCode && !/^\d{4}$/.test(profile.postCode.trim())) {
      setNote("Post code must be 4 digits.");
      return;
    }
    if (profile.nid && !/^(\d{10}|\d{13}|\d{17})$/.test(profile.nid.trim())) {
      setNote("NID must be 10, 13 or 17 digits.");
      return;
    }
    setSaving(true);
    setNote("");
    try {
      const result = await updateCurrentUser({
        name: normalizedName,
        email: normalizedEmail,
        phone: profile.phone.trim(),
        dob: profile.dob,
        gender: profile.gender,
        occupation: profile.occupation.trim(),
        address: profile.address.trim(),
        ...extraFrom(profile),
        currentPassword: emailPassword,
      });
      if (!result.user) {
        throw new Error("Updated account information was not returned.");
      }
      const oldEmail = user.email;
      const updatedUser = result.user;
      localStorage.setItem(
        `solvmed_profile_${updatedUser.email}`,
        JSON.stringify(data)
      );
      if (oldEmail !== updatedUser.email) {
        localStorage.removeItem(`solvmed_profile_${oldEmail}`);
      }
      setUser(updatedUser);
      setProfile({
        name: updatedUser.name || "",
        email: updatedUser.email || "",
        phone: updatedUser.phone || "",
        dob: updatedUser.dob || "",
        gender: updatedUser.gender || "",
        occupation: updatedUser.occupation || "",
        address: updatedUser.address || "",
          ...extraFrom(updatedUser),
      });
      setEdit(false);
      setNote("Your profile has been updated successfully.");
      window.location.reload();
    } catch (error) {
      setNote(
        error instanceof Error
          ? error.message
          : "Failed to update your profile."
      );
    } finally {
      setSaving(false);
    }
  }
  function cancelEdit() {
    if (!user) return;
    setProfile({
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      dob: user.dob || "",
      gender: user.gender || "",
      occupation: user.occupation || "",
      address: user.address || "",
          ...extraFrom(user),
    });
    setEdit(false);
    setNote("");
  }
  async function uploadPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !user || uploadingPhoto) return;
    if (!file.type.startsWith("image/") || file.size > 5_000_000) {
      setNote("Please choose an image under 5 MB.");
      return;
    }
    setUploadingPhoto(true);
    setNote("Detecting face and processing your photo...");
    try {
      const cropped = await createFaceFocusedProfileImage(file);
      const result = await updateCurrentUser({
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        dob: user.dob || "",
        gender: user.gender || "",
        occupation: user.occupation || "",
        address: user.address || "",
          ...extraFrom(user),
        profileImage: cropped.dataUrl,
      });
      if (!result.user) {
        throw new Error(result.message || "Failed to save profile photo.");
      }
      const updatedUser = result.user;
      setUser(updatedUser);
      saveLocalData(
        {
          ...data,
          photo: updatedUser.profileImage || cropped.dataUrl,
        },
        updatedUser.email
      );
      setNote(
        cropped.faceDetected
          ? "Face detected. Your profile photo has been saved successfully."
          : cropped.detectorAvailable
            ? "No clear face detected. Center-cropped photo saved successfully."
            : "Face detection unavailable. Center-cropped photo saved successfully."
      );
    } catch (error) {
      setNote(
        error instanceof Error
          ? error.message
          : "Unable to upload your profile photo."
      );
    } finally {
      setUploadingPhoto(false);
    }
  }
  async function handlePasswordChange() {
    if (changingPassword) return;
    setPasswordMessage("");
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordMessage("Please complete all password fields.");
      return;
    }
    if (newPassword.length < 6) {
      setPasswordMessage("New password must contain at least 6 characters.");
      return;
    }
    if (!/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword)) {
      setPasswordMessage(
        "Password must contain at least one uppercase and one lowercase letter."
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage("New password and confirmation do not match.");
      return;
    }
    if (currentPassword === newPassword) {
      setPasswordMessage("Choose a password different from your current one.");
      return;
    }
    setChangingPassword(true);
    try {
      const result = await changeCurrentPassword({
        currentPassword,
        newPassword,
      });
      setPasswordMessage(result.message || "Password updated successfully.");
      logoutUser();
      router.replace("/login");
    } catch (error) {
      setPasswordMessage(
        error instanceof Error ? error.message : "Password update failed."
      );
    } finally {
      setChangingPassword(false);
    }
  }
  async function handleDeactivate(confirmed?: unknown) {
    if (deactivating) return;
    setDeactivateMessage("");
    if (!deactivatePassword) {
      setDeactivateMessage("Enter your current password to continue.");
      return;
    }
    if (confirmed !== true) {
      setAsk("deactivate");
      return;
    }
    setAsk(null);
    setDeactivating(true);
    try {
      const result = await deactivateCurrentAccount(deactivatePassword);
      setDeactivateMessage(
        result.message || "Your account has been deactivated."
      );
      logoutUser();
      router.replace("/login");
    } catch (error) {
      setDeactivateMessage(
        error instanceof Error
          ? error.message
          : "Account deactivation failed."
      );
    } finally {
      setDeactivating(false);
    }
  }
  function handleLogout(confirmed?: unknown) {
    if (confirmed !== true) {
      setAsk("logout");
      return;
    }
    setAsk(null);
    toast.success("Logged out");
    logoutUser();
    router.replace("/login");
  }
  function downloadHealthId() {
    if (!user) return;
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 360;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.fillStyle = "#0A2D4D";
    context.fillRect(0, 0, 640, 360);
    context.fillStyle = "#ffffff";
    context.font = "bold 36px sans-serif";
    context.fillText("SolvMed Health ID", 40, 70);
    context.font = "24px sans-serif";
    [
      prettyName(user.name),
      user.email,
      `Blood group: ${profile.blood || "Not added"}`,
      `Emergency: ${profile.emergency.split("|").filter(Boolean).join(", ") || "Not added"}`,
    ].forEach((line, index) => {
      context.fillText(line, 40, 140 + index * 50, 560);
    });
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = "solvmed-health-id.png";
    link.click();
  }
  if (loading || !user) {
    return (
      <div className="flex min-h-[380px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#0B84C6]/20 border-t-[#0B84C6]" />
          <p className="mt-3 text-sm font-medium text-slate-500">
            Loading account information...
          </p>
        </div>
      </div>
    );
  }
  const displayName = prettyName(user.name);
  const photo = user.profileImage || data.photo;
  const isAdmin = role === "admin";
  return (
    <div className="space-y-6 pb-8 text-[#0A2D4D]">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[12px] font-medium text-slate-400">
            <span>Dashboard</span>
            <span>/</span>
            <span className="text-[#0B84C6]">My Profile</span>
          </div>
          <h1 className="text-[25px] font-bold tracking-tight sm:text-[30px]">
            {isAdmin ? "Account Control Center" : "My Profile"}
          </h1>
          <p className="mt-1.5 max-w-2xl text-[13px] leading-6 text-slate-500">
            {isAdmin
              ? "Manage your administrator identity, personal information and account security from one place."
              : "Manage your personal information and account preferences."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {edit ? (
            <>
              <button
                type="button"
                onClick={saveProfile}
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A2D4D] px-4 py-2.5 text-[12px] font-semibold text-white shadow-sm transition hover:bg-[#123F65] disabled:opacity-60"
              >
                <Save size={15} />
                {saving ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                onClick={cancelEdit}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[12px] font-semibold text-slate-600 transition hover:border-red-200 hover:text-red-600"
              >
                <X size={15} />
                Cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                setNote("");
                setEdit(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A2D4D] px-4 py-2.5 text-[12px] font-semibold text-white shadow-sm transition hover:bg-[#123F65]"
            >
              <Pencil size={15} />
              Edit Profile
            </button>
          )}
          {role === "patient" && (
            <button
              type="button"
              onClick={downloadHealthId}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[12px] font-semibold text-slate-600 transition hover:border-[#0B84C6] hover:text-[#0B84C6]"
            >
              <Download size={15} />
              Health ID
            </button>
          )}
        </div>
      </div>
      {note && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-sky-100 bg-sky-50 px-4 py-3 text-[12px] font-medium text-sky-700"
        >
          <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
          <span>{note}</span>
        </div>
      )}
      {/* Account overview */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0A2D4D] via-[#10466D] to-[#087EAE] p-5 text-white shadow-[0_12px_35px_rgba(10,45,77,0.14)] sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-5 -top-14 h-44 w-44 rounded-full border border-white/10" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <div className="relative shrink-0">
              <div className="flex h-[82px] w-[82px] items-center justify-center overflow-hidden rounded-2xl border-2 border-white/30 bg-white/10 text-white sm:h-24 sm:w-24">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photo}
                    alt={displayName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound size={42} strokeWidth={1.4} />
                )}
              </div>
              <label
                title="Upload profile photo"
                className="absolute -bottom-2 -right-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border-2 border-[#10466D] bg-white text-[#0B84C6] shadow-md transition hover:bg-sky-50"
              >
                <Camera size={15} />
                <input
                  type="file"
                  accept="image/*"
                  onChange={uploadPhoto}
                  className="sr-only"
                />
              </label>
            </div>
            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em]">
                  {isAdmin ? "Administrator" : role}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-2.5 py-1 text-[10px] font-semibold text-emerald-100">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                  {user.isActive === false ? "Inactive" : "Active Account"}
                </span>
              </div>
              <h2 className="truncate text-xl font-bold tracking-tight sm:text-2xl">
                {displayName}
              </h2>
              <p className="mt-1 flex items-center gap-1.5 break-all text-[12px] text-white/70">
                <Mail size={13} className="shrink-0" />
                {user.email}
              </p>
              <p className="mt-2 text-[11px] text-white/55">
                Your profile photo is securely saved to your account.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:w-[310px]">
            <div className="rounded-xl border border-white/10 bg-white/[0.08] p-3.5">
              <div className="mb-2 flex items-center gap-2 text-white/65">
                <ShieldCheck size={15} />
                <span className="text-[10px] font-medium">Account Role</span>
              </div>
              <p className="text-[13px] font-bold capitalize">
                {role}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.08] p-3.5">
              <div className="mb-2 flex items-center gap-2 text-white/65">
                <CalendarDays size={15} />
                <span className="text-[10px] font-medium">Member Since</span>
              </div>
              <p className="text-[13px] font-bold">
                {formatDate(user.createdAt)}
              </p>
            </div>
          </div>
        </div>
      </section>
      {/* Admin account information */}
      {isAdmin && (
        <section className="grid gap-4 sm:grid-cols-3">
          <div className={card}>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#0B84C6]">
                <ShieldCheck size={19} />
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-400">
                  Access Level
                </p>
                <p className="mt-0.5 text-[14px] font-bold">Administrator</p>
              </div>
            </div>
            <p className="mt-3 text-[11px] leading-5 text-slate-500">
              Administrative role assigned to this account.
            </p>
          </div>
          <div className={card}>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={19} />
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-400">
                  Account Status
                </p>
                <p className="mt-0.5 text-[14px] font-bold">
                  {user.isActive === false ? "Inactive" : "Active"}
                </p>
              </div>
            </div>
            <p className="mt-3 text-[11px] leading-5 text-slate-500">
              Current account access status.
            </p>
          </div>
          <div className={card}>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <CalendarDays size={19} />
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-400">
                  Account Created
                </p>
                <p className="mt-0.5 text-[14px] font-bold">
                  {formatDate(user.createdAt)}
                </p>
              </div>
            </div>
            <p className="mt-3 text-[11px] leading-5 text-slate-500">
              Registration date recorded by SolvMed.
            </p>
          </div>
        </section>
      )}
      {/* Personal information */}
      <section className={card}>
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-[#0B84C6]">
                <UserRound size={17} />
              </div>
              <h2 className="text-[15px] font-bold">
                Personal Information
              </h2>
            </div>
            <p className="mt-2 text-[12px] text-slate-500">
              Your identity and contact details.
            </p>
          </div>
          <span className="hidden rounded-lg bg-slate-50 px-3 py-1.5 text-[10px] font-semibold text-slate-400 sm:block">
            {edit ? "EDITING MODE" : "ACCOUNT DETAILS"}
          </span>
        </div>
        <div className="grid gap-x-5 gap-y-4 md:grid-cols-2 xl:grid-cols-3">
          <label className={labelClass}>
            Full Name
            <input
              className={input}
              disabled={!edit}
              value={profile.name}
              onChange={(event) => updateField("name", event.target.value)}
              placeholder="Enter your full name"
              autoComplete="name"
            />
          </label>
          <label className={labelClass}>
            Email Address
            <input
              className={input}
              type="email"
              disabled={!edit}
              value={profile.email}
              onChange={(event) => updateField("email", event.target.value)}
              placeholder="Enter your email"
              autoComplete="email"
            />
          </label>
          {edit && profile.email.trim().toLowerCase() !== user.email && (
            <label className={labelClass}>
              Current Password (to change email)
              <input className={input} type="password" autoComplete="current-password" value={emailPassword} onChange={(event) => setEmailPassword(event.target.value)} />
            </label>
          )}
          <label className={labelClass}>
            Phone Number
            <span className="relative block">
              <Phone
                size={15}
                className="absolute left-3.5 top-[26px] text-slate-400"
              />
              <input
                className={`${input} pl-10`}
                disabled={!edit}
                value={profile.phone}
                onChange={(event) => updateField("phone", event.target.value)}
                placeholder="Enter phone number"
                autoComplete="tel"
              />
            </span>
          </label>
          <label className={labelClass}>
            Date of Birth
            <input
              className={input}
              type="date"
              disabled={!edit}
              value={profile.dob}
              onChange={(event) => updateField("dob", event.target.value)}
            />
          </label>
          <label className={labelClass}>
            Gender
            <select
              className={input}
              disabled={!edit}
              value={profile.gender}
              onChange={(event) =>
                updateField("gender", event.target.value as UserGender)
              }
            >
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </label>
          <label className={labelClass}>
            Occupation
            <input
              className={input}
              disabled={!edit}
              value={profile.occupation}
              onChange={(event) =>
                updateField("occupation", event.target.value)
              }
              placeholder="e.g. Administrator"
            />
          </label>
          {([["division", "Division"], ["district", "District"], ["upazila", "Thana / Upazila"], ["postCode", "Post Code"], ["nid", "National ID (optional)"]] as const).map(([key, label]) => (
            <label key={key} className={labelClass}>
              {label}
              <input className={input} disabled={!edit} maxLength={60} value={profile[key]} onChange={(event) => updateField(key, event.target.value)} />
            </label>
          ))}
          <label className={labelClass}>
            Marital Status
            <select className={input} disabled={!edit} value={profile.maritalStatus} onChange={(event) => updateField("maritalStatus", event.target.value)}>
              <option value="">Select status</option>
              <option>Single</option>
              <option>Married</option>
              <option>Divorced</option>
              <option>Widowed</option>
            </select>
          </label>
          <label className={labelClass + " md:col-span-2 xl:col-span-3"}>
            Bio
            <textarea rows={3} maxLength={500} disabled={!edit} value={profile.bio} onChange={(event) => updateField("bio", event.target.value)} placeholder="A short note about yourself" className={input} />
          </label>
          <label className={`${labelClass} md:col-span-2 xl:col-span-3`}>
            Residential Address
            <span className="relative block">
              <MapPin
                size={16}
                className="absolute left-3.5 top-4 text-slate-400"
              />
              <textarea
                rows={3}
                disabled={!edit}
                value={profile.address}
                onChange={(event) =>
                  updateField("address", event.target.value)
                }
                placeholder="House, road, area, city and postal code"
                className={`${input} min-h-[95px] resize-y py-3 pl-10`}
              />
            </span>
          </label>
        </div>
      </section>
      {role === "patient" && (
        <MedicalInfo values={profile} saved={extraFrom(user)} edit={edit} saving={saving} onChange={(key, value) => updateField(key, value)} onEdit={() => { setNote(""); setEdit(true); }} onSave={saveProfile} onCancel={cancelEdit} />
      )}
      {/* Admin quick management */}
      {isAdmin && (
        <section className={card}>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-[#0B84C6]">
                  <LayoutDashboard size={17} />
                </div>
                <h2 className="text-[15px] font-bold">
                  Admin Quick Management
                </h2>
              </div>
              <p className="mt-2 text-[12px] text-slate-500">
                Shortcuts to administrative dashboard sections.
              </p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {adminLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-sky-200 hover:bg-sky-50/50"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF4F9] text-[#0B84C6] transition group-hover:bg-[#0B84C6] group-hover:text-white">
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-bold text-[#0A2D4D]">
                      {item.label}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-400">
                      {item.description}
                    </p>
                  </div>
                  <ChevronRight
                    size={16}
                    className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#0B84C6]"
                  />
                </Link>
              );
            })}
          </div>
          <p className="mt-4 text-[10px] leading-5 text-slate-400">
            Some dashboard sections may still be under development.
          </p>
        </section>
      )}
      {/* Security and password */}
      <section className={card}>
        <div className="mb-5">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <LockKeyhole size={17} />
            </div>
            <h2 className="text-[15px] font-bold">Security & Password</h2>
          </div>
          <p className="mt-2 text-[12px] text-slate-500">
            Keep your account secure by updating your password regularly.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#0B84C6] shadow-sm">
                <KeyRound size={18} />
              </div>
              <div>
                <p className="text-[13px] font-bold">Change Password</p>
                <p className="mt-1 text-[11px] leading-5 text-slate-500">
                  Use your current password to set a new one.
                </p>
              </div>
            </div>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <label className={labelClass}>
              Current Password
              <input
                className={input}
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                placeholder="Current password"
              />
            </label>
            <label className={labelClass}>
              New Password
              <input
                className={input}
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="New password"
              />
            </label>
            <label className={labelClass}>
              Confirm New Password
              <input
                className={input}
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Confirm new password"
              />
            </label>
          </div>
          <div className="mt-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <p className="max-w-md text-[10px] leading-5 text-slate-400">
              Password must contain at least 6 characters, including an
              uppercase and a lowercase letter. You will be signed out after
              changing it.
            </p>
            <button
              type="button"
              onClick={handlePasswordChange}
              disabled={changingPassword}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0A2D4D] px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-[#123F65] disabled:opacity-60"
            >
              <KeyRound size={14} />
              {changingPassword ? "Updating..." : "Update Password"}
            </button>
          </div>
          {passwordMessage && (
            <p
              role="status"
              className="mt-3 rounded-lg border border-sky-100 bg-sky-50 px-3 py-2.5 text-[11px] font-medium text-sky-700"
            >
              {passwordMessage}
            </p>
          )}
        </div>
      </section>
      {/* Account actions */}
      <section className="overflow-hidden rounded-2xl border border-red-100 bg-white shadow-sm">
        <div className="border-b border-red-100 bg-red-50/50 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <AlertTriangle size={17} className="text-red-500" />
            <h2 className="text-[14px] font-bold text-[#0A2D4D]">
              Account Actions
            </h2>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            Manage your current session or deactivate your account.
          </p>
        </div>
        <div className="divide-y divide-slate-100 px-5 sm:px-6">
          <div className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                <LogOut size={18} />
              </div>
              <div>
                <p className="text-[13px] font-bold">Log Out</p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Sign out from this browser and return to the login page.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 px-4 py-2.5 text-[11px] font-bold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 sm:self-center"
            >
              <LogOut size={14} />
              Log Out
            </button>
          </div>
          <div className="py-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-500">
                  <Trash2 size={18} />
                </div>
                <div>
                  <p className="text-[13px] font-bold text-red-600">
                    Deactivate Account
                  </p>
                  <p className="mt-1 max-w-xl text-[11px] leading-5 text-slate-500">
                    Deactivation blocks future access to this account. Existing
                    appointment and payment history will be preserved.
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-4 rounded-xl border border-red-100 bg-red-50/40 p-4">
              <label className={labelClass}>
                Confirm with your current password
                <input
                  className="mt-2 min-h-[44px] w-full rounded-xl border border-red-100 bg-white px-3.5 py-2.5 text-[13px] text-[#0A2D4D] outline-none transition placeholder:text-slate-400 focus:border-red-300 focus:ring-4 focus:ring-red-100 sm:max-w-md"
                  type="password"
                  autoComplete="current-password"
                  value={deactivatePassword}
                  onChange={(event) =>
                    setDeactivatePassword(event.target.value)
                  }
                  placeholder="Enter current password"
                />
              </label>
              <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <p className="max-w-lg text-[10px] leading-5 text-slate-500">
                  This action signs you out and disables account access. The
                  last active administrator cannot deactivate their account.
                </p>
                <button
                  type="button"
                  onClick={handleDeactivate}
                  disabled={deactivating}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-red-700 disabled:opacity-60"
                >
                  <Trash2 size={14} />
                  {deactivating ? "Deactivating..." : "Deactivate Account"}
                </button>
              </div>
              {deactivateMessage && (
                <p
                  role="status"
                  className="mt-3 rounded-lg border border-red-100 bg-white px-3 py-2.5 text-[11px] font-medium text-red-600"
                >
                  {deactivateMessage}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
      {ask && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <p className="text-[15px] font-bold">{ask === "logout" ? "Log out of SolvMed?" : "Deactivate your account?"}</p>
            <p className="mt-2 text-[12px] text-slate-500">{ask === "logout" ? "You will return to the login page." : "You will be signed out and lose access to this account."}</p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setAsk(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-[12px] font-bold">Cancel</button>
              <button type="button" onClick={() => (ask === "logout" ? handleLogout(true) : handleDeactivate(true))} className="rounded-xl bg-red-600 px-4 py-2 text-[12px] font-bold text-white">{ask === "logout" ? "Log Out" : "Deactivate"}</button>
            </div>
          </div>
        </div>
      )}
      {/* Footer */}
      <div className="flex flex-col justify-between gap-2 px-1 text-[10px] text-slate-400 sm:flex-row">
        <p>SolvMed Account Center</p>
        <p>Account created: {formatDate(user.createdAt)}</p>
      </div>
    </div>
  );
}


