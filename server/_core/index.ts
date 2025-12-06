import "dotenv/config";
import express, { Request, Response } from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import * as db from "../db";
// import { getSessionCookieOptions } from "./cookies"; // REMOVIDO: Vamos definir manualmente
import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  
  // ============================================================
  // ROTA DE LOGIN LOCAL (CORRIGIDA)
  // ============================================================
  app.get("/api/oauth/callback", async (req: Request, res: Response) => {
    try {
      console.log("[Auth] Iniciando login local...");
      
      const localUser = {
        openId: process.env.OWNER_OPEN_ID || "admin-local",
        name: process.env.OWNER_NAME || "Admin Local",
        email: "admin@local.com",
        loginMethod: "local",
      };

      // 1. Garante usuário no banco
      await db.upsertUser({
        openId: localUser.openId,
        name: localUser.name,
        email: localUser.email,
        loginMethod: localUser.loginMethod,
        lastSignedIn: new Date(),
      });

      // 2. Token Simples
      const sessionToken = JSON.stringify({ 
        id: localUser.openId,
        name: localUser.name,
        timestamp: Date.now() 
      });

      // 3. Define Cookie (CORREÇÃO AQUI: secure: false)
      res.cookie(COOKIE_NAME, sessionToken, { 
        maxAge: ONE_YEAR_MS,
        httpOnly: true,     // Javascript não acessa (segurança)
        secure: false,      // CRUCIAL: Permite rodar em HTTP (localhost)
        sameSite: "lax",    // Permite redirecionamento normal
        path: "/"           // Válido para todo o site
      });

      console.log("[Auth] Cookie definido. Redirecionando para Home...");
      res.redirect(302, "/");
    } catch (error) {
      console.error("[Auth] Erro fatal no login:", error);
      res.status(500).send("Erro no login local. Verifique o console.");
    }
  });

  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);