import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, datetime } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Funcionários (aplicadores e fiscais)
 */
export const funcionarios = mysqlTable("funcionarios", {
  id: int("id").autoincrement().primaryKey(),
  nome: varchar("nome", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  telefone: varchar("telefone", { length: 20 }),
  tipo: mysqlEnum("tipo", ["aplicador", "fiscal"]).notNull(),
  experiencia: int("experiencia").default(0), // anos de experiência
  ativo: boolean("ativo").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Funcionario = typeof funcionarios.$inferSelect;
export type InsertFuncionario = typeof funcionarios.$inferInsert;

/**
 * Salas
 */
export const salas = mysqlTable("salas", {
  id: int("id").autoincrement().primaryKey(),
  nome: varchar("nome", { length: 255 }).notNull(),
  capacidade: int("capacidade").notNull(),
  bloco: varchar("bloco", { length: 50 }),
  localizacao: text("localizacao"),
  ativa: boolean("ativa").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Sala = typeof salas.$inferSelect;
export type InsertSala = typeof salas.$inferInsert;

/**
 * Tipos de Prova
 */
export const tiposProva = mysqlTable("tipos_prova", {
  id: int("id").autoincrement().primaryKey(),
  nome: varchar("nome", { length: 255 }).notNull(),
  duracao: int("duracao").notNull(), // duração em minutos
  requisitos: text("requisitos"),
  ativo: boolean("ativo").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TipoProva = typeof tiposProva.$inferSelect;
export type InsertTipoProva = typeof tiposProva.$inferInsert;

/**
 * Turmas
 */
export const turmas = mysqlTable("turmas", {
  id: int("id").autoincrement().primaryKey(),
  nome: varchar("nome", { length: 255 }).notNull(),
  curso: varchar("curso", { length: 255 }),
  quantidadeAlunos: int("quantidadeAlunos").notNull(),
  ativa: boolean("ativa").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Turma = typeof turmas.$inferSelect;
export type InsertTurma = typeof turmas.$inferInsert;

/**
 * Provas
 */
export const provas = mysqlTable("provas", {
  id: int("id").autoincrement().primaryKey(),
  nome: varchar("nome", { length: 255 }).notNull(),
  data: datetime("data").notNull(),
  horario: varchar("horario", { length: 10 }).notNull(), // formato HH:MM
  tipoProvaId: int("tipoProvaId").notNull(),
  status: mysqlEnum("status", ["planejada", "em_andamento", "concluida", "cancelada"]).default("planejada").notNull(),
  linkPublico: varchar("linkPublico", { length: 255 }).unique(),
  distribuicaoRealizada: boolean("distribuicaoRealizada").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Prova = typeof provas.$inferSelect;
export type InsertProva = typeof provas.$inferInsert;

/**
 * Relação Prova-Turma (uma prova pode ter várias turmas)
 */
export const provaTurmas = mysqlTable("prova_turmas", {
  id: int("id").autoincrement().primaryKey(),
  provaId: int("provaId").notNull(),
  turmaId: int("turmaId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ProvaTurma = typeof provaTurmas.$inferSelect;
export type InsertProvaTurma = typeof provaTurmas.$inferInsert;

/**
 * Relação Prova-Sala (uma prova pode usar várias salas)
 */
export const provaSalas = mysqlTable("prova_salas", {
  id: int("id").autoincrement().primaryKey(),
  provaId: int("provaId").notNull(),
  salaId: int("salaId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ProvaSala = typeof provaSalas.$inferSelect;
export type InsertProvaSala = typeof provaSalas.$inferInsert;

/**
 * Disponibilidade dos funcionários
 */
export const disponibilidades = mysqlTable("disponibilidades", {
  id: int("id").autoincrement().primaryKey(),
  provaId: int("provaId").notNull(),
  funcionarioId: int("funcionarioId").notNull(),
  disponivel: boolean("disponivel").notNull(),
  observacoes: text("observacoes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Disponibilidade = typeof disponibilidades.$inferSelect;
export type InsertDisponibilidade = typeof disponibilidades.$inferInsert;

/**
 * Distribuição/Alocação de funcionários
 */
export const alocacoes = mysqlTable("alocacoes", {
  id: int("id").autoincrement().primaryKey(),
  provaId: int("provaId").notNull(),
  funcionarioId: int("funcionarioId").notNull(),
  salaId: int("salaId"),
  tipo: mysqlEnum("tipo", ["aplicador", "fiscal"]).notNull(),
  notificado: boolean("notificado").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Alocacao = typeof alocacoes.$inferSelect;
export type InsertAlocacao = typeof alocacoes.$inferInsert;

/**
 * Ocorrências pós-prova
 */
export const ocorrencias = mysqlTable("ocorrencias", {
  id: int("id").autoincrement().primaryKey(),
  provaId: int("provaId").notNull(),
  salaId: int("salaId"),
  funcionarioId: int("funcionarioId"),
  descricao: text("descricao").notNull(),
  tipo: mysqlEnum("tipo", ["atraso", "falta", "problema_tecnico", "indisciplina", "outro"]).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Ocorrencia = typeof ocorrencias.$inferSelect;
export type InsertOcorrencia = typeof ocorrencias.$inferInsert;
