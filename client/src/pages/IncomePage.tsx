import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Trash2, Wallet, ChevronLeft, ChevronRight, TrendingUp } from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Spinner } from "../components/ui/Spinner";
import { EmptyState } from "../components/ui/EmptyState";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { AccountBadge } from "../components/ui/Badge";
import { StatCard } from "../components/ui/StatCard";
import { CategoryIconAvatar } from "../components/ui/CategoryIconAvatar";
import { IncomeFormModal } from "../components/income/IncomeFormModal";
import * as incomeApi from "../api/income";
import * as summaryApi from "../api/summary";
import type { Income } from "../types";
import { formatCurrency, formatDate } from "../lib/format";
import { apiErrorMessage } from "../lib/api";
import { useToast } from "../context/ToastContext";

export function IncomePage() {
  const { showToast } = useToast();
  const [page, setPage] = useState(1);
  const [income, setIncome] = useState<Income[]>([]);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [monthTotal, setMonthTotal] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Income | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    summaryApi.getMonthlySummary().then((s) => setMonthTotal(s.income));
  }, []);

  function isCurrentMonth(dateStr: string): boolean {
    const now = new Date();
    const d = new Date(dateStr);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }

  async function refresh() {
    setIsLoading(true);
    try {
      const { income: rows, pagination } = await incomeApi.listIncome(page, 10);
      setIncome(rows);
      setPages(pagination.pages || 1);
      setTotal(pagination.total);
    } catch (err) {
      showToast("error", apiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  async function handleAdd(values: incomeApi.AddIncomeInput) {
    await incomeApi.addIncome(values);
    showToast("success", "Income added");
    if (isCurrentMonth(values.date)) {
      setMonthTotal((prev) => (prev ?? 0) + values.amount);
    }
    await refresh();
  }

  async function handleDelete() {
    if (!deleting) return;
    setIsDeleting(true);
    try {
      await incomeApi.deleteIncome(deleting._id);
      showToast("success", "Income deleted");
      setDeleting(null);
      if (isCurrentMonth(deleting.date)) {
        setMonthTotal((prev) => (prev !== null ? prev - deleting.amount : prev));
      }
      await refresh();
    } catch (err) {
      showToast("error", apiErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">Income</h1>
          <p className="text-sm text-neutral-400">{total} total</p>
        </div>
        <Button onClick={() => setIsFormOpen(true)}>
          <Plus size={16} />
          Add income
        </Button>
      </div>

      {monthTotal !== null && (
        <div className="max-w-xs">
          <StatCard label="Income this month" value={monthTotal} icon={TrendingUp} tone="good" />
        </div>
      )}

      {isLoading ? (
        <Spinner />
      ) : income.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="No income recorded yet"
          description="Add your salary or other income sources."
          action={
            <Button size="sm" variant="secondary" onClick={() => setIsFormOpen(true)}>
              <Plus size={14} /> Add income
            </Button>
          }
        />
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <AnimatePresence initial={false}>
              {income.map((entry) => (
                <motion.div
                  key={entry._id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4">
                    <div className="flex flex-1 items-center gap-3">
                      <CategoryIconAvatar icon={Wallet} color="#059669" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-neutral-800 dark:text-neutral-100">
                          {entry.source}
                        </p>
                        <p className="text-xs text-neutral-400">{formatDate(entry.date)}</p>
                        <div className="mt-1">
                          <AccountBadge account={entry.account} />
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <span className="text-base font-semibold text-emerald-600 dark:text-emerald-400">
                        +{formatCurrency(entry.amount)}
                      </span>
                      <button
                        onClick={() => setDeleting(entry)}
                        className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-red-500 dark:hover:bg-neutral-800"
                        aria-label="Delete"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {pages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg p-2 text-neutral-500 disabled:opacity-30 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-sm text-neutral-500">
                Page {page} of {pages}
              </span>
              <button
                disabled={page >= pages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg p-2 text-neutral-500 disabled:opacity-30 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}

      <IncomeFormModal isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} onSubmit={handleAdd} />

      <ConfirmDialog
        isOpen={!!deleting}
        title="Delete income?"
        message={`This will permanently remove this ${deleting ? formatCurrency(deleting.amount) : ""} income entry.`}
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
