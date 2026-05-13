import { cn } from "@/lib/utils";

interface LogoProps {
  size?: number;
  className?: string;
}

export default function Logo({ size, className }: LogoProps) {
  const basePath = process.env.NEXT_PUBLIC_JSON4U_BASE_PATH ?? "";

  return (
    <img
      src={`${basePath}/icon.svg`}
      width={size}
      height={size}
      className={cn("block max-w-full max-h-full object-contain", className)}
      alt="JSON For You logo"
    />
  );
}
