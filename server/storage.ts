import { users, type User, type InsertUser, clientesPF, clientesPJ, type ClientePF, type ClientePJ } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";

const PostgresSessionStore = connectPg(session);
const scryptAsync = promisify(scrypt);

// Função para hash de senha, igual à do auth.ts
async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

// Interface para operações de armazenamento
export interface IStorage {
  // Usuários
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Clientes Pessoa Física
  getClientePF(id: number): Promise<ClientePF | undefined>;
  getClientePFByCPF(cpf: string): Promise<ClientePF | undefined>;
  getAllClientesPF(): Promise<ClientePF[]>;
  createClientePF(cliente: Omit<ClientePF, "id">): Promise<ClientePF>;
  
  // Clientes Pessoa Jurídica
  getClientePJ(id: number): Promise<ClientePJ | undefined>;
  getClientePJByCNPJ(cnpj: string): Promise<ClientePJ | undefined>;
  getAllClientesPJ(): Promise<ClientePJ[]>;
  createClientePJ(cliente: Omit<ClientePJ, "id">): Promise<ClientePJ>;
  
  // Armazenamento de sessão
  sessionStore: any;
}

// Implementação de armazenamento usando banco de dados
export class DatabaseStorage implements IStorage {
  sessionStore: any;
  
  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
    
    // Criar usuário admin padrão
    this.createDefaultAdmin();
  }
  
  private async createDefaultAdmin() {
    try {
      // Verifica se já existe um usuário admin
      const existingAdmin = await this.getUserByUsername('admin');
      if (!existingAdmin) {
        // Hash a senha "admin123"
        const hashedPassword = await hashPassword("admin123");
        
        const adminUser: InsertUser = {
          username: 'admin',
          password: hashedPassword,
          nome_completo: 'Administrador do Sistema',
          email: 'admin@juridtech.com',
          papel: 'administrador',
        };
        
        await this.createUser(adminUser);
        console.log("Usuário admin criado com sucesso - Login: admin, Senha: admin123");
      }
    } catch (error) {
      console.error("Erro ao criar usuário admin:", error);
    }
  }
  
  // Implementação de métodos para usuários
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const userWithDefaults = {
      ...insertUser,
      papel: insertUser.papel || 'usuario',
    };
    
    const [user] = await db.insert(users).values(userWithDefaults).returning();
    return user;
  }
  
  // Implementação de métodos para clientes pessoa física
  async getClientePF(id: number): Promise<ClientePF | undefined> {
    const [cliente] = await db.select().from(clientesPF).where(eq(clientesPF.id, id));
    return cliente || undefined;
  }
  
  async getClientePFByCPF(cpf: string): Promise<ClientePF | undefined> {
    const [cliente] = await db.select().from(clientesPF).where(eq(clientesPF.cpf, cpf));
    return cliente || undefined;
  }
  
  async getAllClientesPF(): Promise<ClientePF[]> {
    return await db.select().from(clientesPF);
  }
  
  async createClientePF(cliente: Omit<ClientePF, "id">): Promise<ClientePF> {
    const [newCliente] = await db.insert(clientesPF).values(cliente).returning();
    return newCliente;
  }
  
  // Implementação de métodos para clientes pessoa jurídica
  async getClientePJ(id: number): Promise<ClientePJ | undefined> {
    const [cliente] = await db.select().from(clientesPJ).where(eq(clientesPJ.id, id));
    return cliente || undefined;
  }
  
  async getClientePJByCNPJ(cnpj: string): Promise<ClientePJ | undefined> {
    const [cliente] = await db.select().from(clientesPJ).where(eq(clientesPJ.cnpj, cnpj));
    return cliente || undefined;
  }
  
  async getAllClientesPJ(): Promise<ClientePJ[]> {
    return await db.select().from(clientesPJ);
  }
  
  async createClientePJ(cliente: Omit<ClientePJ, "id">): Promise<ClientePJ> {
    const [newCliente] = await db.insert(clientesPJ).values(cliente).returning();
    return newCliente;
  }
}

export const storage = new DatabaseStorage();
