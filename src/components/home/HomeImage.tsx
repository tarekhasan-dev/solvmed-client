import Image from "next/image";
import type { LucideIcon } from "lucide-react";
interface HomeImageProps {
  src: string | null;
  alt: string;
  className?: string;
  tone?: string;
  icon?: LucideIcon;
  imgClassName?: string;
  priority?: boolean;
}
export default function HomeImage({
  src,
  alt,
  className = "",
  tone = "from-[#CFE0EA] to-[#8FB0C5]",
  icon: Icon,
  imgClassName = "object-cover",
  priority = false,
}: HomeImageProps) {
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${tone} ${className}`}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes="(max-width: 768px) 100vw, 40vw"
          className={imgClassName}
        />
      ) : (
        <div
          className="absolute inset-0 flex items-center justify-center text-white/70"
          role="img"
          aria-label={alt}
        >
          {Icon ? <Icon size={34} strokeWidth={1.4} /> : null}
        </div>
      )}
    </div>
  );
}