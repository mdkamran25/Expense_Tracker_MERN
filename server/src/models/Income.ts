import { Schema, model, type InferSchemaType, type Model } from "mongoose";
import { ACCOUNTS } from "../constants.js";

const incomeSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    amount: { type: Number, required: true, min: 0.01 },
    source: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    account: { type: String, required: true, enum: ACCOUNTS, default: "Cash" },
  },
  { timestamps: true }
);

incomeSchema.index({ user: 1, date: -1 });

export type IncomeDoc = InferSchemaType<typeof incomeSchema> & { _id: Schema.Types.ObjectId };
export const Income: Model<IncomeDoc> = model<IncomeDoc>("Income", incomeSchema);
