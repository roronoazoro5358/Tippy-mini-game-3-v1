import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware to parse incoming JSON payloads
  app.use(express.json({ limit: "5mb" }));

  // 1. API: Save boundaries to the physical game files
  app.post("/api/save-boundaries", (req, res) => {
    try {
      const { inside, outside } = req.body;
      if (!Array.isArray(inside) || !Array.isArray(outside)) {
        res.status(400).json({ error: "Invalid boundaries payload. Both 'inside' and 'outside' must be arrays." });
        return;
      }

      // Root path to the src/boundaries.json file in the workspace
      const filePath = path.join(process.cwd(), "src", "boundaries.json");
      
      fs.writeFileSync(filePath, JSON.stringify({ inside, outside }, null, 2), "utf8");
      
      console.log("[Server] Boundaries successfully written to src/boundaries.json");
      res.json({ 
        success: true, 
        message: "Successfully saved boundaries to physical game files!" 
      });
    } catch (error: any) {
      console.error("[Server] Error saving boundaries:", error);
      res.status(500).json({ error: error.message || "Internal Server Error" });
    }
  });

  // 2. Health check route
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // 3. Setup static files / Vite middleware
  if (process.env.NODE_ENV !== "production") {
    console.log("[Server] Running in DEVELOPMENT mode with Vite Middleware HMR wrapper");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("[Server] Running in PRODUCTION mode serving compiled assets");
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Game running on http://localhost:${PORT}`);
  });
}

startServer();
