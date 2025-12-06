import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@example.com",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return ctx;
}

describe("Funcionarios Router", () => {
  it("should create a new funcionario", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.funcionarios.create({
      nome: "João Silva",
      email: "joao@example.com",
      telefone: "11999999999",
      tipo: "aplicador",
      experiencia: 5,
    });

    expect(result).toEqual({ success: true });
  });

  it("should list funcionarios", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.funcionarios.list();

    expect(Array.isArray(result)).toBe(true);
  });

  it("should reject non-admin users", async () => {
    const ctx = createAdminContext();
    ctx.user!.role = "user";
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.funcionarios.create({
        nome: "Test",
        email: "test@example.com",
        tipo: "aplicador",
        experiencia: 0,
      })
    ).rejects.toThrow("Acesso negado");
  });
});
