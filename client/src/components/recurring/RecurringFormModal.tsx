import { useEffect, useState, type FormEvent } from "react";
import { Modal } from "../ui/Modal";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { Button } from "../ui/Button";
import { CATEGORIES, ACCOUNTS } from "../../types";
import { apiErrorMessage } from "../../lib/api";
import { cleanAmountInput, formatAmountInput } from "../../lib/format";
import type { AddRecurringInput } from "../../api/recurring";

interface RecurringFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: AddRecurringInput) => Promise<void>;
}

export function RecurringFormModal({ isOpen, onClose, onSubmit }: RecurringFormModalProps) {
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("Bills");
  const [description, setDescription] = useState("");
  const [account, setAccount] = useState<(typeof ACCOUNTS)[number]>("Bank");
  const [dayOfMonth, setDayOfMonth] = useState("1");
  const [tagsInput, setTagsInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setAmount("");
    setCategory("Bills");
    setDescription("");
    setAccount("Bank");
    setDayOfMonth("1");
    setTagsInput("");
    setError(null);
  }, [isOpen]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const parsedAmount = Number(amount);
    const parsedDay = Number(dayOfMonth);
    if (!parsedAmount || parsedAmount <= 0) {
      setError("Enter an amount greater than zero");
      return;
    }
    if (!parsedDay || parsedDay < 1 || parsedDay > 31) {
      setError("Day of month must be between 1 and 31");
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        amount: parsedAmount,
        category,
        description,
        account,
        dayOfMonth: parsedDay,
        tags: tagsInput.split(",").map((t) => t.trim()).filter(Boolean),
      });
      onClose();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add recurring expense">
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
            label="Day of month"
            name="dayOfMonth"
            type="number"
            min="1"
            max="31"
            required
            value={dayOfMonth}
            onChange={(e) => setDayOfMonth(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Category"
            name="category"
            value={category}
            onChange={(e) => setCategory(e.target.value as (typeof CATEGORIES)[number])}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
          <Select
            label="Account"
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
        </div>
        <Input
          label="Description"
          name="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Rent, Netflix, …"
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
            Add recurring expense
          </Button>
        </div>
      </form>
    </Modal>
  );
}
