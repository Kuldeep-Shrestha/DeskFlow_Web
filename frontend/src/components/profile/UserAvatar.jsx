import { useState } from "react";

const SIZE_CLASSES = {
  sm: "h-8 w-8 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-20 w-20 text-xl",
};

function getInitials(name) {
  if (!name) return "U";
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function UserAvatar({
  name,
  avatarUrl,
  size = "sm",
  colorClass = "bg-brand-600",
  className = "",
}) {
  const [failedUrl, setFailedUrl] = useState(null);
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.sm;
  const resolvedUrl =
    avatarUrl && avatarUrl !== failedUrl ? avatarUrl : null;

  if (resolvedUrl) {
    return (
      <img
        src={resolvedUrl}
        alt={name ? `${name}'s profile picture` : "User profile picture"}
        onError={() => setFailedUrl(resolvedUrl)}
        className={`shrink-0 rounded-full border border-slate-200 object-cover ${sizeClass} ${className}`}
      />
    );
  }

  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full font-bold text-white ${colorClass} ${sizeClass} ${className}`}
    >
      {getInitials(name)}
    </span>
  );
}
