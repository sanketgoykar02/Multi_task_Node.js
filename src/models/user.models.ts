import { Schema, model, Document } from "mongoose";

// Define interface for Type safety
export interface IUser extends Document {
  email: string;
  password: string;
  role: "admin" | "member";
  tenantId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// Define schema
const userSchema = new Schema<IUser>(
  {
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["admin", "member"], default: "member" },
    tenantId: { type: String, required: true },
  },
  { timestamps: true }
);

// Export model
export const User = model<IUser>("User", userSchema);
