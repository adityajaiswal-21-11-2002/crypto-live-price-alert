import { Server } from "socket.io";
import { fetchMarkets } from "./coingecko.js";
import { setPrice } from "../cache/redisClient.js";
import { getSubscribedCoinIds, getAlertsForCoin } from "../db/queries.js"; 

export const priceIngestor = {
  running: false,
  async start(io: Server) {
    if (this.running) return;
    this.running = true;
    while (this.running) {
      try {
        const coins = await getSubscribedCoinIds();
        if (coins.length) {
          for (let i = 0; i < coins.length; i += 50) {
            const slice = coins.slice(i, i + 50);
            const prices = await fetchMarkets(slice);

            for (const [coinId, price] of Object.entries(prices)) {
              const changed = await setPrice(coinId, price as number);

              // 🚨 check alerts for this coin
              const alerts = await getAlertsForCoin(coinId);
              for (const rule of alerts) {
                if (rule.type === "price_above" && (price as number) > rule.threshold) {
                  console.log(`🚨 ALERT TRIGGERED for ${coinId}: price ${price} is above ${rule.threshold}`);
                  io.to(`user:${rule.user_id}`).emit("alert", { coinId, price, rule });
                }
                if (rule.type === "price_below" && (price as number) < rule.threshold) {
                  console.log(`🚨 ALERT TRIGGERED for ${coinId}: price ${price} is below ${rule.threshold}`);
                  io.to(`user:${rule.user_id}`).emit("alert", { coinId, price, rule });
                }
              }

              if (changed) {
                io.to(`coin:${coinId}`).emit("price", { coinId, price, source: "coingecko" });
              }
            }

            await new Promise(r => setTimeout(r, 250));
          }
        }
      } catch (e) {
        console.error("Ingestor error:", e);
      }
      await new Promise(r => setTimeout(r, 2000));
    }
  }
};
