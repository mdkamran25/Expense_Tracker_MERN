import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";

type Tone = "info" | "critical" | "good" | "amber";

interface InsightTileProps {
  icon: LucideIcon;
  title: string;
  description: string;
  tone: Tone;
  index?: number;
}

const toneClasses: Record<Tone, string> = {
  info: "border-blue-100 bg-blue-50 dark:border-blue-500/20 dark:bg-blue-500/10",
  critical: "border-red-100 bg-red-50 dark:border-red-500/20 dark:bg-red-500/10",
  good: "border-emerald-100 bg-emerald-50 dark:border-emerald-500/20 dark:bg-emerald-500/10",
  amber: "border-amber-100 bg-amber-50 dark:border-amber-500/20 dark:bg-amber-500/10",
};

const iconClasses: Record<Tone, string> = {
  info: "bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400",
  critical: "bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400",
  good: "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400",
  amber: "bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400",
};

export function InsightTile({ icon: Icon, title, description, tone, index = 0 }: InsightTileProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className={`flex items-start gap-3 rounded-xl border p-4 ${toneClasses[tone]}`}
    >
      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${iconClasses[tone]}`}>
        <Icon size={17} />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-100">{title}</p>
        <p className="mt-0.5 text-sm text-neutral-600 dark:text-neutral-300">{description}</p>
      </div>
    </motion.div>
  );
}
