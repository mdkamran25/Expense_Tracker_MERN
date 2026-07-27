import {
  Utensils,
  Plane,
  ShoppingCart,
  Receipt,
  Film,
  HeartPulse,
  GraduationCap,
  MoreHorizontal,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import type { Category } from "../types";

export const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  Food: Utensils,
  Travel: Plane,
  Shopping: ShoppingCart,
  Bills: Receipt,
  Entertainment: Film,
  Health: HeartPulse,
  Education: GraduationCap,
  Others: MoreHorizontal,
  Investment: TrendingUp,
};
