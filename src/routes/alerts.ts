import { Router } from "express";
import { addAlert, ensureUser } from "../db/queries.js";
export const router = Router();

router.post("/", async (req, res) => {
  const { userId, coinId, ruleType, params, cooldownSec } = req.body || {};
  if (!userId || !coinId || !ruleType || !params) return res.status(400).json({ error: "Missing fields" });
  await ensureUser(userId);
  const alert = await addAlert(userId, coinId, ruleType, params, cooldownSec || 60);
  res.json(alert);
});
