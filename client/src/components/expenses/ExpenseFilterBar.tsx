import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { CATEGORIES, ACCOUNTS } from "../../types";
import type { ExpenseFilters } from "../../api/expenses";

interface ExpenseFilterBarProps {
  filters: ExpenseFilters;
  onChange: (filters: ExpenseFilters) => void;
}

export function ExpenseFilterBar({ filters, onChange }: ExpenseFilterBarProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  function set<K extends keyof ExpenseFilters>(key: K, value: ExpenseFilters[K]) {
    onChange({ ...filters, [key]: value || undefined, page: 1 });
  }

  const activeAdvancedCount = [filters.account, filters.tag, filters.dateFrom, filters.dateTo, filters.minAmount, filters.maxAmount].filter(
    (v) => v !== undefined && v !== ""
  ).length;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            value={filters.keyword ?? ""}
            onChange={(e) => set("keyword", e.target.value)}
            placeholder="Search description…"
            className="w-full rounded-lg border border-neutral-200 bg-white py-2 pl-9 pr-3 text-sm outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-neutral-700 dark:bg-neutral-900"
          />
        </div>
        <Select
          value={filters.category ?? ""}
          onChange={(e) => set("category", (e.target.value || undefined) as ExpenseFilters["category"])}
          className="sm:w-40"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
        <button
          onClick={() => setShowAdvanced((v) => !v)}
          className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
            showAdvanced || activeAdvancedCount > 0
              ? "border-brand-300 bg-brand-50 text-brand-700 dark:border-brand-800 dark:bg-brand-500/10 dark:text-brand-300"
              : "border-neutral-200 text-neutral-600 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
          }`}
        >
          <SlidersHorizontal size={15} />
          Filters
          {activeAdvancedCount > 0 && (
            <span className="rounded-full bg-brand-600 px-1.5 text-xs text-white">{activeAdvancedCount}</span>
          )}
        </button>
      </div>

      <AnimatePresence>
        {showAdvanced && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-neutral-200 p-4 sm:grid-cols-3 lg:grid-cols-6 dark:border-neutral-800">
              <Select
                label="Account"
                value={filters.account ?? ""}
                onChange={(e) => set("account", (e.target.value || undefined) as ExpenseFilters["account"])}
              >
                <option value="">Any</option>
                {ACCOUNTS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </Select>
              <Input label="Tag" value={filters.tag ?? ""} onChange={(e) => set("tag", e.target.value)} />
              <Input
                label="From"
                type="date"
                value={filters.dateFrom ?? ""}
                onChange={(e) => set("dateFrom", e.target.value)}
              />
              <Input
                label="To"
                type="date"
                value={filters.dateTo ?? ""}
                onChange={(e) => set("dateTo", e.target.value)}
              />
              <Input
                label="Min amount"
                type="number"
                value={filters.minAmount ?? ""}
                onChange={(e) => set("minAmount", e.target.value ? Number(e.target.value) : undefined)}
              />
              <Input
                label="Max amount"
                type="number"
                value={filters.maxAmount ?? ""}
                onChange={(e) => set("maxAmount", e.target.value ? Number(e.target.value) : undefined)}
              />
            </div>
            {activeAdvancedCount > 0 && (
              <button
                onClick={() =>
                  onChange({ keyword: filters.keyword, category: filters.category, page: 1, limit: filters.limit })
                }
                className="mt-2 flex items-center gap-1 text-xs font-medium text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
              >
                <X size={12} /> Clear filters
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
