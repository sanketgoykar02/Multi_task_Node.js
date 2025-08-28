import { Schema, model, Document, Types } from "mongoose";

// Define interface for Task
export interface ITask extends Document {
  title: string;
  status: "todo" | "in-progress" | "done";
  projectId?: Types.ObjectId;  // Optional since it may not be populated
  tenantId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// Define schema
const taskSchema = new Schema<ITask>(
  {
    title: { type: String, required: true },
    status: {
      type: String,
      enum: ["todo", "in-progress", "done"],
      default: "todo",
    },
    projectId: { type: Schema.Types.ObjectId, ref: "Project" },
    tenantId: { type: String, required: true },
  },
  { timestamps: true }
);

// Export model
export const Task = model<ITask>("Task", taskSchema);
