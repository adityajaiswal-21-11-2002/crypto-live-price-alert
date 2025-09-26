import fs from "fs";
import pg from "pg";

export const pool = new pg.Pool({
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT || 5432),
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
  ssl: {
    rejectUnauthorized: true,
    ca: process.env.PG_CA_CERT_PATH
      ? fs.readFileSync(process.env.PG_CA_CERT_PATH).toString()
      : undefined,
  },
});

export const initPG = async () => {
  await pool.query("select version()");
  console.log("Postgres connected ✅");
};
