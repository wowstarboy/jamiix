import React from "react";
import { ClubUser } from "../types";

interface AvatarProps {
  key?: any;
  user: ClubUser;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
}

export default function Avatar({ user, size = "md" }: AvatarProps) {
  const initials = user?.displayName
    ? user.displayName.slice(0, 2).toUpperCase()
    : "??";

  const sizeClasses = {
    xs: "w-5 h-5 text-[8px]",
    sm: "w-8 h-8 text-[11px]",
    md: "w-10 h-10 text-[13px] font-semibold",
    lg: "w-12 h-12 text-[15px] font-bold",
    xl: "w-16 h-16 text-[20px] font-extrabold",
  };

  const bgClass = user?.avatarColor || "bg-indigo-600 text-white";

  return (
    <div
      className={`${sizeClasses[size]} ${bgClass} rounded-full flex items-center justify-center shrink-0 tracking-wider shadow-sm font-sans select-none border border-white/10`}
    >
      {initials}
    </div>
  );
}
