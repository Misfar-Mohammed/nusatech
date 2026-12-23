import Image from "next/image";

interface NusaLogoProps {
  size?: "sm" | "md" | "lg";
  lightText?: boolean;
}

export function NusaLogo({ size = "md", lightText = false }: NusaLogoProps) {
  const iconDim = size === "lg" ? 42 : size === "sm" ? 30 : 36;
  const textClass =
    size === "lg" ? "text-2xl" : size === "sm" ? "text-lg" : "text-xl";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <Image
        src="/nusatech-orange-icon.png"
        alt=""
        width={iconDim}
        height={iconDim}
        priority
        className="shrink-0 rounded-xl shadow-xs"
      />
      <span
        className={`font-[family-name:var(--font-poppins)] font-bold tracking-tight ${textClass} leading-none`}
      >
        <span className={lightText ? "text-white" : "text-[#14171F]"}>Nusa</span>
        <span className={lightText ? "text-[#FFF3E9]" : "text-[#F26A10]"}>Tech</span>
      </span>
    </span>
  );
}
