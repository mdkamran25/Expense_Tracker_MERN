import { Schema, model, type InferSchemaType, type Model } from "mongoose";
import { CATEGORIES, ACCOUNTS } from "../constants.js";

const recurringExpenseSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    amount: { type: Number, required: true, min: 0.01 },
    category: { type: String, required: true, enum: CATEGORIES },
    description: { type: String, default: "", trim: true },
    account: { type: String, required: true, enum: ACCOUNTS, default: "Cash" },
    tags: { type: [String], default: [] },
    dayOfMonth: { type: Number, required: true, min: 1, max: 31 },
    active: { type: Boolean, default: true },
    lastGeneratedMonth: { type: String, default: null }, // "YYYY-MM"
  },
  { timestamps: true }
);

export type RecurringExpenseDoc = InferSchemaType<typeof recurringExpenseSchema> & {
  _id: Schema.Types.ObjectId;
};
export const RecurringExpense: Model<RecurringExpenseDoc> = model<RecurringExpenseDoc>(
  "RecurringExpense",
  recurringExpenseSchema
);
