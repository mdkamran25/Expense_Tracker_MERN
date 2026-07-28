import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Pencil, Trash2, Receipt, ChevronLeft, ChevronRight, TrendingDown } from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Spinner } from "../components/ui/Spinner";
import { EmptyState } from "../components/ui/EmptyState";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { TagChip } from "../components/ui/Badge";
import { StatCard } from "../components/ui/StatCard";
import { CategoryIconAvatar } from "../components/ui/CategoryIconAvatar";
import { ExpenseFilterBar } from "../components/expenses/ExpenseFilterBar";
import { ExpenseFormModal, type ExpenseFormValues } from "../components/expenses/ExpenseFormModal";
import * as expensesApi from "../api/expenses";
import type { ExpenseFilters } from "../api/expenses";
import * as summaryApi from "../api/summary";
import type { Expense } from "../types";
import { formatCurrency, formatDate } from "../lib/format";
import { apiErrorMessage } from "../lib/api";
import { useToast } from "../context/ToastContext";

export function ExpensesPage() {
  const { showToast } = useToast();
  const [filters, setFilters] = useState<ExpenseFilters>({ page: 1, limit: 10 });
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [monthTotal, setMonthTotal] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [deleting, setDeleting] = useState<Expense | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    summaryApi.getMonthlySummary().then((s) => setMonthTotal(s.expense));
  }, []);

  function isCurrentMonth(dateStr: string): boolean {
    const now = new Date();
    const d = new Date(dateStr);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }

  async function refresh() {
    setIsLoading(true);
    try {
      const { expenses: rows, pagination } = await expensesApi.searchExpenses(filters);
      setExpenses(rows);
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
  }, [filters]);

  async function handleAdd(values: ExpenseFormValues) {
    await expensesApi.addExpense(values);
    showToast("success", "Expense added");
    if (isCurrentMonth(values.date)) {
      setMonthTotal((prev) => (prev ?? 0) + values.amount);
    }
    await refresh();
  }

  async function handleEdit(values: ExpenseFormValues) {
    if (!editing) return;
    await expensesApi.editExpense(editing._id, values);
    showToast("success", "Expense updated");
    setMonthTotal((prev) => {
      if (prev === null) return prev;
      let next = prev;
      if (isCurrentMonth(editing.date)) next -= editing.amount;
      if (isCurrentMonth(values.date)) next += values.amount;
      return next;
    });
    await refresh();
  }

  async function handleDelete() {
    if (!deleting) return;
    setIsDeleting(true);
    try {
      await expensesApi.deleteExpense(deleting._id);
      showToast("success", "Expense deleted");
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
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">Expenses</h1>
          <p className="text-sm text-neutral-400">{total} total</p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setIsFormOpen(true);
          }}
        >
          <Plus size={16} />
          Add expense
        </Button>
      </div>

      {monthTotal !== null && (
        <div className="max-w-xs">
          <StatCard label="Expenses this month" value={monthTotal} icon={TrendingDown} tone="critical" />
        </div>
      )}

      <Card className="p-4">
        <ExpenseFilterBar filters={filters} onChange={setFilters} />
      </Card>

      {isLoading ? (
        <Spinner />
      ) : expenses.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No expenses found"
          description="Try adjusting your filters, or add your first expense."
          action={
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setEditing(null);
                setIsFormOpen(true);
              }}
            >
              <Plus size={14} /> Add expense
            </Button>
          }
        />
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <AnimatePresence initial={false}>
              {expenses.map((expense) => (
                <motion.div
                  key={expense._id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4">
                    <div className="flex flex-1 items-center gap-3">
                      <CategoryIconAvatar category={expense.category} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-neutral-800 dark:text-neutral-100">
                          {expense.description || expense.category}
                        </p>
                        <p className="text-xs text-neutral-400">
                          {formatDate(expense.date)} • {expense.account}
                        </p>
                        {expense.tags.length > 0 && (
                          <div className="mt-1 flex flex-wrap gap-1">
                            {expense.tags.map((tag) => (
                              <TagChip key={tag} tag={tag} />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <span className="text-base font-semibold text-red-500">
                        -{formatCurrency(expense.amount)}
                      </span>
                      <div className="flex gap-1">
                        <button
                          onClick={() => {
                            setEditing(expense);
                            setIsFormOpen(true);
                          }}
                          className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-brand-600 dark:hover:bg-neutral-800"
                          aria-label="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => setDeleting(expense)}
                          className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-red-500 dark:hover:bg-neutral-800"
                          aria-label="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {pages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                disabled={(filters.page ?? 1) <= 1}
                onClick={() => setFilters((f) => ({ ...f, page: (f.page ?? 1) - 1 }))}
                className="rounded-lg p-2 text-neutral-500 disabled:opacity-30 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-sm text-neutral-500">
                Page {filters.page ?? 1} of {pages}
              </span>
              <button
                disabled={(filters.page ?? 1) >= pages}
                onClick={() => setFilters((f) => ({ ...f, page: (f.page ?? 1) + 1 }))}
                className="rounded-lg p-2 text-neutral-500 disabled:opacity-30 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}

      <ExpenseFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={editing ? handleEdit : handleAdd}
        initial={editing}
      />

      <ConfirmDialog
        isOpen={!!deleting}
        title="Delete expense?"
        message={`This will permanently remove this ${deleting ? formatCurrency(deleting.amount) : ""} expense.`}
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
