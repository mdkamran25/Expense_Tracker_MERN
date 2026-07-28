import { useEffect, useState, type FormEvent } from "react";
import { Modal } from "../ui/Modal";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { Button } from "../ui/Button";
import { ACCOUNTS } from "../../types";
import { apiErrorMessage } from "../../lib/api";
import { cleanAmountInput, formatAmountInput } from "../../lib/format";
import type { AddIncomeInput } from "../../api/income";

interface IncomeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: AddIncomeInput) => Promise<void>;
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function IncomeFormModal({ isOpen, onClose, onSubmit }: IncomeFormModalProps) {
  const [amount, setAmount] = useState("");
  const [source, setSource] = useState("");
  const [date, setDate] = useState(todayIso());
  const [account, setAccount] = useState<(typeof ACCOUNTS)[number]>("Cash");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setAmount("");
    setSource("");
    setDate(todayIso());
    setAccount("Cash");
    setError(null);
  }, [isOpen]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const parsedAmount = Number(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      setError("Enter an amount greater than zero");
      return;
    }
    if (!source.trim()) {
      setError("Enter a source");
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      await onSubmit({ amount: parsedAmount, source, date, account });
      onClose();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add income">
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
        <Input
          label="Source"
          name="source"
          required
          value={source}
          onChange={(e) => setSource(e.target.value)}
          placeholder="Salary, Freelance, …"
        />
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
        {error && <p className="text-sm text-red-500">{error}</p>}
        <div className="mt-1 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Add income
          </Button>
        </div>
      </form>
    </Modal>
  );
}
