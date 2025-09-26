import { Server } from "socket.io";
import { getActiveAlerts, markTriggered } from "../db/queries.js";
import { getPrice } from "../cache/redisClient.js";

export const evalAlertsTick = async (io: Server) => {
  const alerts = await getActiveAlerts();
  const now = Date.now();
  for (const a of alerts) {
    const p = await getPrice(a.coin_id);
    if (!p) continue;
    let triggered = false;
    const price = p.price;
    const params = a.params as any;
    if (a.rule_type === "price_above") triggered = price > params.threshold;
    if (a.rule_type === "price_below") triggered = price < params.threshold;
    const cool = (a.cooldown_sec || 60) * 1000;
    const last = a.last_triggered_at ? new Date(a.last_triggered_at).getTime() : 0;
    if (triggered && now - last > cool) {
      await markTriggered(a.id);
      io.to(`user:${a.user_id}`).emit("alert", { alertId: a.id, coinId: a.coin_id, price, rule: a.rule_type });
    }
  }
};
