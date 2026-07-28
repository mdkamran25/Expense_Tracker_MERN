import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Trash2, Repeat, PlayCircle } from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Spinner } from "../components/ui/Spinner";
import { EmptyState } from "../components/ui/EmptyState";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { TagChip } from "../components/ui/Badge";
import { CategoryIconAvatar } from "../components/ui/CategoryIconAvatar";
import { RecurringFormModal } from "../components/recurring/RecurringFormModal";
import * as recurringApi from "../api/recurring";
import type { RecurringExpense } from "../types";
import { formatCurrency } from "../lib/format";
import { apiErrorMessage } from "../lib/api";
import { useToast } from "../context/ToastContext";

export function RecurringPage() {
  const { showToast } = useToast();
  const [rules, setRules] = useState<RecurringExpense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<RecurringExpense | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  async function refresh() {
    setIsLoading(true);
    try {
      setRules(await recurringApi.listRecurring());
    } catch (err) {
      showToast("error", apiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleAdd(values: recurringApi.AddRecurringInput) {
    await recurringApi.addRecurring(values);
    showToast("success", "Recurring expense added");
    await refresh();
  }

  async function handleDelete() {
    if (!deleting) return;
    setIsDeleting(true);
    try {
      await recurringApi.deleteRecurring(deleting._id);
      showToast("success", "Recurring expense removed");
      setDeleting(null);
      await refresh();
    } catch (err) {
      showToast("error", apiErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleProcess() {
    setIsProcessing(true);
    try {
      const { count } = await recurringApi.processRecurring();
      showToast("success", count > 0 ? `Posted ${count} recurring expense(s)` : "Nothing was due");
      await refresh();
    } catch (err) {
      showToast("error", apiErrorMessage(err));
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">Recurring expenses</h1>
          <p className="text-sm text-neutral-400">Rent, subscriptions, and other monthly charges.</p>
        </div>
        <div className="flex gap-2">
          {/* <Button variant="secondary" onClick={handleProcess} isLoading={isProcessing}>
            <PlayCircle size={16} />
            Process due
          </Button> */}
          <Button onClick={() => setIsFormOpen(true)}>
            <Plus size={16} />
            Add
          </Button>
        </div>
      </div>

      {isLoading ? (
        <Spinner />
      ) : rules.length === 0 ? (
        <EmptyState
          icon={Repeat}
          title="No recurring expenses"
          description="Set up rent, subscriptions, or other charges that repeat every month."
          action={
            <Button size="sm" variant="secondary" onClick={() => setIsFormOpen(true)}>
              <Plus size={14} /> Add recurring expense
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-2">
          <AnimatePresence initial={false}>
            {rules.map((rule) => (
              <motion.div
                key={rule._id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4">
                  <div className="flex flex-1 items-center gap-3">
                    <CategoryIconAvatar category={rule.category} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-neutral-800 dark:text-neutral-100">
                        {rule.description || rule.category}
                      </p>
                      <p className="text-xs text-neutral-400">Day {rule.dayOfMonth} • {rule.account}</p>
                      {rule.tags.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {rule.tags.map((tag) => (
                            <TagChip key={tag} tag={tag} />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <span className="text-base font-semibold text-neutral-900 dark:text-neutral-50">
                      {formatCurrency(rule.amount)}
                    </span>
                    <button
                      onClick={() => setDeleting(rule)}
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
      )}

      <RecurringFormModal isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} onSubmit={handleAdd} />

      <ConfirmDialog
        isOpen={!!deleting}
        title="Remove recurring expense?"
        message={`This stops future auto-posting of this ${deleting ? formatCurrency(deleting.amount) : ""} recurring expense.`}
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
