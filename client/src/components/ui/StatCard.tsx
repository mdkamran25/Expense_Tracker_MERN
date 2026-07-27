import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { AnimatedNumber } from "./AnimatedNumber";
import { Card } from "./Card";

interface StatCardProps {
  label: string;
  value: number | string;
  icon?: LucideIcon;
  tone?: "brand" | "good" | "critical" | "neutral" | "info" | "pink" | "amber";
  delta?: { value: number; positiveIsGood?: boolean };
  caption?: string;
  format?: "currency" | "number";
  index?: number;
}

const toneClasses: Record<NonNullable<StatCardProps["tone"]>, string> = {
  brand: "bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400",
  good: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
  critical: "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400",
  neutral: "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300",
  info: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
  pink: "bg-pink-50 text-pink-600 dark:bg-pink-500/10 dark:text-pink-400",
  amber: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
};

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "brand",
  delta,
  caption,
  format = "currency",
  index = 0,
}: StatCardProps) {
  const isPositiveDelta = delta ? delta.value >= 0 : null;
  const isGoodDelta = delta ? (delta.positiveIsGood ?? true) === isPositiveDelta : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35, ease: "easeOut" }}
    >
      <Card className="p-5">
        <div className="flex items-start justify-between">
          <div className="min-w-0">
            <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">{label}</p>
            <p className="mt-1.5 truncate text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
              {typeof value === "number" ? (
                <AnimatedNumber value={value} prefix={format === "currency" ? "₹" : ""} />
              ) : (
                value
              )}
            </p>
          </div>
          {Icon && (
            <div className={`shrink-0 rounded-full p-2.5 ${toneClasses[tone]}`}>
              <Icon size={20} />
            </div>
          )}
        </div>
        {delta ? (
          <p
            className={`mt-3 text-xs font-medium ${
              isGoodDelta ? "text-emerald-600 dark:text-emerald-400" : "text-red-500 dark:text-red-400"
            }`}
          >
            {isPositiveDelta ? "+" : ""}
            {delta.value.toFixed(1)}% vs last month
          </p>
        ) : (
          caption && <p className="mt-3 text-xs text-neutral-400">{caption}</p>
        )}
      </Card>
    </motion.div>
  );
}
