import { cn } from "~/lib/utils";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: "h-6 w-6",
  md: "h-8 w-8",
  lg: "h-10 w-10",
};

export function Logo({ className, size = "md" }: LogoProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(sizeClasses[size], className)}
    >
      {/* Ala izquierda */}
      <path
        d="M14 16C14 16 6 10 4 6C2 2 6 2 8 4C10 6 14 12 14 16Z"
        fill="currentColor"
        className="text-primary"
      />
      <path
        d="M14 16C14 16 4 18 2 22C0 26 4 28 6 26C8 24 14 18 14 16Z"
        fill="currentColor"
        className="text-primary-container"
      />
      {/* Ala derecha */}
      <path
        d="M18 16C18 16 26 10 28 6C30 2 26 2 24 4C22 6 18 12 18 16Z"
        fill="currentColor"
        className="text-primary"
      />
      <path
        d="M18 16C18 16 28 18 30 22C32 26 28 28 26 26C24 24 18 18 18 16Z"
        fill="currentColor"
        className="text-primary-container"
      />
      {/* Cuerpo */}
      <ellipse
        cx="16"
        cy="16"
        rx="2"
        ry="6"
        fill="currentColor"
        className="text-primary"
      />
      {/* Antenas */}
      <path
        d="M14 10C14 10 12 6 10 5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        className="text-primary"
      />
      <path
        d="M18 10C18 10 20 6 22 5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        className="text-primary"
      />
    </svg>
  );
}
