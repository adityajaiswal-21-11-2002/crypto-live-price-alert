import { Router } from "express";
import { addSubscription, ensureUser } from "../db/queries.js";

export const router = Router();

router.post("/", async (req, res) => {
  const { userId, coinId } = req.body || {};
  if (!userId || !coinId) return res.status(400).json({ error: "Missing fields" });
  await ensureUser(userId);
  await addSubscription(userId, coinId);
  res.json({ ok: true });
});
