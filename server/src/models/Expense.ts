import { Schema, model, type InferSchemaType, type Model } from "mongoose";
import { CATEGORIES, ACCOUNTS } from "../constants.js";

const expenseSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    amount: { type: Number, required: true, min: 0.01 },
    category: { type: String, required: true, enum: CATEGORIES },
    description: { type: String, default: "", trim: true },
    date: { type: Date, required: true },
    account: { type: String, required: true, enum: ACCOUNTS, default: "Cash" },
    tags: { type: [String], default: [] },
    recurringSourceId: { type: Schema.Types.ObjectId, ref: "RecurringExpense", default: null },
  },
  { timestamps: true }
);

expenseSchema.index({ user: 1, date: -1 });
expenseSchema.index({ user: 1, category: 1 });

export type ExpenseDoc = InferSchemaType<typeof expenseSchema> & { _id: Schema.Types.ObjectId };
export const Expense: Model<ExpenseDoc> = model<ExpenseDoc>("Expense", expenseSchema);
