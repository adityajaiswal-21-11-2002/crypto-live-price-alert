import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import { initRedis } from "./cache/redisClient.js";
import { initPG } from "./db/pg.js";
import { router as alertRouter } from "./routes/alerts.js";
import { router as subsRouter } from "./routes/subscriptions.js";
import { initSockets } from "./sockets/index.js";
import { priceIngestor } from "./services/priceIngestor.js";
import { evalAlertsTick } from "./alerts/engine.js";
import "dotenv/config";

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

app.use("/api/alerts", alertRouter);
app.use("/api/subscriptions", subsRouter);
app.get("/health", (_, res) => res.json({ ok: true }));

const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: "*" } });

initSockets(io);

await initRedis();
await initPG();

priceIngestor.start(io);
setInterval(() => evalAlertsTick(io), 1000);

const PORT = process.env.PORT || 8080;
httpServer.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
