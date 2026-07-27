import { RecurringExpense } from "../models/RecurringExpense.js";
import { Expense } from "../models/Expense.js";
import { currentMonth, daysInMonth } from "../utils/month.js";

export async function processRecurringExpenses(userId: string, month: string = currentMonth()) {
  const due = await RecurringExpense.find({
    user: userId,
    active: true,
    $or: [{ lastGeneratedMonth: null }, { lastGeneratedMonth: { $ne: month } }],
  });

  const generated = [];
  for (const rule of due) {
    const day = Math.min(rule.dayOfMonth, daysInMonth(month));
    const [year, monthNum] = month.split("-").map(Number);
    const date = new Date(Date.UTC(year, monthNum - 1, day));

    const expense = await Expense.create({
      user: userId,
      amount: rule.amount,
      category: rule.category,
      description: rule.description,
      date,
      account: rule.account,
      tags: rule.tags,
      recurringSourceId: rule._id,
    });

    rule.lastGeneratedMonth = month;
    await rule.save();
    generated.push(expense);
  }

  return generated;
}
