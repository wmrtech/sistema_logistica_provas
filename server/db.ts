import { eq, and, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users,
  funcionarios, InsertFuncionario,
  salas, InsertSala,
  tiposProva, InsertTipoProva,
  turmas, InsertTurma,
  provas, InsertProva,
  provaTurmas, InsertProvaTurma,
  provaSalas, InsertProvaSala,
  disponibilidades, InsertDisponibilidade,
  alocacoes, InsertAlocacao,
  ocorrencias, InsertOcorrencia
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ========== USER HELPERS ==========

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ========== FUNCIONÁRIOS HELPERS ==========

export async function createFuncionario(data: InsertFuncionario) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(funcionarios).values(data);
  return result;
}

export async function getAllFuncionarios() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(funcionarios).orderBy(desc(funcionarios.createdAt));
}

export async function getFuncionarioById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(funcionarios).where(eq(funcionarios.id, id)).limit(1);
  return result[0];
}

export async function updateFuncionario(id: number, data: Partial<InsertFuncionario>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.update(funcionarios).set(data).where(eq(funcionarios.id, id));
}

export async function deleteFuncionario(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.delete(funcionarios).where(eq(funcionarios.id, id));
}

// ========== SALAS HELPERS ==========

export async function createSala(data: InsertSala) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(salas).values(data);
}

export async function getAllSalas() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(salas).orderBy(desc(salas.createdAt));
}

export async function getSalaById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(salas).where(eq(salas.id, id)).limit(1);
  return result[0];
}

export async function updateSala(id: number, data: Partial<InsertSala>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.update(salas).set(data).where(eq(salas.id, id));
}

export async function deleteSala(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.delete(salas).where(eq(salas.id, id));
}

// ========== TIPOS DE PROVA HELPERS ==========

export async function createTipoProva(data: InsertTipoProva) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(tiposProva).values(data);
}

export async function getAllTiposProva() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(tiposProva).orderBy(desc(tiposProva.createdAt));
}

export async function getTipoProvaById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(tiposProva).where(eq(tiposProva.id, id)).limit(1);
  return result[0];
}

export async function updateTipoProva(id: number, data: Partial<InsertTipoProva>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.update(tiposProva).set(data).where(eq(tiposProva.id, id));
}

export async function deleteTipoProva(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.delete(tiposProva).where(eq(tiposProva.id, id));
}

// ========== TURMAS HELPERS ==========

export async function createTurma(data: InsertTurma) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(turmas).values(data);
}

export async function getAllTurmas() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(turmas).orderBy(desc(turmas.createdAt));
}

export async function getTurmaById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(turmas).where(eq(turmas.id, id)).limit(1);
  return result[0];
}

export async function updateTurma(id: number, data: Partial<InsertTurma>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.update(turmas).set(data).where(eq(turmas.id, id));
}

export async function deleteTurma(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.delete(turmas).where(eq(turmas.id, id));
}

// ========== PROVAS HELPERS ==========

export async function createProva(data: InsertProva) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(provas).values(data);
}

export async function getAllProvas() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(provas).orderBy(desc(provas.data));
}

export async function getProvaById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(provas).where(eq(provas.id, id)).limit(1);
  return result[0];
}

export async function getProvaByLinkPublico(linkPublico: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(provas).where(eq(provas.linkPublico, linkPublico)).limit(1);
  return result[0];
}

export async function updateProva(id: number, data: Partial<InsertProva>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.update(provas).set(data).where(eq(provas.id, id));
}

export async function deleteProva(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.delete(provas).where(eq(provas.id, id));
}

// ========== PROVA-TURMA HELPERS ==========

export async function addTurmaToProva(provaId: number, turmaId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(provaTurmas).values({ provaId, turmaId });
}

export async function getTurmasByProvaId(provaId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(provaTurmas).where(eq(provaTurmas.provaId, provaId));
}

export async function removeTurmaFromProva(provaId: number, turmaId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.delete(provaTurmas).where(
    and(eq(provaTurmas.provaId, provaId), eq(provaTurmas.turmaId, turmaId))
  );
}

// ========== PROVA-SALA HELPERS ==========

export async function addSalaToProva(provaId: number, salaId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(provaSalas).values({ provaId, salaId });
}

export async function getSalasByProvaId(provaId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(provaSalas).where(eq(provaSalas.provaId, provaId));
}

export async function removeSalaFromProva(provaId: number, salaId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.delete(provaSalas).where(
    and(eq(provaSalas.provaId, provaId), eq(provaSalas.salaId, salaId))
  );
}

// ========== DISPONIBILIDADE HELPERS ==========

export async function createDisponibilidade(data: InsertDisponibilidade) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(disponibilidades).values(data);
}

export async function getDisponibilidadesByProvaId(provaId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(disponibilidades).where(eq(disponibilidades.provaId, provaId));
}

export async function getDisponibilidadeByProvaAndFuncionario(provaId: number, funcionarioId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(disponibilidades).where(
    and(eq(disponibilidades.provaId, provaId), eq(disponibilidades.funcionarioId, funcionarioId))
  ).limit(1);
  return result[0];
}

export async function updateDisponibilidade(id: number, data: Partial<InsertDisponibilidade>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.update(disponibilidades).set(data).where(eq(disponibilidades.id, id));
}

// ========== ALOCAÇÃO HELPERS ==========

export async function createAlocacao(data: InsertAlocacao) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(alocacoes).values(data);
}

export async function getAlocacoesByProvaId(provaId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(alocacoes).where(eq(alocacoes.provaId, provaId));
}

export async function deleteAlocacoesByProvaId(provaId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.delete(alocacoes).where(eq(alocacoes.provaId, provaId));
}

export async function updateAlocacao(id: number, data: Partial<InsertAlocacao>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.update(alocacoes).set(data).where(eq(alocacoes.id, id));
}

export async function deleteAlocacao(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.delete(alocacoes).where(eq(alocacoes.id, id));
}

// ========== OCORRÊNCIAS HELPERS ==========

export async function createOcorrencia(data: InsertOcorrencia) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(ocorrencias).values(data);
}

export async function getOcorrenciasByProvaId(provaId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(ocorrencias).where(eq(ocorrencias.provaId, provaId)).orderBy(desc(ocorrencias.createdAt));
}

export async function getAllOcorrencias() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(ocorrencias).orderBy(desc(ocorrencias.createdAt));
}

export async function deleteOcorrencia(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.delete(ocorrencias).where(eq(ocorrencias.id, id));
}
