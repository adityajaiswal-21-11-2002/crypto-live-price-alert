# Crypto Alerts (Node + TS + Redis + Postgres)

## Quickstart
```bash
cp .env.example .env
docker compose up -d                 # start Redis & Postgres
pnpm i   # or npm i / yarn
pnpm dev # start server (serves /public on http://localhost:8080)
```
Open http://localhost:8080 and set an alert.

## Notes
- Uses CoinGecko `/coins/markets` with demo key (both header and query supported)
- Caches only **subscribed** coins in Redis with TTL 15s and a tiny ring buffer
- Alert engine checks Redis every second and emits Socket.IO `alert` events
- Rooms: `coin:{coinId}` for prices, `user:{userId}` for alerts
