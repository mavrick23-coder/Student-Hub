import { cn } from "@/lib/utils";

interface LogoProps {
  size?: number;
  className?: string;
}

export function Logo({ size = 40, className }: LogoProps) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  return (
    <img
      src={`${base}/logo.png`}
      alt="Mamik AI"
      width={size}
      height={size}
      className={cn("rounded-2xl object-contain", className)}
      style={{ width: size, height: size }}
    />
  );
}
