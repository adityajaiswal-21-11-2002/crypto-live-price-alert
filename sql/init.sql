CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS subs (
  user_id UUID REFERENCES users(id),
  coin_id TEXT NOT NULL,
  PRIMARY KEY(user_id, coin_id)
);

CREATE TABLE IF NOT EXISTS alerts (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  coin_id TEXT NOT NULL,
  rule_type TEXT NOT NULL,            -- price_above, price_below
  params JSONB NOT NULL,
  cooldown_sec INT DEFAULT 60,
  last_triggered_at TIMESTAMP
);
