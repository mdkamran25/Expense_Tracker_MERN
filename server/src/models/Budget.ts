import { Schema, model, type InferSchemaType, type Model } from "mongoose";
import { CATEGORIES } from "../constants.js";

const budgetSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    category: { type: String, required: true, enum: CATEGORIES },
    monthlyLimit: { type: Number, required: true, min: 0, default: 0 },
  },
  { timestamps: true }
);

budgetSchema.index({ user: 1, category: 1 }, { unique: true });

export type BudgetDoc = InferSchemaType<typeof budgetSchema> & { _id: Schema.Types.ObjectId };
export const Budget: Model<BudgetDoc> = model<BudgetDoc>("Budget", budgetSchema);
