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

describe("Provas Router", () => {
  it("should list provas", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.provas.list();

    expect(Array.isArray(result)).toBe(true);
  });

  it("should create a new prova with link publico", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    // First create dependencies
    await caller.tiposProva.create({
      nome: "Prova Final",
      duracao: 120,
      requisitos: "Calculadora",
    });

    await caller.turmas.create({
      nome: "Turma A",
      curso: "Matemática",
      quantidadeAlunos: 30,
    });

    await caller.salas.create({
      nome: "Sala 101",
      capacidade: 40,
      bloco: "A",
    });

    const tiposProva = await caller.tiposProva.list();
    const turmas = await caller.turmas.list();
    const salas = await caller.salas.list();

    const result = await caller.provas.create({
      nome: "Prova de Matemática",
      data: new Date().toISOString(),
      horario: "14:00",
      tipoProvaId: tiposProva[0].id,
      turmaIds: [turmas[0].id],
      salaIds: [salas[0].id],
    });

    expect(result.success).toBe(true);
    expect(result.linkPublico).toBeDefined();
    expect(typeof result.linkPublico).toBe("string");
    expect(result.linkPublico!.length).toBeGreaterThan(0);
  });
});

describe("Distribuicao Router", () => {
  it("should execute automatic distribution", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    // Create funcionarios
    await caller.funcionarios.create({
      nome: "Aplicador 1",
      email: "aplicador1@example.com",
      tipo: "aplicador",
      experiencia: 3,
    });

    await caller.funcionarios.create({
      nome: "Fiscal 1",
      email: "fiscal1@example.com",
      tipo: "fiscal",
      experiencia: 2,
    });

    // Create prova
    const tiposProva = await caller.tiposProva.list();
    const turmas = await caller.turmas.list();
    const salas = await caller.salas.list();

    if (tiposProva.length > 0 && turmas.length > 0 && salas.length > 0) {
      const prova = await caller.provas.create({
        nome: "Prova Teste Distribuição",
        data: new Date().toISOString(),
        horario: "10:00",
        tipoProvaId: tiposProva[0].id,
        turmaIds: [turmas[0].id],
        salaIds: [salas[0].id],
      });

      // Register disponibilidade
      const funcionarios = await caller.funcionarios.list();
      for (const func of funcionarios) {
        await caller.disponibilidade.submit({
          linkPublico: prova.linkPublico!,
          funcionarioId: func.id,
          disponivel: true,
        });
      }

      // Execute distribution
      const result = await caller.distribuicao.executar({
        provaId: prova.provaId,
      });

      expect(result.success).toBe(true);
      expect(result.aplicadoresAlocados).toBeGreaterThanOrEqual(0);
      expect(result.fiscaisAlocados).toBeGreaterThanOrEqual(0);
    }
  });
});
