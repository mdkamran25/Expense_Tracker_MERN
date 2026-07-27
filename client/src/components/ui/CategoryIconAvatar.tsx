import type { LucideIcon } from "lucide-react";
import { CATEGORY_ICONS } from "../../lib/categoryIcons";
import { CATEGORY_COLORS } from "../../lib/chartColors";
import type { Category } from "../../types";

interface CategoryIconAvatarProps {
  category?: Category;
  icon?: LucideIcon;
  color?: string;
  size?: "sm" | "md";
}

const sizeClasses: Record<NonNullable<CategoryIconAvatarProps["size"]>, string> = {
  sm: "h-9 w-9",
  md: "h-11 w-11",
};

const iconSizes: Record<NonNullable<CategoryIconAvatarProps["size"]>, number> = {
  sm: 16,
  md: 18,
};

export function CategoryIconAvatar({ category, icon, color, size = "sm" }: CategoryIconAvatarProps) {
  const Icon = icon ?? (category ? CATEGORY_ICONS[category] : undefined);
  const tint = color ?? (category ? CATEGORY_COLORS[category] : "#10b981");

  if (!Icon) return null;

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full ${sizeClasses[size]}`}
      style={{ backgroundColor: `${tint}22`, color: tint }}
    >
      <Icon size={iconSizes[size]} />
    </div>
  );
}
