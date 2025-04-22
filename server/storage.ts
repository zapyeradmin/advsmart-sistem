import { users, type User, type InsertUser } from "@shared/schema";
import session from "express-session";
import createMemoryStore from "memorystore";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";

const MemoryStore = createMemoryStore(session);
const scryptAsync = promisify(scrypt);

// Função para hash de senha, igual à do auth.ts
async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

// modify the interface with any CRUD methods
// you might need
export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  sessionStore: any; // Tipo simplificado para evitar problemas com session.SessionStore
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  currentId: number;
  sessionStore: any; // Simplificado para evitar problemas de tipo

  constructor() {
    this.users = new Map();
    this.currentId = 1;
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000, // prune expired entries every 24h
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

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentId++;
    // Garante que papel tem um valor padrão
    const userWithDefaults = {
      ...insertUser,
      papel: insertUser.papel || 'usuario',
    };
    
    const user: User = { ...userWithDefaults, id };
    this.users.set(id, user);
    return user;
  }
}

export const storage = new MemStorage();
