import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { clientesPF, clientesPJ } from "@shared/schema";
import { z } from "zod";

// Esquema para validação dos dados do formulário de cliente pessoa física
const clientePFSchema = z.object({
  foto: z.string().optional(),
  cpf: z.string().min(11).max(11),
  nome_completo: z.string().min(3),
  origem_id: z.string().optional(),
  parceiro_id: z.string().optional(),
  renda: z.string().optional(),
  nome_mae: z.string().optional(),
  naturalidade: z.string().optional(),
  documentos: z.string().optional(),
  anotacoes: z.string().optional(),
  rg: z.string().optional(),
  data_nascimento: z.string().optional(),
  estado_civil_id: z.string().optional(),
  profissao: z.string().optional(),
  sexo_id: z.string().optional(),
  nacionalidade: z.string().optional(),
  telefone_whatsapp: z.string().min(10),
  email: z.string().email(),
  cep: z.string().min(8),
  pais: z.string(),
  endereco: z.string(),
  cidade: z.string(),
  estado: z.string().length(2)
});

// Esquema para validação dos dados do formulário de cliente pessoa jurídica
const clientePJSchema = z.object({
  foto: z.string().optional(),
  cnpj: z.string().min(14).max(14),
  razao_social: z.string().min(3),
  nome_fantasia: z.string().optional(),
  nome_empresario: z.string().optional(),
  cpf_empresario: z.string().optional(),
  ramo_atividade: z.string().optional(),
  origem_id: z.string().optional(),
  parceiro_id: z.string().optional(),
  faturamento: z.string().optional(),
  data_constituicao: z.string().optional(),
  documentos: z.string().optional(),
  anotacoes: z.string().optional(),
  telefone_whatsapp: z.string().min(10),
  email: z.string().email(),
  cep: z.string().min(8),
  pais: z.string(),
  endereco: z.string(),
  cidade: z.string(),
  estado: z.string().length(2)
});

export async function registerRoutes(app: Express): Promise<Server> {
  // sets up /api/register, /api/login, /api/logout, /api/user
  setupAuth(app);

  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  // Setup endpoint - Can be used to initialize default data
  app.get("/api/setup", (_req, res) => {
    res.status(200).json({ setup: "completed" });
  });

  // API para clientes pessoa física
  app.get("/api/clientes/pf", async (_req, res) => {
    try {
      const clientes = await storage.getAllClientesPF();
      res.status(200).json(clientes);
    } catch (error) {
      console.error("Erro ao buscar clientes PF:", error);
      res.status(500).json({ error: "Erro ao buscar clientes." });
    }
  });

  app.get("/api/clientes/pf/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }

      const cliente = await storage.getClientePF(id);
      if (!cliente) {
        return res.status(404).json({ error: "Cliente não encontrado." });
      }

      res.status(200).json(cliente);
    } catch (error) {
      console.error("Erro ao buscar cliente PF:", error);
      res.status(500).json({ error: "Erro ao buscar cliente." });
    }
  });

  app.post("/api/clientes/pf", async (req: Request, res: Response) => {
    try {
      // Validar os dados do cliente
      const clienteData = clientePFSchema.safeParse(req.body);
      
      if (!clienteData.success) {
        return res.status(400).json({ 
          error: "Dados inválidos", 
          details: clienteData.error.errors 
        });
      }
      
      // Verificar se já existe um cliente com o mesmo CPF
      const existingCliente = await storage.getClientePFByCPF(clienteData.data.cpf);
      if (existingCliente) {
        return res.status(400).json({ error: "Já existe um cliente com este CPF." });
      }
      
      // Preparar os dados para a inserção no banco
      const clienteToInsert: any = {
        ...clienteData.data,
        // Converter origem_id e parceiro_id para números, se não forem null
        origem_id: clienteData.data.origem_id ? parseInt(clienteData.data.origem_id) : null,
        parceiro_id: clienteData.data.parceiro_id ? parseInt(clienteData.data.parceiro_id) : null,
        estado_civil_id: clienteData.data.estado_civil_id ? parseInt(clienteData.data.estado_civil_id) : null,
        sexo_id: clienteData.data.sexo_id ? parseInt(clienteData.data.sexo_id) : null,
        // Converter renda para decimal se não for null
        renda: clienteData.data.renda ? parseFloat(clienteData.data.renda) : null,
      };
      
      // Criar o cliente
      const newCliente = await storage.createClientePF(clienteToInsert);
      
      res.status(201).json(newCliente);
    } catch (error) {
      console.error("Erro ao criar cliente PF:", error);
      res.status(500).json({ error: "Erro ao criar cliente." });
    }
  });

  // API para clientes pessoa jurídica
  app.get("/api/clientes/pj", async (_req, res) => {
    try {
      const clientes = await storage.getAllClientesPJ();
      res.status(200).json(clientes);
    } catch (error) {
      console.error("Erro ao buscar clientes PJ:", error);
      res.status(500).json({ error: "Erro ao buscar clientes." });
    }
  });

  app.get("/api/clientes/pj/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }

      const cliente = await storage.getClientePJ(id);
      if (!cliente) {
        return res.status(404).json({ error: "Cliente não encontrado." });
      }

      res.status(200).json(cliente);
    } catch (error) {
      console.error("Erro ao buscar cliente PJ:", error);
      res.status(500).json({ error: "Erro ao buscar cliente." });
    }
  });

  app.post("/api/clientes/pj", async (req: Request, res: Response) => {
    try {
      // Validar os dados do cliente
      const clienteData = clientePJSchema.safeParse(req.body);
      
      if (!clienteData.success) {
        return res.status(400).json({ 
          error: "Dados inválidos", 
          details: clienteData.error.errors 
        });
      }
      
      // Verificar se já existe um cliente com o mesmo CNPJ
      const existingCliente = await storage.getClientePJByCNPJ(clienteData.data.cnpj);
      if (existingCliente) {
        return res.status(400).json({ error: "Já existe um cliente com este CNPJ." });
      }
      
      // Preparar os dados para a inserção no banco
      const clienteToInsert: any = {
        ...clienteData.data,
        // Converter origem_id e parceiro_id para números, se não forem null
        origem_id: clienteData.data.origem_id ? parseInt(clienteData.data.origem_id) : null,
        parceiro_id: clienteData.data.parceiro_id ? parseInt(clienteData.data.parceiro_id) : null,
        // Converter faturamento para decimal se não for null
        faturamento: clienteData.data.faturamento ? parseFloat(clienteData.data.faturamento) : null,
      };
      
      // Criar o cliente
      const newCliente = await storage.createClientePJ(clienteToInsert);
      
      res.status(201).json(newCliente);
    } catch (error) {
      console.error("Erro ao criar cliente PJ:", error);
      res.status(500).json({ error: "Erro ao criar cliente." });
    }
  });

  // Endpoint para obter dados para os selects (origens, parceiros, etc.)
  app.get("/api/referencias/origens", async (_req, res) => {
    try {
      // Aqui você buscaria as origens no banco de dados
      const origens = [
        { id: 1, nome: "Parceiro Advogado" },
        { id: 2, nome: "Captador" },
        { id: 3, nome: "LTV" },
        { id: 4, nome: "Redes Sociais" },
        { id: 5, nome: "Anúncio" },
        { id: 6, nome: "Outras" }
      ];
      res.status(200).json(origens);
    } catch (error) {
      console.error("Erro ao buscar origens:", error);
      res.status(500).json({ error: "Erro ao buscar origens." });
    }
  });

  app.get("/api/referencias/parceiros", async (_req, res) => {
    try {
      // Aqui você buscaria os parceiros no banco de dados
      const parceiros = [
        { id: 1, nome: "Parceiro Advogado 1" },
        { id: 2, nome: "Parceiro Advogado 2" },
        { id: 3, nome: "Captador 1" },
        { id: 4, nome: "Captador 2" }
      ];
      res.status(200).json(parceiros);
    } catch (error) {
      console.error("Erro ao buscar parceiros:", error);
      res.status(500).json({ error: "Erro ao buscar parceiros." });
    }
  });

  app.get("/api/referencias/estados-civis", async (_req, res) => {
    try {
      // Aqui você buscaria os estados civis no banco de dados
      const estadosCivis = [
        { id: 1, nome: "Solteiro(a)" },
        { id: 2, nome: "Casado(a)" },
        { id: 3, nome: "Separado(a)" },
        { id: 4, nome: "Divorciado(a)" },
        { id: 5, nome: "Viúvo(a)" },
        { id: 6, nome: "União Estável" }
      ];
      res.status(200).json(estadosCivis);
    } catch (error) {
      console.error("Erro ao buscar estados civis:", error);
      res.status(500).json({ error: "Erro ao buscar estados civis." });
    }
  });

  app.get("/api/referencias/sexos", async (_req, res) => {
    try {
      // Aqui você buscaria os sexos no banco de dados
      const sexos = [
        { id: 1, nome: "Mulher" },
        { id: 2, nome: "Homem" },
        { id: 3, nome: "Mulher Trans" },
        { id: 4, nome: "Travesti" },
        { id: 5, nome: "Homem Trans" },
        { id: 6, nome: "Não-Binário" },
        { id: 7, nome: "Outros" }
      ];
      res.status(200).json(sexos);
    } catch (error) {
      console.error("Erro ao buscar sexos:", error);
      res.status(500).json({ error: "Erro ao buscar sexos." });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
