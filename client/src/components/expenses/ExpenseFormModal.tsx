import { useEffect, useState, type FormEvent } from "react";
import { Modal } from "../ui/Modal";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { Button } from "../ui/Button";
import { CATEGORIES, ACCOUNTS, type Expense } from "../../types";
import { apiErrorMessage } from "../../lib/api";
import { CATEGORY_ICONS } from "../../lib/categoryIcons";
import { CATEGORY_COLORS } from "../../lib/chartColors";
import { cleanAmountInput, formatAmountInput } from "../../lib/format";

export interface ExpenseFormValues {
  amount: number;
  category: (typeof CATEGORIES)[number];
  description: string;
  date: string;
  account: (typeof ACCOUNTS)[number];
  tags: string[];
}

interface ExpenseFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: ExpenseFormValues) => Promise<void>;
  initial?: Expense | null;
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function ExpenseFormModal({ isOpen, onClose, onSubmit, initial }: ExpenseFormModalProps) {
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("Food");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(todayIso());
  const [account, setAccount] = useState<(typeof ACCOUNTS)[number]>("Cash");
  const [tagsInput, setTagsInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initial) {
      setAmount(String(initial.amount));
      setCategory(initial.category);
      setDescription(initial.description);
      setDate(initial.date.slice(0, 10));
      setAccount(initial.account);
      setTagsInput(initial.tags.join(", "));
    } else {
      setAmount("");
      setCategory("Food");
      setDescription("");
      setDate(todayIso());
      setAccount("Cash");
      setTagsInput("");
    }
    setError(null);
  }, [isOpen, initial]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const parsedAmount = Number(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      setError("Enter an amount greater than zero");
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        amount: parsedAmount,
        category,
        description,
        date,
        account,
        tags: tagsInput
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      });
      onClose();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initial ? "Edit Expense" : "Add Expense"}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Amount"
            name="amount"
            type="text"
            inputMode="decimal"
            required
            value={formatAmountInput(amount)}
            onChange={(e) => setAmount(cleanAmountInput(e.target.value))}
          />
          <Input
            label="Date"
            name="date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Category</span>
          <div className="grid grid-cols-4 gap-2">
            {CATEGORIES.map((c) => {
              const Icon = CATEGORY_ICONS[c];
              const color = CATEGORY_COLORS[c];
              const isSelected = category === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? "border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300"
                      : "border-neutral-200 text-neutral-600 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                  }`}
                >
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-full"
                    style={{ backgroundColor: `${color}22`, color }}
                  >
                    <Icon size={16} />
                  </span>
                  {c}
                </button>
              );
            })}
          </div>
        </div>
        <Select
          label="Payment Method"
          name="account"
          value={account}
          onChange={(e) => setAccount(e.target.value as (typeof ACCOUNTS)[number])}
        >
          {ACCOUNTS.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </Select>
        <Input
          label="Description"
          name="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional note"
        />
        <Input
          label="Tags"
          name="tags"
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
          placeholder="comma, separated, tags"
        />
        {error && <p className="text-sm text-red-500">{error}</p>}
        <div className="mt-1 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {initial ? "Save changes" : "Add Expense"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
