export const CATEGORIES = [
  "Food",
  "Travel",
  "Shopping",
  "Bills",
  "Entertainment",
  "Health",
  "Education",
  "Others",
  "Investment",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const ACCOUNTS = ["Cash", "Bank", "UPI", "Credit Card"] as const;

export type Account = (typeof ACCOUNTS)[number];
