import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { nanoid } from "nanoid";
import * as db from "./db";
import { TRPCError } from "@trpc/server";

// Middleware para verificar se o usuário é admin
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Acesso negado. Apenas administradores.' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ========== FUNCIONÁRIOS ==========
  funcionarios: router({
    list: adminProcedure.query(async () => {
      return await db.getAllFuncionarios();
    }),
    
    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getFuncionarioById(input.id);
      }),
    
    create: adminProcedure
      .input(z.object({
        nome: z.string().min(1),
        email: z.string().email(),
        telefone: z.string().optional(),
        tipo: z.enum(["aplicador", "fiscal"]),
        experiencia: z.number().default(0),
      }))
      .mutation(async ({ input }) => {
        await db.createFuncionario(input);
        return { success: true };
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        nome: z.string().min(1).optional(),
        email: z.string().email().optional(),
        telefone: z.string().optional(),
        tipo: z.enum(["aplicador", "fiscal"]).optional(),
        experiencia: z.number().optional(),
        ativo: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateFuncionario(id, data);
        return { success: true };
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteFuncionario(input.id);
        return { success: true };
      }),
  }),

  // ========== SALAS ==========
  salas: router({
    list: adminProcedure.query(async () => {
      return await db.getAllSalas();
    }),
    
    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getSalaById(input.id);
      }),
    
    create: adminProcedure
      .input(z.object({
        nome: z.string().min(1),
        capacidade: z.number().min(1),
        bloco: z.string().optional(),
        localizacao: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.createSala(input);
        return { success: true };
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        nome: z.string().min(1).optional(),
        capacidade: z.number().min(1).optional(),
        bloco: z.string().optional(),
        localizacao: z.string().optional(),
        ativa: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateSala(id, data);
        return { success: true };
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteSala(input.id);
        return { success: true };
      }),
  }),

  // ========== TIPOS DE PROVA ==========
  tiposProva: router({
    list: adminProcedure.query(async () => {
      return await db.getAllTiposProva();
    }),
    
    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getTipoProvaById(input.id);
      }),
    
    create: adminProcedure
      .input(z.object({
        nome: z.string().min(1),
        duracao: z.number().min(1),
        requisitos: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.createTipoProva(input);
        return { success: true };
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        nome: z.string().min(1).optional(),
        duracao: z.number().min(1).optional(),
        requisitos: z.string().optional(),
        ativo: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateTipoProva(id, data);
        return { success: true };
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteTipoProva(input.id);
        return { success: true };
      }),
  }),

  // ========== TURMAS ==========
  turmas: router({
    list: adminProcedure.query(async () => {
      return await db.getAllTurmas();
    }),
    
    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getTurmaById(input.id);
      }),
    
    create: adminProcedure
      .input(z.object({
        nome: z.string().min(1),
        curso: z.string().optional(),
        quantidadeAlunos: z.number().min(1),
      }))
      .mutation(async ({ input }) => {
        await db.createTurma(input);
        return { success: true };
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        nome: z.string().min(1).optional(),
        curso: z.string().optional(),
        quantidadeAlunos: z.number().min(1).optional(),
        ativa: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateTurma(id, data);
        return { success: true };
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteTurma(input.id);
        return { success: true };
      }),
  }),

  // ========== PROVAS ==========
  provas: router({
    list: adminProcedure.query(async () => {
      return await db.getAllProvas();
    }),
    
    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const prova = await db.getProvaById(input.id);
        if (!prova) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Prova não encontrada' });
        }
        
        // Buscar turmas e salas relacionadas
        const turmasRelacao = await db.getTurmasByProvaId(input.id);
        const salasRelacao = await db.getSalasByProvaId(input.id);
        
        return {
          ...prova,
          turmas: turmasRelacao,
          salas: salasRelacao,
        };
      }),
    
    getByLinkPublico: publicProcedure
      .input(z.object({ linkPublico: z.string() }))
      .query(async ({ input }) => {
        const prova = await db.getProvaByLinkPublico(input.linkPublico);
        if (!prova) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Prova não encontrada' });
        }
        return prova;
      }),
    
    create: adminProcedure
      .input(z.object({
        nome: z.string().min(1),
        data: z.string(), // formato ISO
        horario: z.string(),
        tipoProvaId: z.number(),
        turmaIds: z.array(z.number()),
        salaIds: z.array(z.number()),
      }))
      .mutation(async ({ input }) => {
        const { turmaIds, salaIds, ...provaData } = input;
        
        // Gerar link público único
        const linkPublico = nanoid(10);
        
        // Criar prova
        const result = await db.createProva({
          ...provaData,
          linkPublico,
          data: new Date(provaData.data),
        });
        
        const provaId = Number(result[0].insertId);
        
        // Adicionar turmas
        for (const turmaId of turmaIds) {
          await db.addTurmaToProva(provaId, turmaId);
        }
        
        // Adicionar salas
        for (const salaId of salaIds) {
          await db.addSalaToProva(provaId, salaId);
        }
        
        return { success: true, provaId, linkPublico };
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        nome: z.string().min(1).optional(),
        data: z.string().optional(),
        horario: z.string().optional(),
        tipoProvaId: z.number().optional(),
        status: z.enum(["planejada", "em_andamento", "concluida", "cancelada"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, data, ...rest } = input;
        const updateData = data ? { ...rest, data: new Date(data) } : rest;
        await db.updateProva(id, updateData);
        return { success: true };
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteProva(input.id);
        return { success: true };
      }),
  }),

  // ========== DISPONIBILIDADE ==========
  disponibilidade: router({
    submit: publicProcedure
      .input(z.object({
        linkPublico: z.string(),
        funcionarioId: z.number(),
        disponivel: z.boolean(),
        observacoes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { linkPublico, ...data } = input;
        
        // Buscar prova pelo link público
        const prova = await db.getProvaByLinkPublico(linkPublico);
        if (!prova) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Prova não encontrada' });
        }
        
        // Verificar se já existe disponibilidade
        const existente = await db.getDisponibilidadeByProvaAndFuncionario(prova.id, data.funcionarioId);
        
        if (existente) {
          // Atualizar
          await db.updateDisponibilidade(existente.id, data);
        } else {
          // Criar
          await db.createDisponibilidade({
            provaId: prova.id,
            ...data,
          });
        }
        
        return { success: true };
      }),
    
    listByProva: adminProcedure
      .input(z.object({ provaId: z.number() }))
      .query(async ({ input }) => {
        return await db.getDisponibilidadesByProvaId(input.provaId);
      }),
  }),

  // ========== DISTRIBUIÇÃO/ALOCAÇÃO ==========
  distribuicao: router({
    executar: adminProcedure
      .input(z.object({ provaId: z.number() }))
      .mutation(async ({ input }) => {
        const { provaId } = input;
        
        // Buscar prova
        const prova = await db.getProvaById(provaId);
        if (!prova) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Prova não encontrada' });
        }
        
        // Buscar turmas da prova
        const turmasRelacao = await db.getTurmasByProvaId(provaId);
        const turmasIds = turmasRelacao.map(t => t.turmaId);
        const turmas = await Promise.all(turmasIds.map(id => db.getTurmaById(id)));
        
        // Calcular total de alunos
        const totalAlunos = turmas.reduce((sum, t) => sum + (t?.quantidadeAlunos || 0), 0);
        
        // Calcular necessidade de aplicadores (1 para cada 20 alunos)
        const numAplicadores = Math.ceil(totalAlunos / 20);
        
        // Buscar salas da prova
        const salasRelacao = await db.getSalasByProvaId(provaId);
        const salasIds = salasRelacao.map(s => s.salaId);
        const salas = await Promise.all(salasIds.map(id => db.getSalaById(id)));
        
        // Agrupar salas por bloco
        const blocos = new Set(salas.filter(s => s?.bloco).map(s => s!.bloco));
        const numFiscais = blocos.size || 1; // 1 fiscal por bloco
        
        // Buscar disponibilidades
        const disponibilidades = await db.getDisponibilidadesByProvaId(provaId);
        const disponiveis = disponibilidades.filter(d => d.disponivel);
        
        // Buscar funcionários disponíveis
        const funcionariosDisponiveis = await Promise.all(
          disponiveis.map(d => db.getFuncionarioById(d.funcionarioId))
        );
        
        const aplicadoresDisponiveis = funcionariosDisponiveis
          .filter(f => f && f.tipo === 'aplicador')
          .sort((a, b) => (b?.experiencia || 0) - (a?.experiencia || 0));
        
        const fiscaisDisponiveis = funcionariosDisponiveis
          .filter(f => f && f.tipo === 'fiscal')
          .sort((a, b) => (b?.experiencia || 0) - (a?.experiencia || 0));
        
        // Limpar alocações anteriores
        await db.deleteAlocacoesByProvaId(provaId);
        
        // Alocar aplicadores
        const alocacoesAplicadores = aplicadoresDisponiveis.slice(0, numAplicadores);
        for (const func of alocacoesAplicadores) {
          if (func) {
            await db.createAlocacao({
              provaId,
              funcionarioId: func.id,
              tipo: 'aplicador',
              salaId: null,
            });
          }
        }
        
        // Alocar fiscais
        const alocacoesFiscais = fiscaisDisponiveis.slice(0, numFiscais);
        for (const func of alocacoesFiscais) {
          if (func) {
            await db.createAlocacao({
              provaId,
              funcionarioId: func.id,
              tipo: 'fiscal',
              salaId: null,
            });
          }
        }
        
        // Marcar distribuição como realizada
        await db.updateProva(provaId, { distribuicaoRealizada: true });
        
        return {
          success: true,
          aplicadoresAlocados: alocacoesAplicadores.length,
          aplicadoresNecessarios: numAplicadores,
          fiscaisAlocados: alocacoesFiscais.length,
          fiscaisNecessarios: numFiscais,
        };
      }),
    
    listar: adminProcedure
      .input(z.object({ provaId: z.number() }))
      .query(async ({ input }) => {
        return await db.getAlocacoesByProvaId(input.provaId);
      }),
    
    atualizar: adminProcedure
      .input(z.object({
        id: z.number(),
        salaId: z.number().optional(),
        notificado: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateAlocacao(id, data);
        return { success: true };
      }),
    
    remover: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteAlocacao(input.id);
        return { success: true };
      }),
    
    adicionar: adminProcedure
      .input(z.object({
        provaId: z.number(),
        funcionarioId: z.number(),
        tipo: z.enum(["aplicador", "fiscal"]),
        salaId: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.createAlocacao(input);
        return { success: true };
      }),
  }),

  // ========== OCORRÊNCIAS ==========
  ocorrencias: router({
    list: adminProcedure.query(async () => {
      return await db.getAllOcorrencias();
    }),
    
    listByProva: adminProcedure
      .input(z.object({ provaId: z.number() }))
      .query(async ({ input }) => {
        return await db.getOcorrenciasByProvaId(input.provaId);
      }),
    
    create: adminProcedure
      .input(z.object({
        provaId: z.number(),
        salaId: z.number().optional(),
        funcionarioId: z.number().optional(),
        descricao: z.string().min(1),
        tipo: z.enum(["atraso", "falta", "problema_tecnico", "indisciplina", "outro"]),
      }))
      .mutation(async ({ input }) => {
        await db.createOcorrencia(input);
        return { success: true };
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteOcorrencia(input.id);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
