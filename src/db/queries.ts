import { pool } from "./pg.js";

export const ensureUser = async (userId: string) => {
  await pool.query("insert into users(id) values($1) on conflict do nothing", [userId]);
};

export const addSubscription = async (userId: string, coinId: string) => {
  await pool.query("insert into subs(user_id, coin_id) values($1,$2) on conflict do nothing", [userId, coinId]);
};

export const getSubscribedCoinIds = async (): Promise<string[]> => {
  const { rows } = await pool.query("select distinct coin_id from subs");
  return rows.map(r => r.coin_id);
};

export const addAlert = async (userId: string, coinId: string, ruleType: string, params: any, cooldownSec: number) => {
  const { rows } = await pool.query(
    "insert into alerts(user_id, coin_id, rule_type, params, cooldown_sec) values($1,$2,$3,$4,$5) returning *",
    [userId, coinId, ruleType, params, cooldownSec]
  );
  return rows[0];
};

export const getActiveAlerts = async () => {
  const { rows } = await pool.query("select * from alerts where user_id is not null");
  return rows;
};

export const markTriggered = async (id: number) => {
  await pool.query("update alerts set last_triggered_at = now() where id=$1", [id]);
};


export async function getAlertsForCoin(coinId: string) {
  const { rows } = await pool.query(
    "SELECT * FROM alerts WHERE coin_id = $1",
    [coinId]
  );
  return rows;
}
