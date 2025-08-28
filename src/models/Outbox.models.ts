import { Schema, model, Document } from "mongoose";

// Define interface for Outbox
export interface IOutbox extends Document {
  eventType: string;
  payload: Record<string, any>; // generic object type
  published: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

// Define schema
const outboxSchema = new Schema<IOutbox>(
  {
    eventType: { type: String, required: true },
    payload: { type: Object, required: true },
    published: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Export model
export const Outbox = model<IOutbox>("Outbox", outboxSchema);
