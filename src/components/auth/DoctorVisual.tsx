import Image from "next/image";
// Asol chobi paile ei duita-te path boshiye dao, jemon "/images/doctor-female.jpg"
// chobi file ta "public/images/" folder-e rakhte hobe.
const FEMALE_PHOTO: string | null = "/images/doctor-female.jpg";
const MALE_PHOTO: string | null = "/images/doctor-male.jpg";
function Illustration({ gender }: { gender: "female" | "male" }) {
  const skin = "#E3A877";
  const hair = "#2B2220";
  return (
    <svg
      viewBox="0 0 200 220"
      className="h-full w-full"
      aria-hidden="true"
      preserveAspectRatio="xMidYMax slice"
    >
      <rect width="200" height="220" fill="#DCEBF3" />
      {gender === "female" && (
        <path
          d="M62 100 C58 40 142 40 138 100 L144 160 L56 160 Z"
          fill={hair}
        />
      )}
      <path
        d="M18 220 C18 170 58 150 100 150 C142 150 182 170 182 220 Z"
        fill="#FFFFFF"
      />
      <path d="M80 152 L100 192 L120 152 Z" fill="#7FB4D6" />
      <rect x="90" y="124" width="20" height="32" fill={skin} />
      <ellipse cx="100" cy="98" rx="32" ry="38" fill={skin} />
      {gender === "female" ? (
        <path
          d="M64 105 C56 55 144 55 136 105 C134 80 120 68 100 68 C80 68 66 80 64 105 Z"
          fill={hair}
        />
      ) : (
        <>
          <path
            d="M68 94 C66 52 134 52 132 94 C124 76 76 76 68 94 Z"
            fill={hair}
          />
          <path
            d="M69 102 C72 144 128 144 131 102 C122 124 78 124 69 102 Z"
            fill={hair}
          />
        </>
      )}
      <circle cx="88" cy="98" r="2.4" fill={hair} />
      <circle cx="112" cy="98" r="2.4" fill={hair} />
      <path
        d="M90 113 Q100 122 110 113"
        fill="none"
        stroke={gender === "female" ? "#B5524A" : "#FFFFFF"}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M80 152 C68 190 100 208 100 188"
        fill="none"
        stroke="#4A5560"
        strokeWidth="3"
      />
      <path
        d="M120 152 C132 190 100 208 100 188"
        fill="none"
        stroke="#4A5560"
        strokeWidth="3"
      />
      <circle cx="100" cy="192" r="5" fill="#9AA5AE" />
    </svg>
  );
}
function Chip({
  label,
  text,
  className,
  labelClass,
}: {
  label: string;
  text: string;
  className: string;
  labelClass: string;
}) {
  return (
    <div
      className={`absolute rounded-xl bg-white px-3 py-2 shadow-[0_8px_24px_rgba(15,42,74,0.14)] ${className}`}
    >
      <p
        className={`text-[9px] font-bold uppercase tracking-wider ${labelClass}`}
      >
        {label}
      </p>
      <p className="text-[11px] font-semibold text-[#0F2A4A]">{text}</p>
    </div>
  );
}
export default function DoctorVisual({
  variant,
}: {
  variant: "card" | "circle";
}) {
  if (variant === "card") {
    return (
      <div className="relative w-[230px] rounded-2xl bg-white p-2.5 shadow-[0_18px_40px_rgba(15,42,74,0.14)]">
        <div className="relative h-[215px] overflow-hidden rounded-xl">
          {FEMALE_PHOTO ? (
            <Image
              src={FEMALE_PHOTO}
              alt="Doctor"
              fill
              className="object-cover"
            />
          ) : (
            <Illustration gender="female" />
          )}
        </div>
        <Chip
          label="Verified"
          text="BMDC Doctors"
          labelClass="text-amber-700"
          className="-left-8 top-12"
        />
        <Chip
          label="Booking"
          text="Instant Slots"
          labelClass="text-slate-500"
          className="-right-8 bottom-8"
        />
      </div>
    );
  }
  return (
    <div className="relative h-[190px] w-[190px]">
      <div className="relative h-full w-full overflow-hidden rounded-full border-[5px] border-white shadow-[0_18px_40px_rgba(15,42,74,0.16)]">
        {MALE_PHOTO ? (
          <Image src={MALE_PHOTO} alt="Doctor" fill className="object-cover" />
        ) : (
          <Illustration gender="male" />
        )}
      </div>
      <Chip
        label="Verified"
        text="Trusted Care"
        labelClass="text-[#0B6FAE]"
        className="-left-20 top-10"
      />
      <Chip
        label="Access"
        text="24/7 Booking"
        labelClass="text-[#0B6FAE]"
        className="-right-14 bottom-6"
      />
    </div>
  );
}