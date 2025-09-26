import axios from "axios";

// 🔒 Hardcoded values
const baseURL = process.env.COINGECKO_API_BASE;
const apiKey = process.env.COINGECKO_API_KEY; 

const api = axios.create({
  baseURL,
  headers: {
    "x-cg-demo-api-key": apiKey,
  },
});

export async function fetchMarkets(coinIds: string[]) {
  try {
    const { data } = await api.get("/coins/markets", {
      params: {
        vs_currency: "usd",
        ids: coinIds.join(","),
      },
    });
    console.log("Fetched prices:", data.map((c: any) => `${c.id}: $${c.current_price}`));
    return data;
  } catch (err) {
    console.error("CoinGecko API error:", err);
    throw err;
  }
}
