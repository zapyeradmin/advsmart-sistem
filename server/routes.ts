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
  origem_id: z.string().or(z.number()).nullable().optional(),
  parceiro_id: z.string().or(z.number()).nullable().optional(),
  renda: z.string().or(z.number()).nullable().optional(),
  nome_mae: z.string().optional(),
  naturalidade: z.string().optional(),
  documentos: z.string().optional(),
  anotacoes: z.string().optional(),
  observacoes: z.string().optional(),
  rg: z.string().optional(),
  data_nascimento: z.string().optional(),
  estado_civil_id: z.string().or(z.number()).nullable().optional(),
  profissao: z.string().optional(),
  sexo_id: z.string().or(z.number()).nullable().optional(),
  nacionalidade: z.string().optional(),
  telefone_whatsapp: z.string().min(8),
  email: z.string().email().optional(),
  cep: z.string().optional(),
  pais: z.string().optional(),
  endereco: z.string().optional(),
  complemento: z.string().optional(),
  bairro: z.string().optional(),
  cidade: z.string().optional(),
  estado: z.string().optional()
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
  origem_id: z.string().or(z.number()).nullable().optional(),
  parceiro_id: z.string().or(z.number()).nullable().optional(),
  faturamento: z.string().or(z.number()).nullable().optional(),
  data_constituicao: z.string().optional(),
  documentos: z.string().optional(),
  anotacoes: z.string().optional(),
  observacoes: z.string().optional(),
  telefone_whatsapp: z.string().min(8),
  email: z.string().email().optional(),
  cep: z.string().optional(),
  pais: z.string().optional(),
  endereco: z.string().optional(),
  complemento: z.string().optional(),
  bairro: z.string().optional(),
  cidade: z.string().optional(),
  estado: z.string().optional(),
  inscricao_estadual: z.string().optional(),
  inscricao_municipal: z.string().optional()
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
  app.get("/api/clientes/pf", async (req, res) => {
    try {
      const incluirArquivados = req.query.incluirArquivados === 'true';
      const clientes = await storage.getAllClientesPF(incluirArquivados);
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
        origem_id: clienteData.data.origem_id ? 
          (typeof clienteData.data.origem_id === 'string' ? parseInt(clienteData.data.origem_id as string) : clienteData.data.origem_id) : null,
        parceiro_id: clienteData.data.parceiro_id ? 
          (typeof clienteData.data.parceiro_id === 'string' ? parseInt(clienteData.data.parceiro_id as string) : clienteData.data.parceiro_id) : null,
        estado_civil_id: clienteData.data.estado_civil_id ? 
          (typeof clienteData.data.estado_civil_id === 'string' ? parseInt(clienteData.data.estado_civil_id as string) : clienteData.data.estado_civil_id) : null,
        sexo_id: clienteData.data.sexo_id ? 
          (typeof clienteData.data.sexo_id === 'string' ? parseInt(clienteData.data.sexo_id as string) : clienteData.data.sexo_id) : null,
        // Converter renda para decimal se não for null
        renda: clienteData.data.renda ? 
          (typeof clienteData.data.renda === 'string' ? parseFloat(clienteData.data.renda as string) : clienteData.data.renda) : null,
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
  app.get("/api/clientes/pj", async (req, res) => {
    try {
      const incluirArquivados = req.query.incluirArquivados === 'true';
      const clientes = await storage.getAllClientesPJ(incluirArquivados);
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
        origem_id: clienteData.data.origem_id ? 
          (typeof clienteData.data.origem_id === 'string' ? parseInt(clienteData.data.origem_id as string) : clienteData.data.origem_id) : null,
        parceiro_id: clienteData.data.parceiro_id ? 
          (typeof clienteData.data.parceiro_id === 'string' ? parseInt(clienteData.data.parceiro_id as string) : clienteData.data.parceiro_id) : null,
        // Converter faturamento para decimal se não for null
        faturamento: clienteData.data.faturamento ? 
          (typeof clienteData.data.faturamento === 'string' ? parseFloat(clienteData.data.faturamento as string) : clienteData.data.faturamento) : null,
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
      // Buscar as origens no banco de dados
      const { db } = await import("./db");
      const origens = await db.query.origemCliente.findMany();
      res.status(200).json(origens);
    } catch (error) {
      console.error("Erro ao buscar origens:", error);
      res.status(500).json({ error: "Erro ao buscar origens." });
    }
  });

  app.get("/api/referencias/parceiros", async (_req, res) => {
    try {
      // Buscar os parceiros no banco de dados (agora busca usuários)
      const { db } = await import("./db");
      const users = await db.query.users.findMany({
        columns: {
          id: true,
          nome_completo: true,
          papel: true
        }
      });
      res.status(200).json(users);
    } catch (error) {
      console.error("Erro ao buscar parceiros:", error);
      res.status(500).json({ error: "Erro ao buscar parceiros." });
    }
  });

  app.get("/api/referencias/estados-civis", async (_req, res) => {
    try {
      // Buscar os estados civis no banco de dados
      const { db } = await import("./db");
      const estadosCivis = await db.query.estadoCivil.findMany();
      res.status(200).json(estadosCivis);
    } catch (error) {
      console.error("Erro ao buscar estados civis:", error);
      res.status(500).json({ error: "Erro ao buscar estados civis." });
    }
  });

  app.get("/api/referencias/sexos", async (_req, res) => {
    try {
      // Buscar os sexos no banco de dados
      const { db } = await import("./db");
      const sexos = await db.query.sexo.findMany();
      res.status(200).json(sexos);
    } catch (error) {
      console.error("Erro ao buscar sexos:", error);
      res.status(500).json({ error: "Erro ao buscar sexos." });
    }
  });
  
  // Endpoint para verificar se um CPF já está cadastrado
  app.get("/api/verifica/cpf/:cpf", async (req, res) => {
    try {
      const cpf = req.params.cpf;
      const cliente = await storage.getClientePFByCPF(cpf);
      res.status(200).json({ existe: !!cliente });
    } catch (error) {
      console.error("Erro ao verificar CPF:", error);
      res.status(500).json({ error: "Erro ao verificar CPF." });
    }
  });
  
  // Endpoint para verificar se um CNPJ já está cadastrado
  app.get("/api/verifica/cnpj/:cnpj", async (req, res) => {
    try {
      const cnpj = req.params.cnpj;
      const cliente = await storage.getClientePJByCNPJ(cnpj);
      res.status(200).json({ existe: !!cliente });
    } catch (error) {
      console.error("Erro ao verificar CNPJ:", error);
      res.status(500).json({ error: "Erro ao verificar CNPJ." });
    }
  });
  
  // Endpoints para atualizar clientes PF (suporte tanto PUT quanto PATCH)
  app.put("/api/clientes/pf/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }
      
      // Primeiro verifica se o cliente existe
      const clienteExistente = await storage.getClientePF(id);
      if (!clienteExistente) {
        return res.status(404).json({ error: "Cliente não encontrado." });
      }
      
      // Atualiza o cliente
      const clienteAtualizado = await storage.updateClientePF(id, req.body);
      if (!clienteAtualizado) {
        return res.status(500).json({ error: "Erro ao atualizar cliente." });
      }
      
      res.status(200).json(clienteAtualizado);
    } catch (error) {
      console.error("Erro ao atualizar cliente PF:", error);
      res.status(500).json({ error: "Erro ao atualizar cliente." });
    }
  });
  
  // Endpoint PATCH para atualização parcial de cliente PF
  app.patch("/api/clientes/pf/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }
      
      // Primeiro verifica se o cliente existe
      const clienteExistente = await storage.getClientePF(id);
      if (!clienteExistente) {
        return res.status(404).json({ error: "Cliente não encontrado." });
      }
      
      // Converte campos numéricos se necessário
      const dadosAtualizados: any = { ...req.body };
      
      // Sempre manter o CPF original
      if (dadosAtualizados.cpf === "" || dadosAtualizados.cpf === null || dadosAtualizados.cpf === undefined) {
        dadosAtualizados.cpf = clienteExistente.cpf;
      }
      
      // Conversão de campos numéricos que podem vir como string
      if (dadosAtualizados.origem_id !== undefined) {
        dadosAtualizados.origem_id = dadosAtualizados.origem_id === null ? null : 
          (typeof dadosAtualizados.origem_id === 'string' ? parseInt(dadosAtualizados.origem_id) : dadosAtualizados.origem_id);
      }
      
      if (dadosAtualizados.parceiro_id !== undefined) {
        dadosAtualizados.parceiro_id = dadosAtualizados.parceiro_id === null ? null : 
          (typeof dadosAtualizados.parceiro_id === 'string' ? parseInt(dadosAtualizados.parceiro_id) : dadosAtualizados.parceiro_id);
      }
      
      if (dadosAtualizados.sexo_id !== undefined) {
        dadosAtualizados.sexo_id = dadosAtualizados.sexo_id === null ? null : 
          (typeof dadosAtualizados.sexo_id === 'string' ? parseInt(dadosAtualizados.sexo_id) : dadosAtualizados.sexo_id);
      }
      
      if (dadosAtualizados.estado_civil_id !== undefined) {
        dadosAtualizados.estado_civil_id = dadosAtualizados.estado_civil_id === null ? null : 
          (typeof dadosAtualizados.estado_civil_id === 'string' ? parseInt(dadosAtualizados.estado_civil_id) : dadosAtualizados.estado_civil_id);
      }
      
      // Atualiza o cliente
      const clienteAtualizado = await storage.updateClientePF(id, dadosAtualizados);
      if (!clienteAtualizado) {
        return res.status(500).json({ error: "Erro ao atualizar cliente." });
      }
      
      res.status(200).json(clienteAtualizado);
    } catch (error) {
      console.error("Erro ao atualizar cliente PF:", error);
      res.status(500).json({ error: "Erro ao atualizar cliente." });
    }
  });
  
  // Endpoint para excluir cliente PF
  app.delete("/api/clientes/pf/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }
      
      // Primeiro verifica se o cliente existe
      const clienteExistente = await storage.getClientePF(id);
      if (!clienteExistente) {
        return res.status(404).json({ error: "Cliente não encontrado." });
      }
      
      // Exclui o cliente
      const sucesso = await storage.deleteClientePF(id);
      if (!sucesso) {
        return res.status(500).json({ error: "Erro ao excluir cliente." });
      }
      
      res.status(200).json({ message: "Cliente excluído com sucesso." });
    } catch (error) {
      console.error("Erro ao excluir cliente PF:", error);
      res.status(500).json({ error: "Erro ao excluir cliente." });
    }
  });
  
  // Endpoint para arquivar/desarquivar cliente PF
  app.patch("/api/clientes/pf/:id/arquivo", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }
      
      const { arquivar } = req.body;
      if (typeof arquivar !== 'boolean') {
        return res.status(400).json({ error: "Parâmetro 'arquivar' deve ser um booleano." });
      }
      
      // Primeiro verifica se o cliente existe
      const clienteExistente = await storage.getClientePF(id);
      if (!clienteExistente) {
        return res.status(404).json({ error: "Cliente não encontrado." });
      }
      
      // Arquiva/desarquiva o cliente
      const clienteAtualizado = await storage.archiveClientePF(id, arquivar);
      if (!clienteAtualizado) {
        return res.status(500).json({ error: "Erro ao arquivar cliente." });
      }
      
      res.status(200).json(clienteAtualizado);
    } catch (error) {
      console.error("Erro ao arquivar cliente PF:", error);
      res.status(500).json({ error: "Erro ao arquivar cliente." });
    }
  });
  
  // Endpoints para atualizar clientes PJ (suporte tanto PUT quanto PATCH)
  app.put("/api/clientes/pj/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }
      
      // Primeiro verifica se o cliente existe
      const clienteExistente = await storage.getClientePJ(id);
      if (!clienteExistente) {
        return res.status(404).json({ error: "Cliente não encontrado." });
      }
      
      // Atualiza o cliente
      const clienteAtualizado = await storage.updateClientePJ(id, req.body);
      if (!clienteAtualizado) {
        return res.status(500).json({ error: "Erro ao atualizar cliente." });
      }
      
      res.status(200).json(clienteAtualizado);
    } catch (error) {
      console.error("Erro ao atualizar cliente PJ:", error);
      res.status(500).json({ error: "Erro ao atualizar cliente." });
    }
  });
  
  // Endpoint PATCH para atualização parcial de cliente PJ
  app.patch("/api/clientes/pj/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }
      
      // Primeiro verifica se o cliente existe
      const clienteExistente = await storage.getClientePJ(id);
      if (!clienteExistente) {
        return res.status(404).json({ error: "Cliente não encontrado." });
      }
      
      // Converte campos numéricos se necessário
      const dadosAtualizados: any = { ...req.body };
      
      // Sempre manter o CNPJ original
      if (dadosAtualizados.cnpj === "" || dadosAtualizados.cnpj === null || dadosAtualizados.cnpj === undefined) {
        dadosAtualizados.cnpj = clienteExistente.cnpj;
      }
      
      // Conversão de campos numéricos que podem vir como string
      if (dadosAtualizados.origem_id !== undefined) {
        dadosAtualizados.origem_id = dadosAtualizados.origem_id === null ? null : 
          (typeof dadosAtualizados.origem_id === 'string' ? parseInt(dadosAtualizados.origem_id) : dadosAtualizados.origem_id);
      }
      
      if (dadosAtualizados.parceiro_id !== undefined) {
        dadosAtualizados.parceiro_id = dadosAtualizados.parceiro_id === null ? null : 
          (typeof dadosAtualizados.parceiro_id === 'string' ? parseInt(dadosAtualizados.parceiro_id) : dadosAtualizados.parceiro_id);
      }
      
      // Atualiza o cliente
      const clienteAtualizado = await storage.updateClientePJ(id, dadosAtualizados);
      if (!clienteAtualizado) {
        return res.status(500).json({ error: "Erro ao atualizar cliente." });
      }
      
      res.status(200).json(clienteAtualizado);
    } catch (error) {
      console.error("Erro ao atualizar cliente PJ:", error);
      res.status(500).json({ error: "Erro ao atualizar cliente." });
    }
  });
  
  // Endpoint para excluir cliente PJ
  app.delete("/api/clientes/pj/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }
      
      // Primeiro verifica se o cliente existe
      const clienteExistente = await storage.getClientePJ(id);
      if (!clienteExistente) {
        return res.status(404).json({ error: "Cliente não encontrado." });
      }
      
      // Exclui o cliente
      const sucesso = await storage.deleteClientePJ(id);
      if (!sucesso) {
        return res.status(500).json({ error: "Erro ao excluir cliente." });
      }
      
      res.status(200).json({ message: "Cliente excluído com sucesso." });
    } catch (error) {
      console.error("Erro ao excluir cliente PJ:", error);
      res.status(500).json({ error: "Erro ao excluir cliente." });
    }
  });
  
  // Endpoint para arquivar/desarquivar cliente PJ
  app.patch("/api/clientes/pj/:id/arquivo", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }
      
      const { arquivar } = req.body;
      if (typeof arquivar !== 'boolean') {
        return res.status(400).json({ error: "Parâmetro 'arquivar' deve ser um booleano." });
      }
      
      // Primeiro verifica se o cliente existe
      const clienteExistente = await storage.getClientePJ(id);
      if (!clienteExistente) {
        return res.status(404).json({ error: "Cliente não encontrado." });
      }
      
      // Arquiva/desarquiva o cliente
      const clienteAtualizado = await storage.archiveClientePJ(id, arquivar);
      if (!clienteAtualizado) {
        return res.status(500).json({ error: "Erro ao arquivar cliente." });
      }
      
      res.status(200).json(clienteAtualizado);
    } catch (error) {
      console.error("Erro ao arquivar cliente PJ:", error);
      res.status(500).json({ error: "Erro ao arquivar cliente." });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
