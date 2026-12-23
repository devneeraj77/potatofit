"use client";

import React from "react";
import Image from "next/image";

export interface UchitatvamLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
  variant?: "dark" | "light" | string;
  subtext?: string;
}

export default function PotatoFitLogo({
  className = "",
  size = "md",
  showText = true,
  variant = "dark",
  subtext,
}: UchitatvamLogoProps) {
  const sizeMap = {
    sm: "w-[42px] h-7",
    md: "w-[54px] h-9",
    lg: "w-[66px] h-11",
    xl: "w-24 h-16",
  };

  const textMap = {
    sm: "text-[17px]",
    md: "text-xl",
    lg: "text-2xl",
    xl: "text-3xl",
  };

  const dimensionMap = {
    sm: { width: 42, height: 28 },
    md: { width: 54, height: 36 },
    lg: { width: 66, height: 44 },
    xl: { width: 96, height: 64 },
  };

  // Ensure high contrast in both dark and light contexts
  const textColor =
    variant === "pure-white"
      ? "text-[var(--text-primary)]"
      : variant === "light"
      ? "text-[var(--text-primary)]"
      : "text-[var(--text-primary)]";

  const subtextColor =
    variant === "pure-white"
      ? "text-[var(--text-secondary)]"
      : "text-[var(--accent-brand)]";

  return (
    <div className={`flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}>
      <div className={`relative ${sizeMap[size]} shrink-0 flex items-center justify-center`}>
        <Image
          src="/universal-uchi-logo.svg"
          alt="Uchitatvam"
          width={dimensionMap[size].width}
          height={dimensionMap[size].height}
          priority
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain"
        />
      </div>

      {showText && (
        <div className="flex flex-col justify-center">
          <span className={`font-bold uppercase tracking-[0.12em] font-heading leading-none ${textColor} ${textMap[size]}`}>
            Uchitatvam
          </span>
          {subtext && (
            <span
              className={`font-semibold uppercase tracking-[0.22em] font-mono leading-none mt-1 ${
                size === "sm" ? "text-[8px]" : size === "md" ? "text-[9px]" : "text-[10px]"
              } ${subtextColor}`}
            >
              {subtext}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export { PotatoFitLogo as UchitatvamLogo };
