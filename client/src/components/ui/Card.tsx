import type { HTMLAttributes, ReactNode } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function Card({ children, className = "", ...props }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-neutral-200/80 bg-surface-raised shadow-sm dark:border-neutral-800 dark:bg-surface-raised-dark ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
