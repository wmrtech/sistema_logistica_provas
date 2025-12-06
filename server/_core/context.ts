import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { COOKIE_NAME } from "@shared/const";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;

  try {
    const req = opts.req;
    
    // 1. Tenta recuperar o token (seja via cookie-parser ou header bruto)
    let token = req.cookies?.[COOKIE_NAME];
    
    if (!token && req.headers.cookie) {
      const match = req.headers.cookie.match(new RegExp(`(^| )${COOKIE_NAME}=([^;]+)`));
      if (match) token = decodeURIComponent(match[2]);
    }

    if (token) {
      // 2. Verifica se é o nosso "Token Local" (que começa com '{' pois é um JSON)
      // Tokens JWS reais geralmente são strings aleatórias longas sem '{' no início
      if (token.startsWith("{") || token.startsWith("%7B")) {
        try {
          const tokenStr = token.startsWith("%") ? decodeURIComponent(token) : token;
          const sessionData = JSON.parse(tokenStr);

          if (sessionData && sessionData.id) {
            // 3. Sucesso! Reconstrói o usuário para o sistema
            // Usamos ID: 1 pois é o primeiro usuário criado no banco novo
            user = {
              id: 1, 
              openId: sessionData.id,
              name: sessionData.name || "Admin Local",
              email: "admin@local.com",
              role: "admin", // Garante permissões de admin
              loginMethod: "local",
              createdAt: new Date(),
              updatedAt: new Date(),
              lastSignedIn: new Date(),
            } as User;
            
            // console.log("[Auth] Usuário autenticado via Token Local:", user.name);
          }
        } catch (parseError) {
          console.error("[Auth] Erro ao processar token local:", parseError);
        }
      } else {
        console.warn("[Auth] Token ignorado (formato inválido para modo local).");
      }
    }
  } catch (error) {
    console.error("[Auth] Erro no contexto:", error);
    user = null;
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}