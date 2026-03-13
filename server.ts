import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { TradingBot } from "./src/server/bot.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize the Trading Bot
  const bot = new TradingBot();
  
  // API Routes
  app.get("/api/status", (req, res) => {
    res.json(bot.getStatus());
  });

  app.post("/api/credentials", (req, res) => {
    const { apiKey, secret, isPaperTrading, geminiKey, exchangeId } = req.body;
    bot.updateCredentials(apiKey, secret, isPaperTrading, exchangeId);
    res.json({ success: true });
  });

  app.post("/api/config", (req, res) => {
    const { targetProfitPercent, stopLossPercent, tradingAmount, maxDailyLossPercent } = req.body;
    bot.updateConfig({ targetProfitPercent, stopLossPercent, tradingAmount, maxDailyLossPercent });
    res.json({ success: true, config: bot.getConfig() });
  });

  app.post("/api/toggle", (req, res) => {
    const { active } = req.body;
    if (active) bot.start();
    else bot.stop();
    res.json({ success: true, active: bot.isActive() });
  });

  app.get("/api/logs", (req, res) => {
    res.json(bot.getLogs());
  });

  app.get("/api/history", (req, res) => {
    res.json(bot.getTradeHistory());
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
    // Start bot automatically if configured
    bot.start();
  });
}

startServer();
