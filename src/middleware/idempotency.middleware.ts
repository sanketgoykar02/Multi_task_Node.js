import { model, Schema } from "mongoose";

const idemSchema = new Schema({ key: { type: String, unique: true }, response: Object });
const Idempotency = model("Idempotency", idemSchema);

export const idempotency = async (req, res, next) => {
  const key = req.headers["idempotency-key"] as string;
  if (!key) return next();

  const existing = await Idempotency.findOne({ key });
  if (existing) return res.json(existing.response);

  (req as any).idempotencyKey = key;
  next();
};

export const saveIdempotency = async (req: any, response: any) => {
  if (req.idempotencyKey) {
    await Idempotency.create({ key: req.idempotencyKey, response });
  }
};
