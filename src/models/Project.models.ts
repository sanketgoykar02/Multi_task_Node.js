import { Schema, model, Document } from "mongoose";

// Define interface
export interface IProject extends Document {
  name: string;
  tenantId: string;
  version: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// Define schema
const projectSchema = new Schema<IProject>(
  {
    name: { type: String, required: true },
    tenantId: { type: String, required: true },
    version: { type: Number, default: 0 },
  },
  { 
    timestamps: true,
    optimisticConcurrency: true 
  }
);

// Export model
export const Project = model<IProject>("Project", projectSchema);
