import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import type { Express, Request, Response } from "express";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";

// Removed external SDK import to eliminate server dependency

export function registerOAuthRoutes(app: Express) {
  // Converted OAuth callback to a Local Login bypass
  app.get("/api/oauth/callback", async (req: Request, res: Response) => {
    try {
      // 1. Define a local admin user
      const localUser = {
        openId: "local-admin-id",
        name: "Admin Local",
        email: "admin@local.com",
        loginMethod: "local",
      };

      // 2. Ensure this user exists in the local database
      await db.upsertUser({
        openId: localUser.openId,
        name: localUser.name,
        email: localUser.email,
        loginMethod: localUser.loginMethod,
        lastSignedIn: new Date(),
      });

      // 3. Create a dummy session token for local development
      // Note: Since we removed the SDK, we are using a simple string or mock token.
      // Ensure your middleware allows this token or is disabled for verification.
      const sessionToken = "local-dev-session-token";

      // 4. Set the cookie to fix "[Auth] Missing session cookie"
      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });

      console.log("[Auth] Local login successful. Session cookie set.");
      
      // 5. Redirect to the application
      res.redirect(302, "/");
    } catch (error) {
      console.error("[Auth] Local login failed", error);
      res.status(500).json({ error: "Local login failed" });
    }
  });
}