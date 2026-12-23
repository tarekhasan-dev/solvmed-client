"use client";
interface RoleSelectorProps {
  value: "patient" | "doctor";
  onChange: (role: "patient" | "doctor") => void;
}
const roles = [
  {
    value: "patient" as const,
    label: "Patient Account",
    description: "Personal account",
  },
  {
    value: "doctor" as const,
    label: "Doctor / Clinic Account",
    description: "Medical operator",
  },
];
export default function RoleSelector({ value, onChange }: RoleSelectorProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {roles.map((role) => {
        const selected = value === role.value;
        return (
          <button
            key={role.value}
            type="button"
            onClick={() => onChange(role.value)}
            aria-pressed={selected}
            className={`rounded-2xl border px-3.5 py-3 text-left transition ${
              selected
                ? "border-[#0B84C6] bg-[#EAF4FB] ring-1 ring-[#0B84C6]"
                : "border-slate-200 bg-white hover:border-slate-300"
            }`}
          >
            <p className="text-[13px] font-semibold text-[#0F2A4A]">
              {role.label}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {role.description}
            </p>
          </button>
        );
      })}
    </div>
  );
}