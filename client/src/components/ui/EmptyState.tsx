import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-neutral-200 py-16 text-center dark:border-neutral-800">
      <div className="rounded-full bg-neutral-100 p-3 text-neutral-400 dark:bg-neutral-800">
        <Icon size={22} />
      </div>
      <div>
        <p className="font-medium text-neutral-700 dark:text-neutral-200">{title}</p>
        {description && <p className="mt-1 text-sm text-neutral-400">{description}</p>}
      </div>
      {action}
    </div>
  );
}
