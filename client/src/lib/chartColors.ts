import type { Category } from "../types";

// Fixed light-mode categorical palette (validated via the dataviz skill's
// validate_palette.js). Each category keeps the same hue everywhere in the
// app regardless of its rank that month — color follows the entity, not
// its position in a sorted list.
export const CATEGORY_COLORS: Record<Category, string> = {
  Food: "#2a78d6",
  Travel: "#1baf7a",
  Shopping: "#eda100",
  Bills: "#008300",
  Entertainment: "#4a3aa7",
  Health: "#e34948",
  Education: "#e87ba4",
  Others: "#eb6834",
  Investment: "#a0522d",
};

export const INCOME_COLOR = "#059669";
export const EXPENSE_COLOR = "#e34948";
export const SAVINGS_COLOR = "#1baf7a";
