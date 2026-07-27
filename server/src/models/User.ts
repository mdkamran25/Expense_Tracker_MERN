import { Schema, model, type InferSchemaType, type Model } from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

userSchema.methods.comparePassword = function (candidate: string): Promise<boolean> {
  return bcrypt.compare(candidate, this.passwordHash);
};

export type UserDoc = InferSchemaType<typeof userSchema> & {
  _id: Schema.Types.ObjectId;
  comparePassword(candidate: string): Promise<boolean>;
};

export const User: Model<UserDoc> = model<UserDoc>("User", userSchema);
