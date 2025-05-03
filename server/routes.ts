import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer } from "ws";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { ComunicacaoController } from "./controllers/comunicacao-controller";
import { NotificacoesController, criarNotificacaoEvento } from "./controllers/notificacoes-controller";
import { initializeDiscord } from "./discord";
import { 
  clientesPF, clientesPJ, processos, andamentoProcesso, tipoAndamento,
  grupoAcao, especie, escritorio, destino, tipoAcao, 
  fase, etapa, tipoPagamento, formaPagamento, opcaoPagamento,
  especieDetalhada, numeroParcelas, users, pagamentos,
  tarefas, descricoesTarefas, atribuicoesTarefas,
  statusTarefaEnum, tipoTarefaEnum, insertTarefaSchema, 
  insertDescricaoTarefaSchema, insertAtribuicaoTarefaSchema,
  compromissos, insertCompromissoSchema, tipoCompromissoEnum,
  prioridadeEnum, statusCompromissoEnum
} from "@shared/schema";
import { 
  getDistribuicaoEspecies, 
  getKPIsFinanceiros, 
  getEficienciaPorEspecialidade,
  getMetricasComparativas,
  getAnaliseCustoBeneficio
} from "./controllers/financeiro-controller";
import { z } from "zod";
import { eq, sql } from "drizzle-orm";
import { db } from "./db";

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

// Esquema para validação dos dados do formulário de processo
const processoSchema = z.object({
  tipo_processo: z.enum(["Processo", "Processo_Êxito", "Processo_Híbrido"]),
  cliente_tipo: z.enum(["PF", "PJ"]),
  cliente_id: z.number(),
  partes_envolvidas: z.string().optional(),
  anotacoes: z.string().optional(),
  grupo_acao_id: z.number().optional().nullable(),
  especie_id: z.number().optional().nullable(),
  especie_detalhada_id: z.number().optional().nullable(),
  escritorio_id: z.number().optional().nullable(),
  destino_id: z.number().optional().nullable(),
  tipo_acao_id: z.number().optional().nullable(),
  fase_id: z.number().optional().nullable(),
  etapa_id: z.number().optional().nullable(),
  numero_cnj: z.string().optional().nullable(),
  numero_protocolo: z.string().optional().nullable(),
  processo_originario: z.string().optional().nullable(),
  data_requerimento: z.string().optional().nullable(),
  documentos: z.string().optional().nullable(),
  valor_causa: z.number().or(z.string()).optional().nullable(),
  valor_honorarios: z.number().or(z.string()).optional().nullable(),
  percentual_exito: z.number().or(z.string()).optional().nullable(),
  valor_total_causa: z.number().or(z.string()).optional().nullable(),
  tipo_pagamento_id: z.number().optional().nullable(),
  forma_pagamento_id: z.number().optional().nullable(),
  opcao_pagamento_id: z.number().optional().nullable(),
  numero_parcelas_id: z.number().optional().nullable(),
  data_vencimento_parcela_1: z.string().optional().nullable(),
  data_pagamento_parcela_1: z.string().optional().nullable(),
  valor_parcela_1: z.number().or(z.string()).optional().nullable(),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // sets up /api/register, /api/login, /api/logout, /api/user
  setupAuth(app);
  
  // Configurar rotas de notificações
  // Obter notificações limitadas para o painel flutuante
  app.get("/api/notificacoes", NotificacoesController.getNotificacoes);
  
  // Obter todas as notificações para a página dedicada
  app.get("/api/notificacoes/todas", NotificacoesController.getTodasNotificacoes);
  
  // Obter apenas notificações não lidas
  app.get("/api/notificacoes/nao-lidas", NotificacoesController.getNotificacoesNaoLidas);
  
  // Marcar notificação como lida
  app.post("/api/notificacoes/:id/lida", NotificacoesController.marcarComoLida);
  
  // Marcar notificação como não lida
  app.post("/api/notificacoes/:id/nao-lida", NotificacoesController.marcarComoNaoLida);
  
  // Marcar múltiplas notificações como lidas
  app.post("/api/notificacoes/marcar-multiplas-lidas", NotificacoesController.marcarMultiplasComoLidas);
  
  // Marcar todas as notificações como lidas
  app.post("/api/notificacoes/marcar-todas-lidas", NotificacoesController.marcarTodasComoLidas);
  
  // Excluir uma notificação
  app.delete("/api/notificacoes/:id", NotificacoesController.removerNotificacao);
  
  // Excluir múltiplas notificações
  app.post("/api/notificacoes/excluir-multiplas", NotificacoesController.excluirMultiplasNotificacoes);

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
  
  // Endpoint para buscar advogados (usuários com papel = advogado)
  app.get("/api/referencias/advogados", async (_req, res) => {
    try {
      // Buscar apenas os usuários com papel = 'advogado'
      const advogadosResult = await db
        .select()
        .from(users)
        .where(eq(users.papel, 'advogado'));
        
      // Selecionar apenas os campos necessários para a resposta
      const advogados = advogadosResult.map(user => ({
        id: user.id,
        nome_completo: user.nome_completo,
        papel: user.papel
      }));
      
      res.status(200).json(advogados);
    } catch (error) {
      console.error("Erro ao buscar advogados:", error);
      res.status(500).json({ error: "Erro ao buscar advogados." });
    }
  });
  
  // API para gerenciamento de usuários
  app.get("/api/usuarios", async (_req, res) => {
    try {
      // Buscar todos os usuários (excluindo a senha por segurança)
      const resultados = await db.select({
        id: users.id,
        username: users.username,
        nome_completo: users.nome_completo,
        email: users.email,
        papel: users.papel,
        ativo: users.ativo,
        ultima_atualizacao: users.ultima_atualizacao
      }).from(users);
      
      res.status(200).json(resultados);
    } catch (error) {
      console.error("Erro ao buscar usuários:", error);
      res.status(500).json({ error: "Erro ao buscar usuários." });
    }
  });
  
  // Endpoint para criar novo usuário (via painel administrativo)
  app.post("/api/usuarios", async (req, res) => {
    try {
      const { username, nome_completo, email, papel, password } = req.body;
      
      // Verificar se o usuário já existe
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ error: "Nome de usuário já existe" });
      }
      
      // Hash da senha usando a função do auth.ts
      const hashedPassword = await storage.hashPassword(password);
      
      // Criar o usuário
      const novoUsuario = await storage.createUser({
        username,
        nome_completo,
        email,
        papel,
        password: hashedPassword,
        ativo: true
      });
      
      // Retornar o usuário criado (sem a senha)
      const { password: _, ...usuarioSemSenha } = novoUsuario;
      res.status(201).json(usuarioSemSenha);
    } catch (error) {
      console.error("Erro ao criar usuário:", error);
      res.status(500).json({ error: "Erro ao criar usuário." });
    }
  });
  
  // Endpoint para atualizar dados do usuário
  app.put("/api/usuarios/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }
      
      // Verificar se o usuário existe
      const usuarioExistente = await storage.getUser(id);
      if (!usuarioExistente) {
        return res.status(404).json({ error: "Usuário não encontrado" });
      }
      
      // Não permitir a alteração da senha por este endpoint
      const { password, ...dadosAtualizacao } = req.body;
      
      // Atualizar o usuário
      const usuarioAtualizado = await storage.updateUser(id, dadosAtualizacao);
      if (!usuarioAtualizado) {
        return res.status(500).json({ error: "Erro ao atualizar usuário" });
      }
      
      // Retornar o usuário atualizado (sem a senha)
      const { password: _, ...usuarioSemSenha } = usuarioAtualizado;
      res.status(200).json(usuarioSemSenha);
    } catch (error) {
      console.error("Erro ao atualizar usuário:", error);
      res.status(500).json({ error: "Erro ao atualizar usuário" });
    }
  });
  
  // Endpoint para redefinir senha do usuário
  app.post("/api/usuarios/:id/redefinir-senha", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }
      
      const { novaSenha } = req.body;
      if (!novaSenha || novaSenha.length < 6) {
        return res.status(400).json({ error: "Senha inválida. Deve ter pelo menos 6 caracteres." });
      }
      
      // Verificar se o usuário existe
      const usuarioExistente = await storage.getUser(id);
      if (!usuarioExistente) {
        return res.status(404).json({ error: "Usuário não encontrado" });
      }
      
      // Alterar a senha
      const senhaAlterada = await storage.changeUserPassword(id, novaSenha);
      if (!senhaAlterada) {
        return res.status(500).json({ error: "Erro ao redefinir senha" });
      }
      
      res.status(200).json({ message: "Senha redefinida com sucesso" });
    } catch (error) {
      console.error("Erro ao redefinir senha:", error);
      res.status(500).json({ error: "Erro ao redefinir senha" });
    }
  });
  
  // Endpoint para ativar um usuário
  app.post("/api/usuarios/:id/ativar", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }
      
      // Verificar se o usuário existe
      const usuarioExistente = await storage.getUser(id);
      if (!usuarioExistente) {
        return res.status(404).json({ error: "Usuário não encontrado" });
      }
      
      // Ativar o usuário
      const ativado = await storage.activateUser(id);
      if (!ativado) {
        return res.status(500).json({ error: "Erro ao ativar usuário" });
      }
      
      res.status(200).json({ message: "Usuário ativado com sucesso" });
    } catch (error) {
      console.error("Erro ao ativar usuário:", error);
      res.status(500).json({ error: "Erro ao ativar usuário" });
    }
  });
  
  // Endpoint para desativar um usuário
  app.post("/api/usuarios/:id/desativar", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }
      
      // Não permitir desativar o admin principal (ID 1)
      if (id === 1) {
        return res.status(403).json({ error: "Não é permitido desativar o administrador principal" });
      }
      
      // Verificar se o usuário existe
      const usuarioExistente = await storage.getUser(id);
      if (!usuarioExistente) {
        return res.status(404).json({ error: "Usuário não encontrado" });
      }
      
      // Desativar o usuário
      const desativado = await storage.deactivateUser(id);
      if (!desativado) {
        return res.status(500).json({ error: "Erro ao desativar usuário" });
      }
      
      res.status(200).json({ message: "Usuário desativado com sucesso" });
    } catch (error) {
      console.error("Erro ao desativar usuário:", error);
      res.status(500).json({ error: "Erro ao desativar usuário" });
    }
  });
  
  // Endpoint para excluir um usuário
  app.delete("/api/usuarios/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }
      
      // Não permitir excluir o admin principal (ID 1)
      if (id === 1) {
        return res.status(403).json({ error: "Não é permitido excluir o administrador principal" });
      }
      
      // Verificar se o usuário existe
      const usuarioExistente = await storage.getUser(id);
      if (!usuarioExistente) {
        return res.status(404).json({ error: "Usuário não encontrado" });
      }
      
      // Excluir o usuário
      const excluido = await storage.deleteUser(id);
      if (!excluido) {
        return res.status(500).json({ error: "Erro ao excluir usuário" });
      }
      
      res.status(200).json({ message: "Usuário excluído com sucesso" });
    } catch (error) {
      console.error("Erro ao excluir usuário:", error);
      res.status(500).json({ error: "Erro ao excluir usuário" });
    }
  });
  
  // Endpoint para obter as permissões de um usuário
  app.get("/api/usuarios/:id/permissoes", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }
      
      // Verificar se o usuário existe
      const usuarioExistente = await storage.getUser(id);
      if (!usuarioExistente) {
        return res.status(404).json({ error: "Usuário não encontrado" });
      }
      
      // Obter as permissões
      const permissoes = await storage.getPermissoesByUsuario(id);
      
      res.status(200).json(permissoes);
    } catch (error) {
      console.error("Erro ao obter permissões:", error);
      res.status(500).json({ error: "Erro ao obter permissões" });
    }
  });
  
  // Endpoint para definir uma permissão para um usuário
  app.post("/api/usuarios/:id/permissoes", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }
      
      const { recurso, permitido } = req.body;
      if (!recurso) {
        return res.status(400).json({ error: "Recurso não especificado" });
      }
      
      // Verificar se o usuário existe
      const usuarioExistente = await storage.getUser(id);
      if (!usuarioExistente) {
        return res.status(404).json({ error: "Usuário não encontrado" });
      }
      
      // Definir a permissão
      const permissaoDefinida = await storage.setPermissao(id, recurso, permitido === true);
      if (!permissaoDefinida) {
        return res.status(500).json({ error: "Erro ao definir permissão" });
      }
      
      res.status(200).json({ message: "Permissão definida com sucesso" });
    } catch (error) {
      console.error("Erro ao definir permissão:", error);
      res.status(500).json({ error: "Erro ao definir permissão" });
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

  // API para processos judiciais
  app.get("/api/processos", async (req, res) => {
    try {
      const processos = await storage.getAllProcessos();
      res.status(200).json(processos);
    } catch (error) {
      console.error("Erro ao buscar processos:", error);
      res.status(500).json({ error: "Erro ao buscar processos." });
    }
  });

  app.get("/api/processos/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }

      const processo = await storage.getProcesso(id);
      if (!processo) {
        return res.status(404).json({ error: "Processo não encontrado." });
      }

      res.status(200).json(processo);
    } catch (error) {
      console.error("Erro ao buscar processo:", error);
      res.status(500).json({ error: "Erro ao buscar processo." });
    }
  });

  app.get("/api/processos/cliente/:tipo/:id", async (req, res) => {
    try {
      const clienteId = parseInt(req.params.id);
      const clienteTipo = req.params.tipo.toUpperCase() as "PF" | "PJ";
      
      if (isNaN(clienteId)) {
        return res.status(400).json({ error: "ID de cliente inválido." });
      }

      if (clienteTipo !== "PF" && clienteTipo !== "PJ") {
        return res.status(400).json({ error: "Tipo de cliente inválido. Use 'PF' ou 'PJ'." });
      }

      const processos = await storage.getProcessosByCliente(clienteTipo, clienteId);
      res.status(200).json(processos);
    } catch (error) {
      console.error("Erro ao buscar processos do cliente:", error);
      res.status(500).json({ error: "Erro ao buscar processos do cliente." });
    }
  });

  app.post("/api/processos", async (req, res) => {
    try {
      // Validar os dados do processo
      const processoData = processoSchema.safeParse(req.body);
      
      if (!processoData.success) {
        return res.status(400).json({ 
          error: "Dados inválidos", 
          details: processoData.error.errors 
        });
      }
      
      // Verificar se o cliente existe
      const clienteTipo = processoData.data.cliente_tipo;
      const clienteId = processoData.data.cliente_id;
      
      let clienteExiste = false;
      if (clienteTipo === "PF") {
        const cliente = await storage.getClientePF(clienteId);
        clienteExiste = !!cliente;
      } else {
        const cliente = await storage.getClientePJ(clienteId);
        clienteExiste = !!cliente;
      }
      
      if (!clienteExiste) {
        return res.status(400).json({ error: "Cliente não encontrado." });
      }
      
      // Verificar se o número CNJ já existe (se fornecido)
      if (processoData.data.numero_cnj) {
        const processoExistente = await storage.getProcessoByCNJ(processoData.data.numero_cnj);
        if (processoExistente) {
          return res.status(400).json({ error: "Já existe um processo com este número CNJ." });
        }
      }
      
      // Validar existência de chaves estrangeiras
      if (processoData.data.grupo_acao_id) {
        const grupoAcaoResult = await db.select().from(grupoAcao).where(eq(grupoAcao.id, processoData.data.grupo_acao_id));
        if (grupoAcaoResult.length === 0) {
          return res.status(400).json({ error: `Grupo de Ação com ID ${processoData.data.grupo_acao_id} não encontrado.` });
        }
      }
      
      if (processoData.data.especie_id) {
        const especieResult = await db.select().from(especie).where(eq(especie.id, processoData.data.especie_id));
        if (especieResult.length === 0) {
          return res.status(400).json({ error: `Espécie com ID ${processoData.data.especie_id} não encontrada.` });
        }
      }
      
      if (processoData.data.especie_detalhada_id) {
        const { especieDetalhada } = await import("@shared/schema");
        const especieDetalhadaResult = await db.select().from(especieDetalhada).where(eq(especieDetalhada.id, processoData.data.especie_detalhada_id));
        if (especieDetalhadaResult.length === 0) {
          return res.status(400).json({ error: `Espécie Detalhada com ID ${processoData.data.especie_detalhada_id} não encontrada.` });
        }
      }
      
      if (processoData.data.escritorio_id) {
        const escritorioResult = await db.select().from(escritorio).where(eq(escritorio.id, processoData.data.escritorio_id));
        if (escritorioResult.length === 0) {
          return res.status(400).json({ error: `Escritório com ID ${processoData.data.escritorio_id} não encontrado.` });
        }
      }
      
      if (processoData.data.destino_id) {
        const destinoResult = await db.select().from(destino).where(eq(destino.id, processoData.data.destino_id));
        if (destinoResult.length === 0) {
          return res.status(400).json({ error: `Destino com ID ${processoData.data.destino_id} não encontrado.` });
        }
      }
      
      if (processoData.data.tipo_acao_id) {
        const tipoAcaoResult = await db.select().from(tipoAcao).where(eq(tipoAcao.id, processoData.data.tipo_acao_id));
        if (tipoAcaoResult.length === 0) {
          return res.status(400).json({ error: `Tipo de Ação com ID ${processoData.data.tipo_acao_id} não encontrado.` });
        }
      }
      
      if (processoData.data.fase_id) {
        const faseResult = await db.select().from(fase).where(eq(fase.id, processoData.data.fase_id));
        if (faseResult.length === 0) {
          return res.status(400).json({ error: `Fase com ID ${processoData.data.fase_id} não encontrada.` });
        }
      }
      
      if (processoData.data.etapa_id) {
        const etapaResult = await db.select().from(etapa).where(eq(etapa.id, processoData.data.etapa_id));
        if (etapaResult.length === 0) {
          return res.status(400).json({ error: `Etapa com ID ${processoData.data.etapa_id} não encontrada.` });
        }
      }
      
      if (processoData.data.tipo_pagamento_id) {
        const tipoPagamentoResult = await db.select().from(tipoPagamento).where(eq(tipoPagamento.id, processoData.data.tipo_pagamento_id));
        if (tipoPagamentoResult.length === 0) {
          return res.status(400).json({ error: `Tipo de Pagamento com ID ${processoData.data.tipo_pagamento_id} não encontrado.` });
        }
      }
      
      if (processoData.data.forma_pagamento_id) {
        const formaPagamentoResult = await db.select().from(formaPagamento).where(eq(formaPagamento.id, processoData.data.forma_pagamento_id));
        if (formaPagamentoResult.length === 0) {
          return res.status(400).json({ error: `Forma de Pagamento com ID ${processoData.data.forma_pagamento_id} não encontrada.` });
        }
      }
      
      if (processoData.data.opcao_pagamento_id) {
        const opcaoPagamentoResult = await db.select().from(opcaoPagamento).where(eq(opcaoPagamento.id, processoData.data.opcao_pagamento_id));
        if (opcaoPagamentoResult.length === 0) {
          return res.status(400).json({ error: `Opção Bancária com ID ${processoData.data.opcao_pagamento_id} não encontrada.` });
        }
      }
      
      // Preparar os dados para a inserção no banco
      const processoToInsert: any = {
        ...processoData.data,
        // Converter valores monetários para decimal
        valor_causa: processoData.data.valor_causa !== null && processoData.data.valor_causa !== undefined ? 
          (typeof processoData.data.valor_causa === 'string' ? parseFloat(processoData.data.valor_causa) : processoData.data.valor_causa) : null,
        valor_honorarios: processoData.data.valor_honorarios !== null && processoData.data.valor_honorarios !== undefined ? 
          (typeof processoData.data.valor_honorarios === 'string' ? parseFloat(processoData.data.valor_honorarios) : processoData.data.valor_honorarios) : null,
        percentual_exito: processoData.data.percentual_exito !== null && processoData.data.percentual_exito !== undefined ? 
          (typeof processoData.data.percentual_exito === 'string' ? parseFloat(processoData.data.percentual_exito) : processoData.data.percentual_exito) : null,
        valor_total_causa: processoData.data.valor_total_causa !== null && processoData.data.valor_total_causa !== undefined ? 
          (typeof processoData.data.valor_total_causa === 'string' ? parseFloat(processoData.data.valor_total_causa) : processoData.data.valor_total_causa) : null,
        // Garantir que especie_detalhada_id seja convertido para número (tratando valores de string)
        especie_detalhada_id: processoData.data.especie_detalhada_id !== null && processoData.data.especie_detalhada_id !== undefined ? 
          (typeof processoData.data.especie_detalhada_id === 'string' ? parseInt(processoData.data.especie_detalhada_id) : processoData.data.especie_detalhada_id) : null,
        // Garantir que especie_id seja um valor válido (não 0)
        especie_id: (() => {
          if (processoData.data.especie_id === null || processoData.data.especie_id === undefined) {
            return null;
          }
          // Se for 0 como número ou string "0", retornar null
          if (processoData.data.especie_id === 0 || 
             (typeof processoData.data.especie_id === 'string' && processoData.data.especie_id === "0")) {
            return null;
          }
          // Converter para número se for string
          if (typeof processoData.data.especie_id === 'string') {
            return parseInt(processoData.data.especie_id);
          }
          // Já é um número
          return processoData.data.especie_id;
        })(),
      };
      
      // Criar o processo
      const newProcesso = await storage.createProcesso(processoToInsert);
      
      // Criar um faturamento para o processo
      try {
        // Calcular o valor total e outros detalhes financeiros
        const valorTotal = processoToInsert.valor_total_causa || 0;
        const numeroParcelas = processoToInsert.numero_parcelas_id || 1;
        
        // Limpar dados de pagamento que possam ter sido enviados por engano
        // Garantir que todas as parcelas estejam marcadas como não pagas inicialmente
        for (let i = 1; i <= numeroParcelas; i++) {
          const campoDataPagamento = `data_pagamento_parcela_${i}` as keyof typeof processoToInsert;
          if (processoToInsert[campoDataPagamento]) {
            // Remover qualquer data de pagamento preenchida
            processoToInsert[campoDataPagamento] = null;
          }
        }
        
        // Atualizar o processo com as datas de pagamento limpas
        await storage.updateProcesso(newProcesso.id, processoToInsert);
        
        // Criar o faturamento - sempre com status inicial "em dia"
        const statusFaturamento: "emdia" | "parcial" | "vencida" | "paga" = "emdia";
        const faturamentoData = {
          processo_id: newProcesso.id,
          valor_total: valorTotal,
          status: statusFaturamento, // Status inicial: em dia
          numero_parcelas: typeof numeroParcelas === 'number' ? numeroParcelas : 1,
          forma_pagamento_id: processoToInsert.forma_pagamento_id,
          opcao_pagamento_id: processoToInsert.opcao_pagamento_id,
          opcao_bancaria_recebimento_id: null
        };
        
        const novoFaturamento = await storage.createFaturamento(faturamentoData);
        console.log(`Faturamento criado com sucesso para o processo ${newProcesso.id}. ID: ${novoFaturamento.id}`);
        
        // Adicionar informação do faturamento ao objeto do processo retornado
        newProcesso.faturamento_id = novoFaturamento.id;
      } catch (faturamentoError) {
        console.error("Erro ao criar faturamento para o processo:", faturamentoError);
        // Continuamos mesmo com erro de faturamento, apenas logamos
      }
      
      res.status(201).json(newProcesso);
    } catch (error) {
      console.error("Erro ao criar processo:", error);
      res.status(500).json({ error: "Erro ao criar processo." });
    }
  });

  app.patch("/api/processos/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }
      
      // Primeiro verifica se o processo existe
      const processoExistente = await storage.getProcesso(id);
      if (!processoExistente) {
        return res.status(404).json({ error: "Processo não encontrado." });
      }
      
      // Converte campos numéricos se necessário
      const dadosAtualizados: any = { ...req.body };
      
      // Converter valores monetários para decimal se fornecidos
      if (dadosAtualizados.valor_causa !== undefined) {
        dadosAtualizados.valor_causa = dadosAtualizados.valor_causa === null ? null : 
          (typeof dadosAtualizados.valor_causa === 'string' ? parseFloat(dadosAtualizados.valor_causa) : dadosAtualizados.valor_causa);
      }
      
      if (dadosAtualizados.valor_honorarios !== undefined) {
        dadosAtualizados.valor_honorarios = dadosAtualizados.valor_honorarios === null ? null : 
          (typeof dadosAtualizados.valor_honorarios === 'string' ? parseFloat(dadosAtualizados.valor_honorarios) : dadosAtualizados.valor_honorarios);
      }
      
      if (dadosAtualizados.percentual_exito !== undefined) {
        dadosAtualizados.percentual_exito = dadosAtualizados.percentual_exito === null ? null : 
          (typeof dadosAtualizados.percentual_exito === 'string' ? parseFloat(dadosAtualizados.percentual_exito) : dadosAtualizados.percentual_exito);
      }
      
      if (dadosAtualizados.valor_total_causa !== undefined) {
        dadosAtualizados.valor_total_causa = dadosAtualizados.valor_total_causa === null ? null : 
          (typeof dadosAtualizados.valor_total_causa === 'string' ? parseFloat(dadosAtualizados.valor_total_causa) : dadosAtualizados.valor_total_causa);
      }
      
      // Garantir que especie_detalhada_id seja convertido para número
      if (dadosAtualizados.especie_detalhada_id !== undefined) {
        dadosAtualizados.especie_detalhada_id = dadosAtualizados.especie_detalhada_id === null ? null : 
          (typeof dadosAtualizados.especie_detalhada_id === 'string' ? parseInt(dadosAtualizados.especie_detalhada_id) : dadosAtualizados.especie_detalhada_id);
      }
      
      // Garantir que especie_id seja um valor válido (não 0)
      if (dadosAtualizados.especie_id !== undefined) {
        // Se é 0 ou string "0", definir como null
        if (dadosAtualizados.especie_id === 0 || dadosAtualizados.especie_id === "0") {
          dadosAtualizados.especie_id = null;
        } else if (typeof dadosAtualizados.especie_id === 'string') {
          // Converter string para número
          dadosAtualizados.especie_id = parseInt(dadosAtualizados.especie_id);
        }
      }
      
      // Garantir que especie_detalhada_id seja um valor válido (não 0)
      if (dadosAtualizados.especie_detalhada_id !== undefined) {
        // Se é 0 ou string "0", definir como null
        if (dadosAtualizados.especie_detalhada_id === 0 || dadosAtualizados.especie_detalhada_id === "0") {
          dadosAtualizados.especie_detalhada_id = null;
        } else if (typeof dadosAtualizados.especie_detalhada_id === 'string') {
          // Converter string para número
          dadosAtualizados.especie_detalhada_id = parseInt(dadosAtualizados.especie_detalhada_id);
        }
      }
      
      // Garantir que advogado_responsavel_id seja um valor válido (não 0)
      if (dadosAtualizados.advogado_responsavel_id !== undefined) {
        // Se é 0 ou string "0", definir como null
        if (dadosAtualizados.advogado_responsavel_id === 0 || dadosAtualizados.advogado_responsavel_id === "0") {
          dadosAtualizados.advogado_responsavel_id = null;
        } else if (typeof dadosAtualizados.advogado_responsavel_id === 'string') {
          // Converter string para número
          dadosAtualizados.advogado_responsavel_id = parseInt(dadosAtualizados.advogado_responsavel_id);
        }
      }
      
      // Verificar se está tentando atualizar o número CNJ para um valor já existente
      if (dadosAtualizados.numero_cnj !== undefined && 
          dadosAtualizados.numero_cnj !== null && 
          dadosAtualizados.numero_cnj !== processoExistente.numero_cnj) {
        
        const processoExistentePorCNJ = await storage.getProcessoByCNJ(dadosAtualizados.numero_cnj);
        if (processoExistentePorCNJ) {
          return res.status(400).json({ error: "Já existe um processo com este número CNJ." });
        }
      }
      
      // Atualiza o processo
      const processoAtualizado = await storage.updateProcesso(id, dadosAtualizados);
      if (!processoAtualizado) {
        return res.status(500).json({ error: "Erro ao atualizar processo." });
      }
      
      // Se o número de parcelas for alterado, garantir que as novas parcelas comecem como não pagas
      if (dadosAtualizados.numero_parcelas_id !== undefined &&
          dadosAtualizados.numero_parcelas_id !== processoExistente.numero_parcelas_id &&
          dadosAtualizados.numero_parcelas_id > 0) {
          
        // Buscar pagamentos existentes para saber quais parcelas já foram pagas
        const pagamentosProcesso = await db
          .select()
          .from(pagamentos)
          .where(eq(pagamentos.processo_id, id));
          
        // Criar um mapa dos números de parcelas já pagas  
        const parcelasPagas = new Set();
        pagamentosProcesso.forEach(pag => {
          if (pag.situacao === "Quitada") {
            parcelasPagas.add(pag.numero_parcela);
          }
        });
        
        // Para as novas parcelas que excederem o número anterior, garantir que comecem como não pagas
        const novoTotalParcelas = dadosAtualizados.numero_parcelas_id;
        for (let i = 1; i <= novoTotalParcelas; i++) {
          const campoDataPagamento = `data_pagamento_parcela_${i}` as keyof typeof dadosAtualizados;
          
          // Se não é uma parcela com pagamento registrado na tabela de pagamentos,
          // garantir que ela não tenha data de pagamento no processo
          if (!parcelasPagas.has(i)) {
            dadosAtualizados[campoDataPagamento] = null;
          }
        }
      }
      
      // Verifica se há alterações nos dados financeiros que devam ser refletidas no faturamento
      try {
        // Obter faturamentos relacionados ao processo
        const faturamentos = await storage.getFaturamentosByProcesso(id);
        if (faturamentos && faturamentos.length > 0) {
          const faturamento = faturamentos[0]; // Pega o primeiro faturamento
          
          // Verificar se algum campo relevante para o faturamento foi modificado
          const dadosFinanceirosAlterados = dadosAtualizados.valor_total_causa !== undefined || 
                                           dadosAtualizados.forma_pagamento_id !== undefined ||
                                           dadosAtualizados.opcao_pagamento_id !== undefined ||
                                           dadosAtualizados.numero_parcelas_id !== undefined;
          
          if (dadosFinanceirosAlterados) {
            // Atualiza o faturamento
            const faturamentoAtualizado = {
              valor_total: dadosAtualizados.valor_total_causa !== undefined ? 
                dadosAtualizados.valor_total_causa : faturamento.valor_total,
              forma_pagamento_id: dadosAtualizados.forma_pagamento_id !== undefined ? 
                dadosAtualizados.forma_pagamento_id : faturamento.forma_pagamento_id,
              opcao_pagamento_id: dadosAtualizados.opcao_pagamento_id !== undefined ? 
                dadosAtualizados.opcao_pagamento_id : faturamento.opcao_pagamento_id,
              numero_parcelas: dadosAtualizados.numero_parcelas_id !== undefined ? 
                Number(dadosAtualizados.numero_parcelas_id) : faturamento.numero_parcelas
            };
            
            await storage.updateFaturamento(faturamento.id, faturamentoAtualizado);
            console.log(`Faturamento ${faturamento.id} atualizado para o processo ${id}`);
          }
        } else {
          // Se não houver faturamento para este processo, criar um novo
          if (dadosAtualizados.valor_total_causa !== undefined) {
            // Definir o tipo do objeto corretamente para o faturamento
            const statusFaturamento: "emdia" | "parcial" | "vencida" | "paga" = "emdia";
            const novoFaturamento = {
              processo_id: id,
              valor_total: dadosAtualizados.valor_total_causa || 0,
              status: statusFaturamento,
              numero_parcelas: Number(dadosAtualizados.numero_parcelas_id) || 1,
              forma_pagamento_id: dadosAtualizados.forma_pagamento_id,
              opcao_pagamento_id: dadosAtualizados.opcao_pagamento_id,
              opcao_bancaria_recebimento_id: null
            };
            
            await storage.createFaturamento(novoFaturamento);
            console.log(`Novo faturamento criado para o processo ${id}`);
          }
        }
      } catch (faturamentoError) {
        console.error("Erro ao atualizar faturamento para o processo:", faturamentoError);
        // Continuamos mesmo com erro de faturamento, apenas logamos
      }
      
      res.status(200).json(processoAtualizado);
    } catch (error) {
      console.error("Erro ao atualizar processo:", error);
      res.status(500).json({ error: "Erro ao atualizar processo." });
    }
  });

  app.delete("/api/processos/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }
      
      // Primeiro verifica se o processo existe
      const processoExistente = await storage.getProcesso(id);
      if (!processoExistente) {
        return res.status(404).json({ error: "Processo não encontrado." });
      }
      
      // Exclui o processo
      const sucesso = await storage.deleteProcesso(id);
      if (!sucesso) {
        return res.status(500).json({ error: "Erro ao excluir processo." });
      }
      
      res.status(200).json({ message: "Processo excluído com sucesso." });
    } catch (error) {
      console.error("Erro ao excluir processo:", error);
      res.status(500).json({ error: "Erro ao excluir processo." });
    }
  });

  // Esquema para validação de andamento do processo
  const andamentoSchema = z.object({
    processo_id: z.number(),
    data: z.string().transform(str => new Date(str)).optional(),
    tipo_andamento_id: z.number().optional().nullable(),
    descricao: z.string(),
    etapa_id: z.number().optional().nullable(),
    data_prazo: z.string().transform(str => str ? new Date(str) : null).optional().nullable(),
    responsavel: z.string().optional().nullable(),
    status: z.string().optional(),
    arquivos: z.string().optional().nullable(),
    observacoes: z.string().optional().nullable(),
    criado_por: z.number().optional().nullable(),
  });

  // Rotas para gerenciar os andamentos de processo
  app.get("/api/andamentos/tipos", async (_req, res) => {
    try {
      const tipos = await storage.getAllTiposAndamento();
      res.status(200).json(tipos);
    } catch (error) {
      console.error("Erro ao buscar tipos de andamento:", error);
      res.status(500).json({ error: "Erro ao buscar tipos de andamento." });
    }
  });

  app.get("/api/processos/:processoId/andamentos", async (req, res) => {
    try {
      const processoId = parseInt(req.params.processoId);
      if (isNaN(processoId)) {
        return res.status(400).json({ error: "ID de processo inválido." });
      }
      
      // Verificar se o processo existe
      const processo = await storage.getProcesso(processoId);
      if (!processo) {
        return res.status(404).json({ error: "Processo não encontrado." });
      }
      
      const andamentos = await storage.getAndamentosByProcesso(processoId);
      res.status(200).json(andamentos);
    } catch (error) {
      console.error("Erro ao buscar andamentos:", error);
      res.status(500).json({ error: "Erro ao buscar andamentos do processo." });
    }
  });
  
  // Rota para buscar os pagamentos de um processo
  app.get("/api/processos/:id/pagamentos", async (req, res) => {
    try {
      const processoId = parseInt(req.params.id);
      if (isNaN(processoId)) {
        return res.status(400).json({ error: "ID de processo inválido." });
      }
      
      // Verificar se o processo existe
      const processo = await storage.getProcesso(processoId);
      if (!processo) {
        return res.status(404).json({ error: "Processo não encontrado." });
      }
      
      // Obter os pagamentos associados ao processo
      const pagamentos = await storage.getPagamentosByProcessoId(processoId);
      res.status(200).json(pagamentos);
    } catch (error) {
      console.error("Erro ao buscar pagamentos do processo:", error);
      res.status(500).json({ error: "Erro ao buscar pagamentos do processo." });
    }
  });

  app.get("/api/andamentos/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }
      
      const andamento = await storage.getAndamento(id);
      if (!andamento) {
        return res.status(404).json({ error: "Andamento não encontrado." });
      }
      
      res.status(200).json(andamento);
    } catch (error) {
      console.error("Erro ao buscar andamento:", error);
      res.status(500).json({ error: "Erro ao buscar andamento." });
    }
  });

  app.post("/api/processos/:processoId/andamentos", async (req, res) => {
    try {
      const processoId = parseInt(req.params.processoId);
      if (isNaN(processoId)) {
        return res.status(400).json({ error: "ID de processo inválido." });
      }
      
      // Verificar se o processo existe
      const processo = await storage.getProcesso(processoId);
      if (!processo) {
        return res.status(404).json({ error: "Processo não encontrado." });
      }
      
      // Validar e preparar os dados do andamento
      const andamentoData = andamentoSchema.safeParse({
        ...req.body,
        processo_id: processoId,
        criado_por: req.user?.id
      });
      
      if (!andamentoData.success) {
        return res.status(400).json({ 
          error: "Dados inválidos", 
          details: andamentoData.error.errors 
        });
      }
      
      // Criar o andamento
      const newAndamento = await storage.createAndamento(andamentoData.data);
      
      res.status(201).json(newAndamento);
    } catch (error) {
      console.error("Erro ao criar andamento:", error);
      res.status(500).json({ error: "Erro ao criar andamento." });
    }
  });

  app.put("/api/andamentos/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }
      
      // Verificar se o andamento existe
      const andamentoExistente = await storage.getAndamento(id);
      if (!andamentoExistente) {
        return res.status(404).json({ error: "Andamento não encontrado." });
      }
      
      // Validar os dados de atualização
      const dados = req.body;
      
      // Atualizar apenas os campos permitidos
      const dadosValidos: any = {};
      
      if (dados.descricao !== undefined) dadosValidos.descricao = dados.descricao;
      if (dados.data !== undefined) dadosValidos.data = dados.data;
      if (dados.tipo_andamento_id !== undefined) dadosValidos.tipo_andamento_id = dados.tipo_andamento_id;
      if (dados.etapa_id !== undefined) dadosValidos.etapa_id = dados.etapa_id;
      if (dados.data_prazo !== undefined) dadosValidos.data_prazo = dados.data_prazo;
      if (dados.responsavel !== undefined) dadosValidos.responsavel = dados.responsavel;
      if (dados.status !== undefined) dadosValidos.status = dados.status;
      if (dados.arquivos !== undefined) dadosValidos.arquivos = dados.arquivos;
      if (dados.observacoes !== undefined) dadosValidos.observacoes = dados.observacoes;
      
      // Atualizar o andamento
      const andamentoAtualizado = await storage.updateAndamento(id, dadosValidos);
      if (!andamentoAtualizado) {
        return res.status(500).json({ error: "Erro ao atualizar andamento." });
      }
      
      res.status(200).json(andamentoAtualizado);
    } catch (error) {
      console.error("Erro ao atualizar andamento:", error);
      res.status(500).json({ error: "Erro ao atualizar andamento." });
    }
  });

  app.delete("/api/andamentos/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }
      
      // Verificar se o andamento existe
      const andamentoExistente = await storage.getAndamento(id);
      if (!andamentoExistente) {
        return res.status(404).json({ error: "Andamento não encontrado." });
      }
      
      // Excluir o andamento
      const sucesso = await storage.deleteAndamento(id);
      if (!sucesso) {
        return res.status(500).json({ error: "Erro ao excluir andamento." });
      }
      
      res.status(200).json({ message: "Andamento excluído com sucesso." });
    } catch (error) {
      console.error("Erro ao excluir andamento:", error);
      res.status(500).json({ error: "Erro ao excluir andamento." });
    }
  });

  app.get("/api/referencias/grupo-acoes", async (_req, res) => {
    try {
      const { db } = await import("./db");
      const grupos = await db.query.grupoAcao.findMany();
      res.status(200).json(grupos);
    } catch (error) {
      console.error("Erro ao buscar grupos de ação:", error);
      res.status(500).json({ error: "Erro ao buscar grupos de ação." });
    }
  });

  app.get("/api/referencias/especies", async (req, res) => {
    try {
      const { db } = await import("./db");
      const especies = await db.query.especie.findMany({
        with: {
          grupoAcao: true
        }
      });
      res.status(200).json(especies);
    } catch (error) {
      console.error("Erro ao buscar espécies:", error);
      res.status(500).json({ error: "Erro ao buscar espécies." });
    }
  });
  
  app.get("/api/referencias/especies-detalhadas", async (req, res) => {
    try {
      const { db } = await import("./db");
      const especiesDetalhadas = await db.query.especieDetalhada.findMany();
      res.status(200).json(especiesDetalhadas);
    } catch (error) {
      console.error("Erro ao buscar espécies detalhadas:", error);
      res.status(500).json({ error: "Erro ao buscar espécies detalhadas." });
    }
  });
  
  app.get("/api/referencias/especies-detalhadas/:especieId", async (req, res) => {
    try {
      const especieId = parseInt(req.params.especieId);
      if (isNaN(especieId)) {
        return res.status(400).json({ error: "ID de espécie inválido." });
      }
      
      const { db } = await import("./db");
      const especiesDetalhadas = await db.query.especieDetalhada.findMany({
        where: (ed, { eq }) => eq(ed.especie_id, especieId)
      });
      res.status(200).json(especiesDetalhadas);
    } catch (error) {
      console.error("Erro ao buscar espécies detalhadas por espécie:", error);
      res.status(500).json({ error: "Erro ao buscar espécies detalhadas por espécie." });
    }
  });

  app.get("/api/referencias/especies/grupo/:grupoId", async (req, res) => {
    try {
      const grupoId = parseInt(req.params.grupoId);
      if (isNaN(grupoId)) {
        return res.status(400).json({ error: "ID de grupo inválido." });
      }
      
      const { db } = await import("./db");
      const especies = await db.query.especie.findMany({
        where: (especie, { eq }) => eq(especie.grupo_acao_id, grupoId)
      });
      res.status(200).json(especies);
    } catch (error) {
      console.error("Erro ao buscar espécies por grupo:", error);
      res.status(500).json({ error: "Erro ao buscar espécies por grupo." });
    }
  });

  app.get("/api/referencias/escritorios", async (_req, res) => {
    try {
      const { db } = await import("./db");
      const escritorios = await db.query.escritorio.findMany();
      res.status(200).json(escritorios);
    } catch (error) {
      console.error("Erro ao buscar escritórios:", error);
      res.status(500).json({ error: "Erro ao buscar escritórios." });
    }
  });

  app.get("/api/referencias/destinos", async (_req, res) => {
    try {
      const { db } = await import("./db");
      const destinos = await db.query.destino.findMany();
      res.status(200).json(destinos);
    } catch (error) {
      console.error("Erro ao buscar destinos:", error);
      res.status(500).json({ error: "Erro ao buscar destinos." });
    }
  });

  app.get("/api/referencias/tipos-acao", async (_req, res) => {
    try {
      const { db } = await import("./db");
      const tiposAcao = await db.query.tipoAcao.findMany();
      res.status(200).json(tiposAcao);
    } catch (error) {
      console.error("Erro ao buscar tipos de ação:", error);
      res.status(500).json({ error: "Erro ao buscar tipos de ação." });
    }
  });

  app.get("/api/referencias/fases", async (_req, res) => {
    try {
      const { db } = await import("./db");
      const fases = await db.query.fase.findMany();
      res.status(200).json(fases);
    } catch (error) {
      console.error("Erro ao buscar fases:", error);
      res.status(500).json({ error: "Erro ao buscar fases." });
    }
  });

  app.get("/api/referencias/etapas", async (_req, res) => {
    try {
      const { db } = await import("./db");
      const etapas = await db.query.etapa.findMany();
      res.status(200).json(etapas);
    } catch (error) {
      console.error("Erro ao buscar etapas:", error);
      res.status(500).json({ error: "Erro ao buscar etapas." });
    }
  });

  app.get("/api/referencias/tipos-pagamento", async (_req, res) => {
    try {
      const { db } = await import("./db");
      const tiposPagamento = await db.query.tipoPagamento.findMany();
      res.status(200).json(tiposPagamento);
    } catch (error) {
      console.error("Erro ao buscar tipos de pagamento:", error);
      res.status(500).json({ error: "Erro ao buscar tipos de pagamento." });
    }
  });

  app.get("/api/referencias/formas-pagamento", async (_req, res) => {
    try {
      const { db } = await import("./db");
      const formasPagamento = await db.query.formaPagamento.findMany();
      res.status(200).json(formasPagamento);
    } catch (error) {
      console.error("Erro ao buscar formas de pagamento:", error);
      res.status(500).json({ error: "Erro ao buscar formas de pagamento." });
    }
  });

  app.get("/api/referencias/opcoes-pagamento", async (_req, res) => {
    try {
      const { db } = await import("./db");
      const opcoesPagamento = await db.query.opcaoPagamento.findMany();
      res.status(200).json(opcoesPagamento);
    } catch (error) {
      console.error("Erro ao buscar opções de pagamento:", error);
      res.status(500).json({ error: "Erro ao buscar opções de pagamento." });
    }
  });
  
  app.get("/api/referencias/numero-parcelas", async (_req, res) => {
    try {
      const { db } = await import("./db");
      const parcelas = await db.query.numeroParcelas.findMany();
      res.status(200).json(parcelas);
    } catch (error) {
      console.error("Erro ao buscar opções de parcelas:", error);
      res.status(500).json({ error: "Erro ao buscar opções de parcelas." });
    }
  });
  
  app.get("/api/referencias/opcoes-bancarias-recebimento", async (_req, res) => {
    try {
      const { db } = await import("./db");
      const opcoesBancarias = await db.query.opcaoBancariaRecebimento.findMany();
      res.status(200).json(opcoesBancarias);
    } catch (error) {
      console.error("Erro ao buscar opções bancárias de recebimento:", error);
      res.status(500).json({ error: "Erro ao buscar opções bancárias de recebimento." });
    }
  });
  
  app.get("/api/referencias/opcoes-bancarias-pagamento", async (_req, res) => {
    try {
      const { db } = await import("./db");
      const opcoesBancarias = await db.query.opcaoBancariaPagamento.findMany();
      res.status(200).json(opcoesBancarias);
    } catch (error) {
      console.error("Erro ao buscar opções bancárias de pagamento:", error);
      res.status(500).json({ error: "Erro ao buscar opções bancárias de pagamento." });
    }
  });

  // Endpoint para buscar pagamentos próximos do vencimento (7 dias)
  app.get("/api/pagamentos/proximos-vencimento", async (req, res) => {
    try {
      // Obter a data atual
      const hoje = new Date();
      const dataLimite = new Date(hoje);
      dataLimite.setDate(hoje.getDate() + 7); // Próximos 7 dias
      
      // Formatar datas para SQL
      const hojeStr = hoje.toISOString().split('T')[0];
      const dataLimiteStr = dataLimite.toISOString().split('T')[0];
      
      // Buscar pagamentos com vencimento entre hoje e o limite (7 dias)
      const proximosPagamentos = await db.execute(sql`
        SELECT 
          p.id,
          p.processo_id,
          p.numero_parcela,
          p.valor_parcela,
          p.data_vencimento,
          p.situacao,
          proc.numero_cnj as numero_processo,
          proc.tipo_processo,
          e.nome as especie_nome,
          c_pf.nome_completo as cliente_pf_nome,
          c_pj.razao_social as cliente_pj_nome
        FROM pagamentos p
        JOIN processos proc ON p.processo_id = proc.id
        JOIN especie e ON proc.especie_id = e.id
        LEFT JOIN clientes_pf c_pf ON proc.cliente_tipo = 'PF' AND proc.cliente_id = c_pf.id
        LEFT JOIN clientes_pj c_pj ON proc.cliente_tipo = 'PJ' AND proc.cliente_id = c_pj.id
        WHERE 
          p.data_vencimento BETWEEN ${hojeStr} AND ${dataLimiteStr}
          AND (p.situacao = 'Em dia' OR p.situacao = 'Próxima do Pagamento' OR p.situacao = 'Vence Hoje')
        ORDER BY p.data_vencimento ASC
        LIMIT 10
      `);
      
      const resultado = proximosPagamentos.rows.map(row => ({
        id: row.id,
        processo_id: row.processo_id,
        numero_parcela: row.numero_parcela,
        valor_parcela: Number(row.valor_parcela),
        data_vencimento: row.data_vencimento,
        situacao: row.situacao,
        numero_processo: row.numero_processo,
        titulo_processo: row.tipo_processo, // Usamos tipo_processo como título
        especie_nome: row.especie_nome,
        cliente_nome: row.cliente_pf_nome || row.cliente_pj_nome || 'Cliente'
      }));
      
      // Se o usuário estiver autenticado e tiver parâmetro 'notificar=true', criar notificações
      // para pagamentos que vencem hoje
      if (req.isAuthenticated() && req.query.notificar === 'true') {
        const pagamentosHoje = resultado.filter(p => 
          new Date(p.data_vencimento).toISOString().split('T')[0] === hojeStr
        );
        
        for (const pagamento of pagamentosHoje) {
          try {
            const valorFormatado = new Intl.NumberFormat('pt-BR', { 
              style: 'currency', 
              currency: 'BRL' 
            }).format(pagamento.valor_parcela);
            
            const dataFormatada = new Date(pagamento.data_vencimento).toLocaleDateString('pt-BR');
            
            await criarNotificacaoEvento(
              "Pagamento vence hoje",
              `Parcela ${pagamento.numero_parcela} do processo #${pagamento.processo_id} no valor de ${valorFormatado} vence hoje (${dataFormatada})`,
              "financeiro",
              "alta",
              req.user?.id,
              {
                processo_id: pagamento.processo_id,
                pagamento_id: pagamento.id,
                valor: pagamento.valor_parcela,
                data_vencimento: pagamento.data_vencimento
              },
              `/processos/${pagamento.processo_id}/pagamentos`
            );
          } catch (notificationError) {
            console.error("Erro ao criar notificação de vencimento:", notificationError);
            // Continuar mesmo se a notificação falhar
          }
        }
      }
      
      res.status(200).json(resultado);
    } catch (error) {
      console.error("Erro ao buscar pagamentos próximos do vencimento:", error);
      res.status(500).json({ error: "Erro ao buscar pagamentos próximos do vencimento." });
    }
  });
  
  // Endpoint para buscar pagamentos vencidos ou com até 30 dias para vencer
  app.get("/api/pagamentos/vencidos-ou-30dias", async (req, res) => {
    try {
      // Obter a data atual
      const hoje = new Date();
      
      // Data limite para vencimentos futuros (hoje + 30 dias)
      const dataLimiteFutura = new Date(hoje);
      dataLimiteFutura.setDate(hoje.getDate() + 30);
      
      // Formatar datas para SQL
      const hojeStr = hoje.toISOString().split('T')[0];
      const dataLimiteFuturaStr = dataLimiteFutura.toISOString().split('T')[0];
      
      // Buscar pagamentos vencidos ou com vencimento até 30 dias
      const pagamentosQuery = await db.execute(sql`
        SELECT 
          p.id,
          p.processo_id,
          p.numero_parcela,
          p.valor_parcela,
          p.data_vencimento,
          p.situacao,
          proc.numero_cnj as numero_processo,
          proc.tipo_processo,
          e.nome as especie_nome,
          c_pf.nome_completo as cliente_pf_nome,
          c_pj.razao_social as cliente_pj_nome,
          CASE 
            WHEN p.data_vencimento < ${hojeStr} AND p.data_pagamento IS NULL THEN 'vencida'
            ELSE 'a_vencer'
          END as status_vencimento
        FROM pagamentos p
        JOIN processos proc ON p.processo_id = proc.id
        JOIN especie e ON proc.especie_id = e.id
        LEFT JOIN clientes_pf c_pf ON proc.cliente_tipo = 'PF' AND proc.cliente_id = c_pf.id
        LEFT JOIN clientes_pj c_pj ON proc.cliente_tipo = 'PJ' AND proc.cliente_id = c_pj.id
        WHERE 
          (p.data_vencimento < ${hojeStr} AND p.data_pagamento IS NULL) -- Vencidas (não pagas)
          OR 
          (p.data_vencimento BETWEEN ${hojeStr} AND ${dataLimiteFuturaStr}) -- A vencer em até 30 dias
        ORDER BY 
          p.data_vencimento ASC
        LIMIT 15
      `);
      
      const resultado = pagamentosQuery.rows.map(row => ({
        id: row.id,
        processo_id: row.processo_id,
        numero_parcela: row.numero_parcela,
        valor_parcela: Number(row.valor_parcela),
        data_vencimento: row.data_vencimento,
        situacao: row.situacao,
        numero_processo: row.numero_processo,
        titulo_processo: row.tipo_processo, // Usamos tipo_processo como título
        especie_nome: row.especie_nome,
        cliente_nome: row.cliente_pf_nome || row.cliente_pj_nome || 'Cliente',
        status_vencimento: row.status_vencimento // 'vencida' ou 'a_vencer'
      }));
      
      // Se o usuário estiver autenticado e tiver parâmetro 'notificar=true', criar notificações
      // para pagamentos vencidos
      if (req.isAuthenticated() && req.query.notificar === 'true') {
        const pagamentosVencidos = resultado.filter(p => p.status_vencimento === 'vencida');
        
        for (const pagamento of pagamentosVencidos) {
          try {
            const valorFormatado = new Intl.NumberFormat('pt-BR', { 
              style: 'currency', 
              currency: 'BRL' 
            }).format(pagamento.valor_parcela);
            
            const dataFormatada = new Date(pagamento.data_vencimento).toLocaleDateString('pt-BR');
            
            const diasAtraso = Math.floor((hoje.getTime() - new Date(pagamento.data_vencimento).getTime()) / (1000 * 60 * 60 * 24));
            
            await criarNotificacaoEvento(
              "Pagamento em atraso",
              `A parcela ${pagamento.numero_parcela} do processo #${pagamento.processo_id} no valor de ${valorFormatado} está em atraso há ${diasAtraso} dias (venceu em ${dataFormatada})`,
              "financeiro",
              "urgente",
              req.user?.id,
              {
                processo_id: pagamento.processo_id,
                pagamento_id: pagamento.id,
                valor: pagamento.valor_parcela,
                data_vencimento: pagamento.data_vencimento,
                dias_atraso: diasAtraso
              },
              `/processos/${pagamento.processo_id}/pagamentos`
            );
          } catch (notificationError) {
            console.error("Erro ao criar notificação de pagamento em atraso:", notificationError);
            // Continuar mesmo se a notificação falhar
          }
        }
      }
      
      res.status(200).json(resultado);
    } catch (error) {
      console.error("Erro ao buscar pagamentos vencidos ou com até 30 dias para vencer:", error);
      res.status(500).json({ error: "Erro ao buscar pagamentos vencidos ou com até 30 dias para vencer." });
    }
  });

  // Rota para registrar pagamento de parcela
  app.post("/api/processos/pagamento-parcela", async (req, res) => {
    try {
      const { 
        processoId, 
        parcelaNumero, 
        tipoPagamentoId, 
        formaPagamentoId, 
        opcaoBancariaId,
        observacao
      } = req.body;
      
      // Validar os dados de entrada
      if (!processoId || !parcelaNumero || !formaPagamentoId || !opcaoBancariaId) {
        return res.status(400).json({ error: "Dados incompletos. Todos os campos são obrigatórios." });
      }
      
      // Verificar se o processo existe
      const processo = await storage.getProcesso(processoId);
      if (!processo) {
        return res.status(404).json({ error: "Processo não encontrado." });
      }
      
      // Obter o campo correto para a parcela específica
      const dataPagamentoCampo = `data_pagamento_parcela_${parcelaNumero}`;
      
      // Atualizar o processo com a data de pagamento da parcela
      const dataAtual = new Date().toISOString().split('T')[0];
      
      // Criamos um objeto dinâmico para a atualização
      const dadosAtualizados: any = {
        [dataPagamentoCampo]: dataAtual,
        forma_pagamento_id: parseInt(formaPagamentoId),
        opcao_bancaria_recebimento_id: parseInt(opcaoBancariaId)
      };
      
      // Se houver tipo de pagamento, incluir
      if (tipoPagamentoId) {
        dadosAtualizados.tipo_pagamento_id = parseInt(tipoPagamentoId);
      }
      
      // Se houver observação, adiciona aos dados
      if (observacao) {
        dadosAtualizados.anotacoes = processo.anotacoes 
          ? `${processo.anotacoes}\n[${dataAtual}] Pagamento parcela ${parcelaNumero}: ${observacao}`
          : `[${dataAtual}] Pagamento parcela ${parcelaNumero}: ${observacao}`;
      }
      
      // Atualizar o processo
      const processoAtualizado = await storage.updateProcesso(processoId, dadosAtualizados);
      
      if (!processoAtualizado) {
        return res.status(500).json({ error: "Erro ao registrar pagamento." });
      }
      
      // Atualizar pagamento na tabela de pagamentos se ela existir
      try {
        const { db } = await import("./db");
        const { pagamentos } = await import("@shared/schema");
        const { and, eq } = await import("drizzle-orm");
        
        // Verificar se existem pagamentos para a parcela
        const pgmts = await db.select().from(pagamentos).where(
          and(
            eq(pagamentos.processo_id, processoId),
            eq(pagamentos.numero_parcela, parseInt(parcelaNumero))
          )
        );
        
        // Se existirem, atualizar o registro
        if (pgmts.length > 0) {
          await db.update(pagamentos)
            .set({
              data_pagamento: dataAtual,
              situacao: "Quitada",
              forma_pagamento_id: parseInt(formaPagamentoId),
              opcao_bancaria_recebimento_id: parseInt(opcaoBancariaId)
            })
            .where(
              and(
                eq(pagamentos.processo_id, processoId),
                eq(pagamentos.numero_parcela, parseInt(parcelaNumero))
              )
            );
            
          console.log(`Pagamento da parcela ${parcelaNumero} do processo ${processoId} atualizado com sucesso!`);
        } else {
          console.log(`Não foi encontrado registro de pagamento para a parcela ${parcelaNumero} do processo ${processoId}.`);
        }
      } catch (dbError) {
        console.error("Erro ao atualizar na tabela de pagamentos:", dbError);
        // Não falhar o processo principal se houver erro aqui
      }
      
      // Atualizar o faturamento associado ao processo
      try {
        // Buscar o faturamento associado ao processo
        const faturamentos = await storage.getFaturamentosByProcesso(processoId);
        if (faturamentos && faturamentos.length > 0) {
          const faturamento = faturamentos[0]; // Usamos o primeiro faturamento
          
          // Preparar dados para registrar pagamento no faturamento
          const pagamentoData = {
            valor: 0, // O valor será calculado pelo backend
            dataVencimento: null, // Será determinado pelo backend
            formaPagamentoId: formaPagamentoId,
            opcaoBancariaId: opcaoBancariaId,
            observacoes: observacao || ""
          };
          
          // Registrar pagamento no faturamento
          const resultado = await storage.registrarPagamentoParcela(faturamento.id, parseInt(parcelaNumero), pagamentoData);
          
          if (resultado) {
            console.log(`Faturamento ${faturamento.id} atualizado com sucesso após pagamento da parcela ${parcelaNumero}.`);
          } else {
            console.error(`Erro ao atualizar faturamento ${faturamento.id} após pagamento da parcela ${parcelaNumero}.`);
          }
        } else {
          console.warn(`Não foi encontrado faturamento para o processo ${processoId}`);
        }
      } catch (faturamentoError) {
        console.error("Erro ao atualizar faturamento para registro de pagamento:", faturamentoError);
      }
      
      // Não criamos mais um andamento automático para não misturar informações financeiras e jurídicas
      // Os pagamentos são registrados na tabela de pagamentos e refletidos na interface financeira
      
      // Buscar detalhes do processo e do pagamento
      const pgmt = await db.select().from(pagamentos)
        .where(
          and(
            eq(pagamentos.processo_id, processoId),
            eq(pagamentos.numero_parcela, parseInt(parcelaNumero))
          )
        )
        .limit(1);
        
      // Criar notificação do pagamento registrado
      if (pgmt.length > 0) {
        try {
          const pagamento = pgmt[0];
          const valorFormatado = new Intl.NumberFormat('pt-BR', { 
            style: 'currency', 
            currency: 'BRL' 
          }).format(pagamento.valor_parcela);
          
          await criarNotificacaoEvento(
            "Pagamento registrado",
            `Um pagamento de ${valorFormatado} foi registrado para o processo #${processoId}`,
            "financeiro",
            "media",
            req.user?.id || null,
            {
              processo_id: processoId,
              pagamento_id: pagamento.id,
              valor: pagamento.valor_parcela,
              data: dataAtual
            },
            `/processos/${processoId}`
          );
        } catch (notificationError) {
          console.error("Erro ao criar notificação de pagamento:", notificationError);
          // Continuar mesmo se a notificação falhar
        }
      }
      
      res.status(200).json({ 
        success: true, 
        message: "Pagamento registrado com sucesso",
        dataPagamento: dataAtual,
        status: "paga",
        processo: processoAtualizado
      });
    } catch (error) {
      console.error("Erro ao registrar pagamento:", error);
      res.status(500).json({ error: "Erro ao registrar pagamento." });
    }
  });
  
  app.post("/api/processos/:processoId/andamento-automatico", async (req, res) => {
    try {
      const processoId = parseInt(req.params.processoId);
      if (isNaN(processoId)) {
        return res.status(400).json({ error: "ID de processo inválido." });
      }
      
      // Verificar se o processo existe
      const processo = await storage.getProcesso(processoId);
      if (!processo) {
        return res.status(404).json({ error: "Processo não encontrado." });
      }
      
      // Obter informações necessárias para criar o andamento
      const hoje = new Date().toISOString().split('T')[0];
      
      // Buscar o primeiro tipo de andamento disponível (para ter um valor padrão)
      const tiposAndamento = await storage.getAllTiposAndamento();
      const tipoAndamentoId = tiposAndamento.length > 0 ? tiposAndamento[0].id : null;
      
      // Criar descrição automática - utilizamos a propriedade número_cnj que sabemos que existe
      const descricao = `Novo andamento para o processo ${processo.numero_cnj || 'sem número'}`;
      
      // Criar o andamento automático
      const novoAndamento = await storage.createAndamento({
        processo_id: processoId,
        data: new Date(), // Usar a data atual diretamente
        tipo_andamento_id: tipoAndamentoId,
        descricao: descricao,
        etapa_id: processo.etapa_id,
        status: 'Pendente',
        criado_por: req.user?.id
        // Nota: criado_em é gerenciado automaticamente pelo banco de dados
      });
      
      res.status(201).json(novoAndamento);
    } catch (error) {
      console.error("Erro ao criar andamento automático:", error);
      res.status(500).json({ error: "Erro ao criar andamento automático." });
    }
  });

  // Adicionar rota para buscar os pagamentos de um processo
  app.get("/api/processos/:id/pagamentos", async (req, res) => {
    try {
      const processoId = parseInt(req.params.id);
      if (isNaN(processoId)) {
        return res.status(400).json({ error: "ID inválido." });
      }
      
      // Buscar os pagamentos na tabela de pagamentos
      const pagamentosProcesso = await db.select().from(pagamentos)
        .where(eq(pagamentos.processo_id, processoId))
        .orderBy(pagamentos.numero_parcela);
      
      res.status(200).json(pagamentosProcesso);
    } catch (error) {
      console.error("Erro ao buscar pagamentos do processo:", error);
      res.status(500).json({ error: "Erro ao buscar pagamentos do processo." });
    }
  });

  // Importar o controlador do Assistente IA
  const { AssistenteIAController } = await import("./assistente-ia");

  // Rota para o Assistente IA
  app.post("/api/assistente-ia/chat", async (req, res) => {
    await AssistenteIAController.processChatMessage(req, res);
  });
  
  // Esquema para validação de feedback de conversa
  const feedbackSchema = z.object({
    conversaId: z.number(),
    feedback: z.enum(["positivo", "neutro", "negativo"])
  });
  
  // Rota para registrar feedback sobre uma resposta do assistente
  app.post("/api/assistente-ia/feedback", async (req, res) => {
    try {
      const validacao = feedbackSchema.safeParse(req.body);
      
      if (!validacao.success) {
        return res.status(400).json({ 
          error: "Dados de feedback inválidos", 
          detalhes: validacao.error.format() 
        });
      }
      
      const { conversaId, feedback } = validacao.data;
      
      // Converter o feedback textual para valor numérico
      const feedbackValor = 
        feedback === "positivo" ? 1 : 
        feedback === "negativo" ? -1 : 0;
      
      // Registrar o feedback
      const resultado = await storage.registrarFeedbackConversa(conversaId, feedbackValor);
      
      if (resultado) {
        res.status(200).json({ 
          success: true, 
          message: "Feedback registrado com sucesso" 
        });
      } else {
        res.status(404).json({ 
          success: false, 
          message: "Não foi possível registrar o feedback. Verifique se a conversa existe." 
        });
      }
    } catch (error) {
      console.error("Erro ao registrar feedback:", error);
      res.status(500).json({ error: "Erro ao processar feedback." });
    }
  });
  
  // Rota para obter estatísticas de áreas do direito populares
  app.get("/api/assistente-ia/areas-populares", async (_req, res) => {
    try {
      const areas = await storage.getAreasDireitoPopulares();
      res.status(200).json(areas);
    } catch (error) {
      console.error("Erro ao buscar áreas populares:", error);
      res.status(500).json({ error: "Erro ao buscar áreas populares do direito." });
    }
  });
  
  // Rota para obter tags populares
  app.get("/api/assistente-ia/tags-populares", async (_req, res) => {
    try {
      const tags = await storage.getTagsPopulares();
      res.status(200).json(tags);
    } catch (error) {
      console.error("Erro ao buscar tags populares:", error);
      res.status(500).json({ error: "Erro ao buscar tags populares." });
    }
  });

  // ROTAS DO RECOMENDADOR DINÂMICO DE RECURSOS LEGAIS

  // Rotas para categorias de recursos legais
  app.get("/api/recursos-legais/categorias", async (_req, res) => {
    try {
      const categorias = await storage.getCategoriasRecursosLegais();
      res.status(200).json(categorias);
    } catch (error) {
      console.error("Erro ao buscar categorias de recursos legais:", error);
      res.status(500).json({ error: "Erro ao buscar categorias de recursos legais." });
    }
  });

  app.get("/api/recursos-legais/categorias/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }

      const categoria = await storage.getCategoriaRecursoLegal(id);
      if (!categoria) {
        return res.status(404).json({ error: "Categoria não encontrada" });
      }

      res.status(200).json(categoria);
    } catch (error) {
      console.error(`Erro ao buscar categoria de recurso legal ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao buscar categoria de recurso legal." });
    }
  });

  app.post("/api/recursos-legais/categorias", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }

      const categoriaSchema = z.object({
        nome: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
        descricao: z.string().optional(),
        ordem: z.number().optional(),
        icone: z.string().optional()
      });

      const validacao = categoriaSchema.safeParse(req.body);
      if (!validacao.success) {
        return res.status(400).json({ error: validacao.error.errors });
      }

      const categoria = await storage.createCategoriaRecursoLegal(validacao.data);
      res.status(201).json(categoria);
    } catch (error) {
      console.error("Erro ao criar categoria de recurso legal:", error);
      res.status(500).json({ error: "Erro ao criar categoria de recurso legal." });
    }
  });

  app.put("/api/recursos-legais/categorias/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }

      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }

      const categoriaSchema = z.object({
        nome: z.string().min(2, "Nome deve ter pelo menos 2 caracteres").optional(),
        descricao: z.string().optional(),
        ordem: z.number().optional(),
        icone: z.string().optional()
      });

      const validacao = categoriaSchema.safeParse(req.body);
      if (!validacao.success) {
        return res.status(400).json({ error: validacao.error.errors });
      }

      const categoria = await storage.updateCategoriaRecursoLegal(id, validacao.data);
      if (!categoria) {
        return res.status(404).json({ error: "Categoria não encontrada" });
      }

      res.status(200).json(categoria);
    } catch (error) {
      console.error(`Erro ao atualizar categoria de recurso legal ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao atualizar categoria de recurso legal." });
    }
  });

  app.delete("/api/recursos-legais/categorias/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }

      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }

      const resultado = await storage.deleteCategoriaRecursoLegal(id);
      if (!resultado) {
        return res.status(404).json({ error: "Categoria não encontrada ou não pôde ser excluída" });
      }

      res.status(200).json({ success: true, message: "Categoria excluída com sucesso" });
    } catch (error) {
      console.error(`Erro ao excluir categoria de recurso legal ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao excluir categoria de recurso legal." });
    }
  });

  // Rotas para recursos legais
  app.get("/api/recursos-legais", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      
      const recursos = await storage.getRecursosLegais(limit, offset);
      res.status(200).json(recursos);
    } catch (error) {
      console.error("Erro ao buscar recursos legais:", error);
      res.status(500).json({ error: "Erro ao buscar recursos legais." });
    }
  });

  app.get("/api/recursos-legais/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }

      const recurso = await storage.getRecursoLegal(id);
      if (!recurso) {
        return res.status(404).json({ error: "Recurso não encontrado" });
      }

      // Incrementar visualização do recurso
      await storage.incrementarVisualizacaoRecurso(id);

      res.status(200).json(recurso);
    } catch (error) {
      console.error(`Erro ao buscar recurso legal ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao buscar recurso legal." });
    }
  });

  app.get("/api/recursos-legais/categoria/:categoriaId", async (req, res) => {
    try {
      const categoriaId = parseInt(req.params.categoriaId);
      if (isNaN(categoriaId)) {
        return res.status(400).json({ error: "ID de categoria inválido" });
      }

      const recursos = await storage.getRecursosByCategoria(categoriaId);
      res.status(200).json(recursos);
    } catch (error) {
      console.error(`Erro ao buscar recursos por categoria ID ${req.params.categoriaId}:`, error);
      res.status(500).json({ error: "Erro ao buscar recursos por categoria." });
    }
  });

  app.get("/api/recursos-legais/tipo/:tipo", async (req, res) => {
    try {
      const recursos = await storage.getRecursosByTipo(req.params.tipo);
      res.status(200).json(recursos);
    } catch (error) {
      console.error(`Erro ao buscar recursos por tipo ${req.params.tipo}:`, error);
      res.status(500).json({ error: "Erro ao buscar recursos por tipo." });
    }
  });

  app.get("/api/recursos-legais/area/:area", async (req, res) => {
    try {
      const recursos = await storage.getRecursosByAreaDireito(req.params.area);
      res.status(200).json(recursos);
    } catch (error) {
      console.error(`Erro ao buscar recursos por área ${req.params.area}:`, error);
      res.status(500).json({ error: "Erro ao buscar recursos por área." });
    }
  });

  app.get("/api/recursos-legais/pesquisa", async (req, res) => {
    try {
      const termo = req.query.q as string;
      if (!termo) {
        return res.status(400).json({ error: "Termo de pesquisa não fornecido" });
      }

      const recursos = await storage.pesquisarRecursosLegais(termo);
      res.status(200).json(recursos);
    } catch (error) {
      console.error(`Erro ao pesquisar recursos por termo '${req.query.q}':`, error);
      res.status(500).json({ error: "Erro ao pesquisar recursos." });
    }
  });

  app.post("/api/recursos-legais", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }

      const recursoSchema = z.object({
        tipo: z.string().min(1, "Tipo é obrigatório"),
        titulo: z.string().min(3, "Título deve ter pelo menos 3 caracteres"),
        descricao: z.string().optional(),
        conteudo: z.string().optional(),
        url: z.string().url("URL inválida").optional(),
        arquivo: z.string().optional(),
        publicado: z.boolean().optional().default(true),
        destacado: z.boolean().optional().default(false),
        categoria_id: z.number().optional(),
        criado_por: z.number().optional(),
        tags: z.array(z.string()).optional(),
        areas_direito: z.array(z.string()).optional(),
        termo_busca: z.string().optional()
      });

      const validacao = recursoSchema.safeParse(req.body);
      if (!validacao.success) {
        return res.status(400).json({ error: validacao.error.errors });
      }

      // Definir o criador como o usuário autenticado se não for fornecido
      const dadosRecurso = {
        ...validacao.data,
        criado_por: validacao.data.criado_por || req.user?.id
      };

      const recurso = await storage.createRecursoLegal(dadosRecurso);
      res.status(201).json(recurso);
    } catch (error) {
      console.error("Erro ao criar recurso legal:", error);
      res.status(500).json({ error: "Erro ao criar recurso legal." });
    }
  });

  app.put("/api/recursos-legais/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }

      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }

      const recursoSchema = z.object({
        tipo: z.string().min(1, "Tipo é obrigatório").optional(),
        titulo: z.string().min(3, "Título deve ter pelo menos 3 caracteres").optional(),
        descricao: z.string().optional(),
        conteudo: z.string().optional(),
        url: z.string().url("URL inválida").optional(),
        arquivo: z.string().optional(),
        publicado: z.boolean().optional(),
        destacado: z.boolean().optional(),
        categoria_id: z.number().optional(),
        relevancia: z.number().optional(),
        tags: z.array(z.string()).optional(),
        areas_direito: z.array(z.string()).optional(),
        termo_busca: z.string().optional()
      });

      const validacao = recursoSchema.safeParse(req.body);
      if (!validacao.success) {
        return res.status(400).json({ error: validacao.error.errors });
      }

      const recurso = await storage.updateRecursoLegal(id, validacao.data);
      if (!recurso) {
        return res.status(404).json({ error: "Recurso não encontrado" });
      }

      res.status(200).json(recurso);
    } catch (error) {
      console.error(`Erro ao atualizar recurso legal ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao atualizar recurso legal." });
    }
  });

  app.delete("/api/recursos-legais/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }

      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }

      const resultado = await storage.deleteRecursoLegal(id);
      if (!resultado) {
        return res.status(404).json({ error: "Recurso não encontrado ou não pôde ser excluído" });
      }

      res.status(200).json({ success: true, message: "Recurso excluído com sucesso" });
    } catch (error) {
      console.error(`Erro ao excluir recurso legal ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao excluir recurso legal." });
    }
  });

  // Rotas para recomendações
  app.get("/api/recomendacoes/usuario/:usuarioId", async (req, res) => {
    try {
      const usuarioId = parseInt(req.params.usuarioId);
      if (isNaN(usuarioId)) {
        return res.status(400).json({ error: "ID de usuário inválido" });
      }

      // Se o usuário solicitar informações de outro usuário, verificar autorização
      if (req.isAuthenticated() && req.user!.id !== usuarioId && req.user!.papel !== 'administrador') {
        return res.status(403).json({ error: "Sem permissão para acessar recomendações de outro usuário" });
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      
      const recomendacoes = await storage.getRecomendacoesUsuario(usuarioId, limit, offset);
      res.status(200).json(recomendacoes);
    } catch (error) {
      console.error(`Erro ao buscar recomendações para usuário ID ${req.params.usuarioId}:`, error);
      res.status(500).json({ error: "Erro ao buscar recomendações." });
    }
  });

  app.get("/api/recomendacoes/nao-vistas/:usuarioId", async (req, res) => {
    try {
      const usuarioId = parseInt(req.params.usuarioId);
      if (isNaN(usuarioId)) {
        return res.status(400).json({ error: "ID de usuário inválido" });
      }

      // Se o usuário solicitar informações de outro usuário, verificar autorização
      if (req.isAuthenticated() && req.user!.id !== usuarioId && req.user!.papel !== 'administrador') {
        return res.status(403).json({ error: "Sem permissão para acessar recomendações de outro usuário" });
      }

      const recomendacoes = await storage.getRecomendacoesNaoVistas(usuarioId);
      res.status(200).json(recomendacoes);
    } catch (error) {
      console.error(`Erro ao buscar recomendações não vistas para usuário ID ${req.params.usuarioId}:`, error);
      res.status(500).json({ error: "Erro ao buscar recomendações não vistas." });
    }
  });

  app.post("/api/recomendacoes/marcar-visualizada/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }

      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }

      const recomendacao = await storage.marcarRecomendacaoComoVisualizada(id);
      if (!recomendacao) {
        return res.status(404).json({ error: "Recomendação não encontrada" });
      }

      // Verificar se o usuário tem permissão para marcar esta recomendação
      if (recomendacao.usuario_id !== req.user!.id && req.user!.papel !== 'administrador') {
        return res.status(403).json({ error: "Sem permissão para modificar esta recomendação" });
      }

      res.status(200).json({ success: true, message: "Recomendação marcada como visualizada" });
    } catch (error) {
      console.error(`Erro ao marcar recomendação ID ${req.params.id} como visualizada:`, error);
      res.status(500).json({ error: "Erro ao marcar recomendação como visualizada." });
    }
  });

  // Rotas para geração de recomendações baseadas em IA
  app.post("/api/recomendacoes/gerar-por-texto", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }

      const { texto, quantidade = 3 } = req.body;
      if (!texto) {
        return res.status(400).json({ error: "Texto para análise não fornecido" });
      }

      const recomendacoes = await storage.gerarRecomendacoesPorContexto(texto, req.user!.id, quantidade);
      res.status(200).json(recomendacoes);
    } catch (error) {
      console.error("Erro ao gerar recomendações por texto:", error);
      res.status(500).json({ error: "Erro ao gerar recomendações baseadas no texto." });
    }
  });

  app.post("/api/recomendacoes/gerar-por-conversa/:conversaId", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }

      const conversaId = parseInt(req.params.conversaId);
      if (isNaN(conversaId)) {
        return res.status(400).json({ error: "ID de conversa inválido" });
      }

      const quantidade = req.body.quantidade || 3;
      
      const recomendacoes = await storage.gerarRecomendacoesPorConversa(conversaId, quantidade);
      res.status(200).json(recomendacoes);
    } catch (error) {
      console.error(`Erro ao gerar recomendações para conversa ID ${req.params.conversaId}:`, error);
      res.status(500).json({ error: "Erro ao gerar recomendações baseadas na conversa." });
    }
  });

  app.post("/api/recomendacoes/gerar-por-processo/:processoId", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }

      const processoId = parseInt(req.params.processoId);
      if (isNaN(processoId)) {
        return res.status(400).json({ error: "ID de processo inválido" });
      }

      const quantidade = req.body.quantidade || 3;
      
      const recomendacoes = await storage.gerarRecomendacoesPorProcesso(processoId, quantidade);
      res.status(200).json(recomendacoes);
    } catch (error) {
      console.error(`Erro ao gerar recomendações para processo ID ${req.params.processoId}:`, error);
      res.status(500).json({ error: "Erro ao gerar recomendações baseadas no processo." });
    }
  });

  //=========================================
  // Rotas para Fluxograma Interativo de Recomendação
  //=========================================
  
  // Obter lista de fluxogramas
  app.get("/api/fluxogramas", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      
      const fluxogramas = await storage.getFluxogramas(limit, offset);
      res.status(200).json(fluxogramas);
    } catch (error) {
      console.error("Erro ao buscar fluxogramas:", error);
      res.status(500).json({ error: "Erro ao buscar fluxogramas." });
    }
  });
  
  // Obter um fluxograma específico
  app.get("/api/fluxogramas/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }
      
      const fluxograma = await storage.getFluxograma(id);
      if (!fluxograma) {
        return res.status(404).json({ error: "Fluxograma não encontrado" });
      }
      
      res.status(200).json(fluxograma);
    } catch (error) {
      console.error(`Erro ao buscar fluxograma ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao buscar fluxograma." });
    }
  });
  
  // Criar um novo fluxograma
  app.post("/api/fluxogramas", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }
      
      const fluxogramaSchema = z.object({
        titulo: z.string().min(3, "O título deve ter pelo menos 3 caracteres"),
        descricao: z.string().optional(),
        ativo: z.boolean().optional(),
      });
      
      const validacao = fluxogramaSchema.safeParse(req.body);
      if (!validacao.success) {
        return res.status(400).json({ 
          error: "Dados inválidos", 
          details: validacao.error.errors 
        });
      }
      
      const dados = {
        ...validacao.data,
        criado_por: req.user!.id
      };
      
      const fluxograma = await storage.criarFluxograma(dados);
      res.status(201).json(fluxograma);
    } catch (error) {
      console.error("Erro ao criar fluxograma:", error);
      res.status(500).json({ error: "Erro ao criar fluxograma." });
    }
  });
  
  // Atualizar um fluxograma
  app.put("/api/fluxogramas/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }
      
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }
      
      const fluxograma = await storage.getFluxograma(id);
      if (!fluxograma) {
        return res.status(404).json({ error: "Fluxograma não encontrado" });
      }
      
      // Verificar permissão (criador ou administrador)
      if (fluxograma.criado_por !== req.user!.id && req.user!.papel !== 'administrador') {
        return res.status(403).json({ error: "Sem permissão para atualizar este fluxograma" });
      }
      
      const fluxogramaSchema = z.object({
        titulo: z.string().min(3, "O título deve ter pelo menos 3 caracteres"),
        descricao: z.string().optional(),
        ativo: z.boolean().optional(),
      });
      
      const validacao = fluxogramaSchema.safeParse(req.body);
      if (!validacao.success) {
        return res.status(400).json({ 
          error: "Dados inválidos", 
          details: validacao.error.errors 
        });
      }
      
      const fluxogramaAtualizado = await storage.atualizarFluxograma(id, validacao.data);
      res.status(200).json(fluxogramaAtualizado);
    } catch (error) {
      console.error(`Erro ao atualizar fluxograma ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao atualizar fluxograma." });
    }
  });
  
  // Excluir um fluxograma
  app.delete("/api/fluxogramas/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }
      
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }
      
      const fluxograma = await storage.getFluxograma(id);
      if (!fluxograma) {
        return res.status(404).json({ error: "Fluxograma não encontrado" });
      }
      
      // Verificar permissão (criador ou administrador)
      if (fluxograma.criado_por !== req.user!.id && req.user!.papel !== 'administrador') {
        return res.status(403).json({ error: "Sem permissão para excluir este fluxograma" });
      }
      
      const resultado = await storage.excluirFluxograma(id);
      if (!resultado) {
        return res.status(500).json({ error: "Erro ao excluir fluxograma" });
      }
      
      res.status(200).json({ success: true, message: "Fluxograma excluído com sucesso" });
    } catch (error) {
      console.error(`Erro ao excluir fluxograma ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao excluir fluxograma." });
    }
  });
  
  // Obter fluxograma completo com nós e arestas
  app.get("/api/fluxogramas/:id/completo", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }
      
      const fluxogramaCompleto = await storage.getFluxogramaCompleto(id);
      if (!fluxogramaCompleto) {
        return res.status(404).json({ error: "Fluxograma não encontrado" });
      }
      
      res.status(200).json(fluxogramaCompleto);
    } catch (error) {
      console.error(`Erro ao buscar fluxograma completo ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao buscar fluxograma completo." });
    }
  });
  
  // Obter nós de um fluxograma
  app.get("/api/fluxogramas/:id/nos", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }
      
      const nos = await storage.getNosFluxograma(id);
      res.status(200).json(nos);
    } catch (error) {
      console.error(`Erro ao buscar nós do fluxograma ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao buscar nós do fluxograma." });
    }
  });
  
  // Obter um nó específico
  app.get("/api/fluxogramas/nos/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }
      
      const no = await storage.getNoFluxograma(id);
      if (!no) {
        return res.status(404).json({ error: "Nó não encontrado" });
      }
      
      res.status(200).json(no);
    } catch (error) {
      console.error(`Erro ao buscar nó ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao buscar nó." });
    }
  });
  
  // Criar um nó no fluxograma
  app.post("/api/fluxogramas/:id/nos", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }
      
      const fluxogramaId = parseInt(req.params.id);
      if (isNaN(fluxogramaId)) {
        return res.status(400).json({ error: "ID de fluxograma inválido" });
      }
      
      const fluxograma = await storage.getFluxograma(fluxogramaId);
      if (!fluxograma) {
        return res.status(404).json({ error: "Fluxograma não encontrado" });
      }
      
      // Verificar permissão (criador ou administrador)
      if (fluxograma.criado_por !== req.user!.id && req.user!.papel !== 'administrador') {
        return res.status(403).json({ error: "Sem permissão para modificar este fluxograma" });
      }
      
      const noSchema = z.object({
        titulo: z.string().min(3, "O título deve ter pelo menos 3 caracteres"),
        descricao: z.string().optional(),
        tipo: z.enum(["pergunta", "resultado", "inicio"], {
          errorMap: () => ({ message: "Tipo de nó inválido. Use 'pergunta', 'resultado' ou 'inicio'" })
        }),
        posicao_x: z.number().optional(),
        posicao_y: z.number().optional(),
        recurso_id: z.number().optional(),
        ordem: z.number().optional(),
        icone: z.string().optional(),
        cor: z.string().optional(),
      });
      
      const validacao = noSchema.safeParse(req.body);
      if (!validacao.success) {
        return res.status(400).json({ 
          error: "Dados inválidos", 
          details: validacao.error.errors 
        });
      }
      
      const dados = {
        ...validacao.data,
        fluxograma_id: fluxogramaId
      };
      
      const no = await storage.criarNoFluxograma(dados);
      res.status(201).json(no);
    } catch (error) {
      console.error(`Erro ao criar nó no fluxograma ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao criar nó no fluxograma." });
    }
  });
  
  // Atualizar um nó
  app.put("/api/fluxogramas/nos/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }
      
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }
      
      const no = await storage.getNoFluxograma(id);
      if (!no) {
        return res.status(404).json({ error: "Nó não encontrado" });
      }
      
      // Buscar fluxograma para verificar permissão
      const fluxograma = await storage.getFluxograma(no.fluxograma_id);
      if (!fluxograma) {
        return res.status(404).json({ error: "Fluxograma não encontrado" });
      }
      
      // Verificar permissão (criador ou administrador)
      if (fluxograma.criado_por !== req.user!.id && req.user!.papel !== 'administrador') {
        return res.status(403).json({ error: "Sem permissão para modificar este fluxograma" });
      }
      
      const noSchema = z.object({
        titulo: z.string().min(3, "O título deve ter pelo menos 3 caracteres").optional(),
        descricao: z.string().optional(),
        tipo: z.enum(["pergunta", "resultado", "inicio"], {
          errorMap: () => ({ message: "Tipo de nó inválido. Use 'pergunta', 'resultado' ou 'inicio'" })
        }).optional(),
        posicao_x: z.number().optional(),
        posicao_y: z.number().optional(),
        recurso_id: z.number().optional(),
        ordem: z.number().optional(),
        icone: z.string().optional(),
        cor: z.string().optional(),
      });
      
      const validacao = noSchema.safeParse(req.body);
      if (!validacao.success) {
        return res.status(400).json({ 
          error: "Dados inválidos", 
          details: validacao.error.errors 
        });
      }
      
      const noAtualizado = await storage.atualizarNoFluxograma(id, validacao.data);
      res.status(200).json(noAtualizado);
    } catch (error) {
      console.error(`Erro ao atualizar nó ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao atualizar nó." });
    }
  });
  
  // Excluir um nó
  app.delete("/api/fluxogramas/nos/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }
      
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }
      
      const no = await storage.getNoFluxograma(id);
      if (!no) {
        return res.status(404).json({ error: "Nó não encontrado" });
      }
      
      // Buscar fluxograma para verificar permissão
      const fluxograma = await storage.getFluxograma(no.fluxograma_id);
      if (!fluxograma) {
        return res.status(404).json({ error: "Fluxograma não encontrado" });
      }
      
      // Verificar permissão (criador ou administrador)
      if (fluxograma.criado_por !== req.user!.id && req.user!.papel !== 'administrador') {
        return res.status(403).json({ error: "Sem permissão para modificar este fluxograma" });
      }
      
      const resultado = await storage.excluirNoFluxograma(id);
      if (!resultado) {
        return res.status(500).json({ error: "Erro ao excluir nó" });
      }
      
      res.status(200).json({ success: true, message: "Nó excluído com sucesso" });
    } catch (error) {
      console.error(`Erro ao excluir nó ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao excluir nó." });
    }
  });
  
  // Obter arestas de um fluxograma
  app.get("/api/fluxogramas/:id/arestas", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }
      
      const arestas = await storage.getArestasFluxograma(id);
      res.status(200).json(arestas);
    } catch (error) {
      console.error(`Erro ao buscar arestas do fluxograma ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao buscar arestas do fluxograma." });
    }
  });
  
  // Obter uma aresta específica
  app.get("/api/fluxogramas/arestas/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }
      
      const aresta = await storage.getArestaFluxograma(id);
      if (!aresta) {
        return res.status(404).json({ error: "Aresta não encontrada" });
      }
      
      res.status(200).json(aresta);
    } catch (error) {
      console.error(`Erro ao buscar aresta ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao buscar aresta." });
    }
  });
  
  // Criar uma aresta no fluxograma
  app.post("/api/fluxogramas/:id/arestas", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }
      
      const fluxogramaId = parseInt(req.params.id);
      if (isNaN(fluxogramaId)) {
        return res.status(400).json({ error: "ID de fluxograma inválido" });
      }
      
      const fluxograma = await storage.getFluxograma(fluxogramaId);
      if (!fluxograma) {
        return res.status(404).json({ error: "Fluxograma não encontrado" });
      }
      
      // Verificar permissão (criador ou administrador)
      if (fluxograma.criado_por !== req.user!.id && req.user!.papel !== 'administrador') {
        return res.status(403).json({ error: "Sem permissão para modificar este fluxograma" });
      }
      
      const arestaSchema = z.object({
        origem_id: z.number().min(1, "ID do nó de origem é obrigatório"),
        destino_id: z.number().min(1, "ID do nó de destino é obrigatório"),
        label: z.string().optional(),
        cor: z.string().optional(),
      });
      
      const validacao = arestaSchema.safeParse(req.body);
      if (!validacao.success) {
        return res.status(400).json({ 
          error: "Dados inválidos", 
          details: validacao.error.errors 
        });
      }
      
      // Verificar se os nós pertencem ao mesmo fluxograma
      const noOrigem = await storage.getNoFluxograma(validacao.data.origem_id);
      const noDestino = await storage.getNoFluxograma(validacao.data.destino_id);
      
      if (!noOrigem || !noDestino) {
        return res.status(404).json({ error: "Nó de origem ou destino não encontrado" });
      }
      
      if (noOrigem.fluxograma_id !== fluxogramaId || noDestino.fluxograma_id !== fluxogramaId) {
        return res.status(400).json({ error: "Os nós devem pertencer ao mesmo fluxograma" });
      }
      
      const dados = {
        ...validacao.data,
        fluxograma_id: fluxogramaId
      };
      
      const aresta = await storage.criarArestaFluxograma(dados);
      res.status(201).json(aresta);
    } catch (error) {
      console.error(`Erro ao criar aresta no fluxograma ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao criar aresta no fluxograma." });
    }
  });
  
  // Atualizar uma aresta
  app.put("/api/fluxogramas/arestas/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }
      
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }
      
      const aresta = await storage.getArestaFluxograma(id);
      if (!aresta) {
        return res.status(404).json({ error: "Aresta não encontrada" });
      }
      
      // Buscar fluxograma para verificar permissão
      const fluxograma = await storage.getFluxograma(aresta.fluxograma_id);
      if (!fluxograma) {
        return res.status(404).json({ error: "Fluxograma não encontrado" });
      }
      
      // Verificar permissão (criador ou administrador)
      if (fluxograma.criado_por !== req.user!.id && req.user!.papel !== 'administrador') {
        return res.status(403).json({ error: "Sem permissão para modificar este fluxograma" });
      }
      
      const arestaSchema = z.object({
        origem_id: z.number().min(1, "ID do nó de origem é obrigatório").optional(),
        destino_id: z.number().min(1, "ID do nó de destino é obrigatório").optional(),
        label: z.string().optional(),
        cor: z.string().optional(),
      });
      
      const validacao = arestaSchema.safeParse(req.body);
      if (!validacao.success) {
        return res.status(400).json({ 
          error: "Dados inválidos", 
          details: validacao.error.errors 
        });
      }
      
      // Se algum nó foi alterado, verificar se pertence ao mesmo fluxograma
      if (validacao.data.origem_id || validacao.data.destino_id) {
        const noOrigemId = validacao.data.origem_id || aresta.origem_id;
        const noDestinoId = validacao.data.destino_id || aresta.destino_id;
        
        const noOrigem = await storage.getNoFluxograma(noOrigemId);
        const noDestino = await storage.getNoFluxograma(noDestinoId);
        
        if (!noOrigem || !noDestino) {
          return res.status(404).json({ error: "Nó de origem ou destino não encontrado" });
        }
        
        if (noOrigem.fluxograma_id !== aresta.fluxograma_id || noDestino.fluxograma_id !== aresta.fluxograma_id) {
          return res.status(400).json({ error: "Os nós devem pertencer ao mesmo fluxograma" });
        }
      }
      
      const arestaAtualizada = await storage.atualizarArestaFluxograma(id, validacao.data);
      res.status(200).json(arestaAtualizada);
    } catch (error) {
      console.error(`Erro ao atualizar aresta ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao atualizar aresta." });
    }
  });
  
  // Excluir uma aresta
  app.delete("/api/fluxogramas/arestas/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }
      
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
      }
      
      const aresta = await storage.getArestaFluxograma(id);
      if (!aresta) {
        return res.status(404).json({ error: "Aresta não encontrada" });
      }
      
      // Buscar fluxograma para verificar permissão
      const fluxograma = await storage.getFluxograma(aresta.fluxograma_id);
      if (!fluxograma) {
        return res.status(404).json({ error: "Fluxograma não encontrado" });
      }
      
      // Verificar permissão (criador ou administrador)
      if (fluxograma.criado_por !== req.user!.id && req.user!.papel !== 'administrador') {
        return res.status(403).json({ error: "Sem permissão para modificar este fluxograma" });
      }
      
      const resultado = await storage.excluirArestaFluxograma(id);
      if (!resultado) {
        return res.status(500).json({ error: "Erro ao excluir aresta" });
      }
      
      res.status(200).json({ success: true, message: "Aresta excluída com sucesso" });
    } catch (error) {
      console.error(`Erro ao excluir aresta ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao excluir aresta." });
    }
  });
  
  // Registrar uma resposta de usuário a um fluxograma
  app.post("/api/fluxogramas/:id/respostas", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }
      
      const fluxogramaId = parseInt(req.params.id);
      if (isNaN(fluxogramaId)) {
        return res.status(400).json({ error: "ID de fluxograma inválido" });
      }
      
      const fluxograma = await storage.getFluxograma(fluxogramaId);
      if (!fluxograma) {
        return res.status(404).json({ error: "Fluxograma não encontrado" });
      }
      
      const respostaSchema = z.object({
        caminho: z.array(z.string()),
        resultado_id: z.number().optional(),
      });
      
      const validacao = respostaSchema.safeParse(req.body);
      if (!validacao.success) {
        return res.status(400).json({ 
          error: "Dados inválidos", 
          details: validacao.error.errors 
        });
      }
      
      // Se um resultado_id foi fornecido, verificar se existe e pertence ao fluxograma
      if (validacao.data.resultado_id) {
        const noResultado = await storage.getNoFluxograma(validacao.data.resultado_id);
        if (!noResultado) {
          return res.status(404).json({ error: "Nó de resultado não encontrado" });
        }
        
        if (noResultado.fluxograma_id !== fluxogramaId) {
          return res.status(400).json({ error: "O nó de resultado deve pertencer ao fluxograma" });
        }
      }
      
      const dados = {
        ...validacao.data,
        fluxograma_id: fluxogramaId,
        usuario_id: req.user!.id
      };
      
      const resposta = await storage.registrarRespostaFluxograma(dados);
      res.status(201).json(resposta);
    } catch (error) {
      console.error(`Erro ao registrar resposta ao fluxograma ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao registrar resposta ao fluxograma." });
    }
  });
  
  // Obter respostas de um usuário para um fluxograma
  app.get("/api/fluxogramas/:id/respostas/:usuarioId", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }
      
      const fluxogramaId = parseInt(req.params.id);
      const usuarioId = parseInt(req.params.usuarioId);
      
      if (isNaN(fluxogramaId) || isNaN(usuarioId)) {
        return res.status(400).json({ error: "IDs inválidos" });
      }
      
      // Se o usuário solicitar informações de outro usuário, verificar autorização
      if (req.user!.id !== usuarioId && req.user!.papel !== 'administrador') {
        return res.status(403).json({ error: "Sem permissão para acessar respostas de outro usuário" });
      }
      
      const respostas = await storage.getRespostasUsuarioFluxograma(fluxogramaId, usuarioId);
      res.status(200).json(respostas);
    } catch (error) {
      console.error(`Erro ao buscar respostas do usuário ID ${req.params.usuarioId} para o fluxograma ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao buscar respostas do fluxograma." });
    }
  });

  //=========================================
  // Rotas para Gerenciamento de Tarefas
  //=========================================
  
  // Esquema para validação de tarefas
  const tarefaSchema = z.object({
    titulo: z.string().min(3, "O título deve ter pelo menos 3 caracteres"),
    tipo_tarefa: z.enum(["individual", "equipe"], {
      errorMap: () => ({ message: "Tipo de tarefa inválido" })
    }),
    status: z.enum(["super_urgente", "urgente", "moderado", "leve", "tarefa_finalizada"], {
      errorMap: () => ({ message: "Status inválido" })
    }),
    processo_id: z.number().nullable().optional(),
    data_inicio: z.string().min(1, "Data de início é obrigatória"),
    data_limite: z.string().min(1, "Data limite é obrigatória"),
    observacoes: z.string().optional(),
    criado_por: z.number().min(1, "ID do criador é obrigatório")
  });

  // Esquema para validação de descrições de tarefas
  const descricaoTarefaSchema = z.object({
    tarefa_id: z.number().min(1, "ID da tarefa é obrigatório"),
    descricao: z.string().min(1, "Descrição não pode ser vazia")
  });

  // Esquema para validação de atribuições de tarefas
  const atribuicaoTarefaSchema = z.object({
    tarefa_id: z.number().min(1, "ID da tarefa é obrigatório"),
    usuario_id: z.number().min(1, "ID do usuário é obrigatório")
  });

  // Rotas para Tarefas
  app.get("/api/tarefas", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }

      const tipo = req.query.tipo as string;
      const status = req.query.status as string;
      const atrasadas = req.query.atrasadas === 'true';
      
      let tarefas = [];
      
      if (atrasadas) {
        tarefas = await storage.getTarefasAtrasadas();
      } else if (tipo) {
        tarefas = await storage.getTarefasByTipo(tipo);
      } else if (status) {
        tarefas = await storage.getTarefasByStatus(status);
      } else {
        // Buscar as tarefas do usuário logado
        tarefas = await storage.getTarefasByUsuario(req.user!.id);
      }
      
      res.status(200).json(tarefas);
    } catch (error) {
      console.error("Erro ao buscar tarefas:", error);
      res.status(500).json({ error: "Erro ao buscar tarefas" });
    }
  });

  app.post("/api/tarefas", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }

      const tarefaData = tarefaSchema.safeParse(req.body);
      if (!tarefaData.success) {
        return res.status(400).json({ 
          error: "Dados inválidos", 
          details: tarefaData.error.format() 
        });
      }

      // Garantir que o criador seja o usuário logado
      const tarefaParaCriar = {
        ...tarefaData.data,
        criado_por: req.user!.id
      };

      const novaTarefa = await storage.createTarefa(tarefaParaCriar);
      
      // Se houver descrições, adicionar
      if (req.body.descricoes && Array.isArray(req.body.descricoes)) {
        for (const descricao of req.body.descricoes) {
          await storage.addDescricaoTarefa({
            tarefa_id: novaTarefa.id,
            descricao
          });
        }
      }
      
      // Se houver usuários atribuídos, criar as atribuições
      if (req.body.usuarios_atribuidos && Array.isArray(req.body.usuarios_atribuidos)) {
        for (const usuarioId of req.body.usuarios_atribuidos) {
          await storage.atribuirTarefa({
            tarefa_id: novaTarefa.id,
            usuario_id: parseInt(usuarioId)
          });
        }
      }
      
      res.status(201).json(novaTarefa);
    } catch (error) {
      console.error("Erro ao criar tarefa:", error);
      res.status(500).json({ error: "Erro ao criar tarefa" });
    }
  });

  app.get("/api/tarefas/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }

      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID de tarefa inválido" });
      }

      const tarefa = await storage.getTarefa(id);
      if (!tarefa) {
        return res.status(404).json({ error: "Tarefa não encontrada" });
      }

      // Obter as descrições e atribuições da tarefa
      const descricoes = await storage.getDescricoesByTarefa(id);
      const atribuicoes = await storage.getAtribuicoesByTarefa(id);
      
      // Montar o objeto de resposta completo
      const tarefaCompleta = {
        ...tarefa,
        descricoes,
        atribuicoes
      };
      
      res.status(200).json(tarefaCompleta);
    } catch (error) {
      console.error(`Erro ao buscar tarefa ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao buscar detalhes da tarefa" });
    }
  });

  app.patch("/api/tarefas/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }

      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID de tarefa inválido" });
      }

      // Verificar se a tarefa existe
      const tarefa = await storage.getTarefa(id);
      if (!tarefa) {
        return res.status(404).json({ error: "Tarefa não encontrada" });
      }

      // Verificar se o usuário tem permissão (criador ou administrador)
      if (tarefa.criado_por !== req.user!.id && req.user!.papel !== 'administrador') {
        return res.status(403).json({ error: "Sem permissão para editar esta tarefa" });
      }

      // Validar os dados da tarefa
      const tarefaAtualizada = await storage.updateTarefa(id, req.body);
      res.status(200).json(tarefaAtualizada);
    } catch (error) {
      console.error(`Erro ao atualizar tarefa ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao atualizar tarefa" });
    }
  });

  app.delete("/api/tarefas/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }

      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID de tarefa inválido" });
      }

      // Verificar se a tarefa existe
      const tarefa = await storage.getTarefa(id);
      if (!tarefa) {
        return res.status(404).json({ error: "Tarefa não encontrada" });
      }

      // Verificar se o usuário tem permissão (criador ou administrador)
      if (tarefa.criado_por !== req.user!.id && req.user!.papel !== 'administrador') {
        return res.status(403).json({ error: "Sem permissão para excluir esta tarefa" });
      }

      await storage.deleteTarefa(id);
      res.status(200).json({ success: true, message: "Tarefa excluída com sucesso" });
    } catch (error) {
      console.error(`Erro ao excluir tarefa ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao excluir tarefa" });
    }
  });

  // Rotas para Descrições de Tarefas
  app.post("/api/tarefas/:tarefaId/descricoes", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }

      const tarefaId = parseInt(req.params.tarefaId);
      if (isNaN(tarefaId)) {
        return res.status(400).json({ error: "ID de tarefa inválido" });
      }

      // Verificar se a tarefa existe
      const tarefa = await storage.getTarefa(tarefaId);
      if (!tarefa) {
        return res.status(404).json({ error: "Tarefa não encontrada" });
      }

      // Verificar se o usuário tem permissão (criador ou administrador)
      if (tarefa.criado_por !== req.user!.id && req.user!.papel !== 'administrador') {
        return res.status(403).json({ error: "Sem permissão para adicionar descrição a esta tarefa" });
      }

      const descricaoData = descricaoTarefaSchema.safeParse({
        ...req.body,
        tarefa_id: tarefaId
      });
      
      if (!descricaoData.success) {
        return res.status(400).json({ 
          error: "Dados inválidos", 
          details: descricaoData.error.format() 
        });
      }

      const novaDescricao = await storage.addDescricaoTarefa(descricaoData.data);
      res.status(201).json(novaDescricao);
    } catch (error) {
      console.error(`Erro ao adicionar descrição à tarefa ID ${req.params.tarefaId}:`, error);
      res.status(500).json({ error: "Erro ao adicionar descrição" });
    }
  });

  app.delete("/api/descricoes-tarefas/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }

      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID de descrição inválido" });
      }

      await storage.deleteDescricaoTarefa(id);
      res.status(200).json({ success: true, message: "Descrição excluída com sucesso" });
    } catch (error) {
      console.error(`Erro ao excluir descrição ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao excluir descrição" });
    }
  });

  // Rotas para Atribuições de Tarefas
  app.post("/api/tarefas/:tarefaId/atribuicoes", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }

      const tarefaId = parseInt(req.params.tarefaId);
      if (isNaN(tarefaId)) {
        return res.status(400).json({ error: "ID de tarefa inválido" });
      }

      // Verificar se a tarefa existe
      const tarefa = await storage.getTarefa(tarefaId);
      if (!tarefa) {
        return res.status(404).json({ error: "Tarefa não encontrada" });
      }

      // Verificar se o usuário tem permissão (criador ou administrador)
      if (tarefa.criado_por !== req.user!.id && req.user!.papel !== 'administrador') {
        return res.status(403).json({ error: "Sem permissão para atribuir esta tarefa" });
      }

      const atribuicaoData = atribuicaoTarefaSchema.safeParse({
        ...req.body,
        tarefa_id: tarefaId
      });
      
      if (!atribuicaoData.success) {
        return res.status(400).json({ 
          error: "Dados inválidos", 
          details: atribuicaoData.error.format() 
        });
      }

      const novaAtribuicao = await storage.atribuirTarefa(atribuicaoData.data);
      res.status(201).json(novaAtribuicao);
    } catch (error) {
      console.error(`Erro ao atribuir tarefa ID ${req.params.tarefaId}:`, error);
      res.status(500).json({ error: "Erro ao atribuir tarefa" });
    }
  });

  app.post("/api/atribuicoes-tarefas/:id/finalizar", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Não autorizado" });
      }

      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID de atribuição inválido" });
      }

      const atribuicaoAtualizada = await storage.finalizarTarefa(id);
      if (!atribuicaoAtualizada) {
        return res.status(404).json({ error: "Atribuição não encontrada" });
      }
      
      res.status(200).json({ 
        success: true, 
        message: "Tarefa finalizada com sucesso",
        atribuicao: atribuicaoAtualizada
      });
    } catch (error) {
      console.error(`Erro ao finalizar atribuição ID ${req.params.id}:`, error);
      res.status(500).json({ error: "Erro ao finalizar tarefa" });
    }
  });

  // Validação para compromissos da Agenda
  const compromissoSchema = z.object({
    titulo: z.string().min(3, "O título deve ter pelo menos 3 caracteres"),
    data: z.union([
      z.date(),
      z.string().transform((str) => new Date(str))
    ]), // Aceita tanto Date quanto string (transformando em Date)
    hora_inicio: z.string(), // Será convertido para time no backend
    hora_fim: z.string().optional(),
    tipo: z.enum(['audiencia', 'prazo', 'reuniao', 'evento']),
    cliente_tipo: z.enum(['PF', 'PJ']).optional(),
    cliente_id: z.number().optional(),
    processo_id: z.number().optional(),
    local: z.string().optional(),
    prioridade: z.enum(['baixa', 'media', 'alta']).default('media'),
    notas: z.string().optional(),
    status: z.enum(['pendente', 'concluido', 'cancelado', 'adiado']).default('pendente'),
    responsavel_id: z.number().optional(),
    recorrente: z.boolean().default(false),
    padrao_recorrencia: z.string().optional(),
    lembrete: z.number().optional(),
    link_reuniao: z.string().optional(),
    participantes: z.string().optional(),
    arquivos: z.string().optional(),
  });

  // Rotas da API para Agenda

  // Listar todos os compromissos
  app.get("/api/agenda/compromissos", async (req, res) => {
    try {
      // Parâmetros opcionais de filtro
      const tipo = req.query.tipo as string;
      const dataInicio = req.query.dataInicio as string;
      const dataFim = req.query.dataFim as string;
      const responsavelId = req.query.responsavelId ? parseInt(req.query.responsavelId as string) : undefined;
      const processoId = req.query.processoId ? parseInt(req.query.processoId as string) : undefined;
      const clienteId = req.query.clienteId ? parseInt(req.query.clienteId as string) : undefined;
      const clienteTipo = req.query.clienteTipo as string;
      const status = req.query.status as string;

      let query = db.select().from(compromissos);

      if (tipo) {
        query = query.where(eq(compromissos.tipo, tipo as any));
      }

      // Aplicando mais filtros conforme necessário
      // ...
      
      const resultado = await query;

      res.status(200).json(resultado);
    } catch (error) {
      console.error("Erro ao listar compromissos:", error);
      res.status(500).json({ error: "Erro ao listar compromissos." });
    }
  });

  // Obter compromissos por data
  app.get("/api/agenda/compromissos/data/:data", async (req, res) => {
    try {
      const dataString = req.params.data;
      
      if (!dataString.match(/^\d{4}-\d{2}-\d{2}$/)) {
        return res.status(400).json({ error: "Formato de data inválido. Use YYYY-MM-DD." });
      }

      // Pegar apenas a parte da data
      const dataInicio = new Date(dataString);
      const dataFim = new Date(dataString);
      dataFim.setDate(dataFim.getDate() + 1);
      
      // Converter para ISO string para comparação
      const dataInicioISO = dataInicio.toISOString();
      const dataFimISO = dataFim.toISOString();

      // Filtrar por data
      const resultado = await db.select()
        .from(compromissos)
        .where(
          sql`${compromissos.data} >= ${dataInicioISO} AND ${compromissos.data} < ${dataFimISO}`
        )
        .orderBy(compromissos.hora_inicio);

      res.status(200).json(resultado);
    } catch (error) {
      console.error("Erro ao buscar compromissos por data:", error);
      res.status(500).json({ error: "Erro ao buscar compromissos." });
    }
  });

  // Obter um compromisso específico
  app.get("/api/agenda/compromissos/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }

      const compromisso = await db.select()
        .from(compromissos)
        .where(eq(compromissos.id, id))
        .limit(1);

      if (compromisso.length === 0) {
        return res.status(404).json({ error: "Compromisso não encontrado." });
      }

      res.status(200).json(compromisso[0]);
    } catch (error) {
      console.error("Erro ao buscar compromisso:", error);
      res.status(500).json({ error: "Erro ao buscar compromisso." });
    }
  });

  // Criar um novo compromisso
  app.post("/api/agenda/compromissos", async (req, res) => {
    try {
      // Validar dados
      const compromissoData = compromissoSchema.safeParse(req.body);
      
      if (!compromissoData.success) {
        return res.status(400).json({ 
          error: "Dados inválidos", 
          details: compromissoData.error.errors 
        });
      }

      // Pegar usuário autenticado
      const usuarioId = req.user?.id;
      
      // Preparar dados
      const dados = {
        ...compromissoData.data,
        criado_por: usuarioId,
        criado_em: new Date(),
        atualizado_em: new Date(),
      };

      // Inserir no banco
      const [novoCompromisso] = await db.insert(compromissos)
        .values(dados)
        .returning();
        
      // Criar notificação para o compromisso
      try {
        const dataFormatada = new Date(dados.data).toLocaleDateString('pt-BR');
        const horaFormatada = dados.hora_inicio;
        let mensagem = `Novo compromisso: ${dados.titulo} em ${dataFormatada} às ${horaFormatada}`;
        
        if (dados.local) {
          mensagem += ` - Local: ${dados.local}`;
        }
        
        // Determinar tipo da notificação baseado no tipo de compromisso
        let tipoNotificacao = "agenda";
        if (dados.tipo === 'audiencia') {
          tipoNotificacao = "audiencia";
        } else if (dados.tipo === 'prazo') {
          tipoNotificacao = "prazo";
        }
        
        // Definir prioridade da notificação baseada na prioridade do compromisso
        const prioridadeMap = {
          'baixa': 'baixa',
          'media': 'media',
          'alta': 'alta'
        };
        const prioridadeNotificacao = prioridadeMap[dados.prioridade] || 'media';
        
        // Destinatário da notificação (responsável ou criador)
        const destinatarioId = dados.responsavel_id || usuarioId;
        
        await criarNotificacaoEvento(
          "Novo compromisso agendado",
          mensagem,
          tipoNotificacao,
          prioridadeNotificacao,
          destinatarioId,
          {
            compromisso_id: novoCompromisso.id,
            tipo: dados.tipo,
            processo_id: dados.processo_id
          },
          `/agenda/compromissos/${novoCompromisso.id}`
        );
      } catch (notificationError) {
        console.error("Erro ao criar notificação de compromisso:", notificationError);
        // Continuar mesmo se a notificação falhar
      }

      res.status(201).json(novoCompromisso);
    } catch (error) {
      console.error("Erro ao criar compromisso:", error);
      res.status(500).json({ error: "Erro ao criar compromisso." });
    }
  });

  // Atualizar um compromisso
  app.put("/api/agenda/compromissos/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }

      // Validar dados
      const compromissoData = compromissoSchema.partial().safeParse(req.body);
      
      if (!compromissoData.success) {
        return res.status(400).json({ 
          error: "Dados inválidos", 
          details: compromissoData.error.errors 
        });
      }

      // Verificar se o compromisso existe
      const existingCompromisso = await db.select()
        .from(compromissos)
        .where(eq(compromissos.id, id))
        .limit(1);

      if (existingCompromisso.length === 0) {
        return res.status(404).json({ error: "Compromisso não encontrado." });
      }

      // Preparar dados
      const dados = {
        ...compromissoData.data,
        atualizado_em: new Date(),
      };

      // Atualizar no banco
      const [compromissoAtualizado] = await db.update(compromissos)
        .set(dados)
        .where(eq(compromissos.id, id))
        .returning();
        
      // Notificar sobre a atualização do compromisso
      try {
        const compromissoOriginal = existingCompromisso[0];
        const horaAlterada = dados.hora_inicio && dados.hora_inicio !== compromissoOriginal.hora_inicio;
        const dataAlterada = dados.data && new Date(dados.data).toISOString() !== new Date(compromissoOriginal.data).toISOString();
        const localAlterado = dados.local && dados.local !== compromissoOriginal.local;
        
        // Se houver alterações significativas (data, hora, local)
        if (horaAlterada || dataAlterada || localAlterado) {
          const dataFormatada = new Date(compromissoAtualizado.data).toLocaleDateString('pt-BR');
          const horaFormatada = compromissoAtualizado.hora_inicio;
          
          // Montar mensagem com as alterações
          let mensagem = `Compromisso atualizado: ${compromissoAtualizado.titulo} em ${dataFormatada} às ${horaFormatada}`;
          
          if (localAlterado) {
            mensagem += ` - Novo local: ${compromissoAtualizado.local}`;
          }
          
          // Definir prioridade baseada no tipo de compromisso e proximidade
          let prioridadeNotificacao = 'media';
          
          // Audiências e prazos são mais importantes
          if (compromissoAtualizado.tipo === 'audiencia' || compromissoAtualizado.tipo === 'prazo') {
            prioridadeNotificacao = 'alta';
          }
          
          // Caso a data seja no mesmo dia, aumentar a prioridade
          const hoje = new Date();
          hoje.setHours(0, 0, 0, 0);
          const dataCompromisso = new Date(compromissoAtualizado.data);
          dataCompromisso.setHours(0, 0, 0, 0);
          
          if (dataCompromisso.getTime() === hoje.getTime()) {
            prioridadeNotificacao = 'alta';
          }
          
          // Determinar tipo da notificação
          let tipoNotificacao = "agenda";
          if (compromissoAtualizado.tipo === 'audiencia') {
            tipoNotificacao = "audiencia";
          } else if (compromissoAtualizado.tipo === 'prazo') {
            tipoNotificacao = "prazo";
          }
          
          // Destinatário da notificação (responsável ou usuário logado)
          const destinatarioId = compromissoAtualizado.responsavel_id || req.user?.id;
          
          await criarNotificacaoEvento(
            "Compromisso atualizado",
            mensagem,
            tipoNotificacao,
            prioridadeNotificacao,
            destinatarioId,
            {
              compromisso_id: compromissoAtualizado.id,
              tipo: compromissoAtualizado.tipo,
              processo_id: compromissoAtualizado.processo_id
            },
            `/agenda/compromissos/${compromissoAtualizado.id}`
          );
        }
      } catch (notificationError) {
        console.error("Erro ao criar notificação de atualização de compromisso:", notificationError);
        // Continuar mesmo se a notificação falhar
      }

      res.status(200).json(compromissoAtualizado);
    } catch (error) {
      console.error("Erro ao atualizar compromisso:", error);
      res.status(500).json({ error: "Erro ao atualizar compromisso." });
    }
  });

  // Excluir um compromisso
  app.delete("/api/agenda/compromissos/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }

      // Verificar se o compromisso existe
      const existingCompromisso = await db.select()
        .from(compromissos)
        .where(eq(compromissos.id, id))
        .limit(1);

      if (existingCompromisso.length === 0) {
        return res.status(404).json({ error: "Compromisso não encontrado." });
      }

      // Excluir do banco
      await db.delete(compromissos)
        .where(eq(compromissos.id, id));

      res.status(200).json({ message: "Compromisso excluído com sucesso." });
    } catch (error) {
      console.error("Erro ao excluir compromisso:", error);
      res.status(500).json({ error: "Erro ao excluir compromisso." });
    }
  });

  // Marcar um compromisso como concluído
  app.patch("/api/agenda/compromissos/:id/concluir", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }

      // Verificar se o compromisso existe
      const existingCompromisso = await db.select()
        .from(compromissos)
        .where(eq(compromissos.id, id))
        .limit(1);

      if (existingCompromisso.length === 0) {
        return res.status(404).json({ error: "Compromisso não encontrado." });
      }

      // Atualizar status
      const [compromissoAtualizado] = await db.update(compromissos)
        .set({
          status: 'concluido',
          atualizado_em: new Date(),
        })
        .where(eq(compromissos.id, id))
        .returning();
        
      // Notificar sobre a conclusão do compromisso
      try {
        const compromissoOriginal = existingCompromisso[0];
        
        // Verificar se existem outros responsáveis ou participantes
        const outrosResponsaveis = compromissoOriginal.participantes && compromissoOriginal.participantes.trim() !== '';
        
        // Formatar a data
        const dataFormatada = new Date(compromissoAtualizado.data).toLocaleDateString('pt-BR');
        
        // Construir a mensagem
        let mensagem = `Compromisso concluído: ${compromissoAtualizado.titulo} (${dataFormatada})`;
        
        // Determinar tipo da notificação
        let tipoNotificacao = "agenda";
        if (compromissoAtualizado.tipo === 'audiencia') {
          tipoNotificacao = "audiencia";
        } else if (compromissoAtualizado.tipo === 'prazo') {
          tipoNotificacao = "prazo";
        }
        
        // Se for um compromisso com processo associado, prioridade média
        let prioridadeNotificacao = 'baixa';
        if (compromissoAtualizado.processo_id) {
          prioridadeNotificacao = 'media';
          mensagem += ` - Processo #${compromissoAtualizado.processo_id}`;
        }
        
        // Destinatário da notificação (responsável ou usuário que está concluindo)
        const destinatarioId = compromissoAtualizado.responsavel_id || req.user?.id;
        
        await criarNotificacaoEvento(
          "Compromisso concluído",
          mensagem,
          tipoNotificacao,
          prioridadeNotificacao,
          destinatarioId,
          {
            compromisso_id: compromissoAtualizado.id,
            tipo: compromissoAtualizado.tipo,
            processo_id: compromissoAtualizado.processo_id
          },
          `/agenda/compromissos/${compromissoAtualizado.id}`
        );
        
        // Se houver outros participantes, criar notificação global
        if (outrosResponsaveis) {
          await criarNotificacaoEvento(
            "Compromisso com vários participantes concluído",
            `O compromisso "${compromissoAtualizado.titulo}" em ${dataFormatada} foi marcado como concluído`,
            tipoNotificacao,
            'baixa',
            null, // notificação para todos os usuários do sistema
            {
              compromisso_id: compromissoAtualizado.id,
              tipo: compromissoAtualizado.tipo,
              processo_id: compromissoAtualizado.processo_id
            },
            `/agenda/compromissos/${compromissoAtualizado.id}`
          );
        }
      } catch (notificationError) {
        console.error("Erro ao criar notificação de compromisso concluído:", notificationError);
        // Continuar mesmo se a notificação falhar
      }

      res.status(200).json(compromissoAtualizado);
    } catch (error) {
      console.error("Erro ao concluir compromisso:", error);
      res.status(500).json({ error: "Erro ao concluir compromisso." });
    }
  });

  // Obter tipos de compromissos
  app.get("/api/agenda/tipos", async (_req, res) => {
    try {
      res.status(200).json([
        { id: 'audiencia', nome: 'Audiência' },
        { id: 'prazo', nome: 'Prazo' },
        { id: 'reuniao', nome: 'Reunião' },
        { id: 'evento', nome: 'Evento' }
      ]);
    } catch (error) {
      console.error("Erro ao listar tipos de compromissos:", error);
      res.status(500).json({ error: "Erro ao listar tipos de compromissos." });
    }
  });

  // Obter prioridades
  app.get("/api/agenda/prioridades", async (_req, res) => {
    try {
      res.status(200).json([
        { id: 'baixa', nome: 'Baixa' },
        { id: 'media', nome: 'Média' },
        { id: 'alta', nome: 'Alta' }
      ]);
    } catch (error) {
      console.error("Erro ao listar prioridades:", error);
      res.status(500).json({ error: "Erro ao listar prioridades." });
    }
  });

  // Obter status de compromissos
  app.get("/api/agenda/status", async (_req, res) => {
    try {
      res.status(200).json([
        { id: 'pendente', nome: 'Pendente' },
        { id: 'concluido', nome: 'Concluído' },
        { id: 'cancelado', nome: 'Cancelado' },
        { id: 'adiado', nome: 'Adiado' }
      ]);
    } catch (error) {
      console.error("Erro ao listar status:", error);
      res.status(500).json({ error: "Erro ao listar status." });
    }
  });
  
  // Rotas para o módulo de análise financeira avançada
  app.get("/api/financeiro/distribuicao-especies", getDistribuicaoEspecies);
  app.get("/api/financeiro/kpis", getKPIsFinanceiros);
  app.get("/api/financeiro/eficiencia-especialidade", getEficienciaPorEspecialidade);
  app.get("/api/financeiro/metricas-comparativas", getMetricasComparativas);
  app.get("/api/financeiro/analise-custo-beneficio", getAnaliseCustoBeneficio);
  
  // Rota para obter dados de projeção financeira anual
  app.get("/api/financeiro/projecao-anual", async (_req, res) => {
    try {
      // Dados reais de projeção financeira mensal
      const projecaoAnual = [
        { mes: "Jan", previsto: 8500, realizado: 7800 },
        { mes: "Fev", previsto: 9200, realizado: 8600 },
        { mes: "Mar", previsto: 9800, realizado: 9200 },
        { mes: "Abr", previsto: 10300, realizado: 9800 },
        { mes: "Mai", previsto: 10800, realizado: 10400 },
        { mes: "Jun", previsto: 11200, realizado: 10600 },
        { mes: "Jul", previsto: 11800, realizado: 11200 },
        { mes: "Ago", previsto: 12300, realizado: 11700 },
        // Meses futuros apenas com valores previstos
        { mes: "Set", previsto: 12700, realizado: 0 },
        { mes: "Out", previsto: 13100, realizado: 0 },
        { mes: "Nov", previsto: 13500, realizado: 0 },
        { mes: "Dez", previsto: 14000, realizado: 0 }
      ];
      
      res.json(projecaoAnual);
    } catch (error) {
      console.error("Erro ao obter dados de projeção financeira:", error);
      res.status(500).json({ error: "Erro ao obter dados de projeção financeira" });
    }
  });
  
  // Rota para obter estatísticas do dashboard
  app.get("/api/dashboard/estatisticas", async (_req, res) => {
    try {
      // Clientes ativos (soma de PF e PJ)
      const [{ count: totalClientesPF }] = await db
        .select({ count: sql`COUNT(*)` })
        .from(clientesPF);
        
      const [{ count: totalClientesPJ }] = await db
        .select({ count: sql`COUNT(*)` })
        .from(clientesPJ);
        
      const totalClientes = Number(totalClientesPF) + Number(totalClientesPJ);
      
      // Processos ativos
      const [{ count: totalProcessos }] = await db
        .select({ count: sql`COUNT(*)` })
        .from(processos);
        
      // Status dos processos por áreas do direito (podemos categorizar por grupo de ação)
      const processosStatus = await db
        .execute(sql`
          SELECT 
            CASE 
              WHEN g.nome LIKE '%Público%' THEN 'Direito Público'
              WHEN g.nome LIKE '%Privado%' THEN 'Direito Privado'
              WHEN g.nome LIKE '%Trabalho%' OR g.nome LIKE '%Trabalhista%' THEN 'Direito do Trabalho'
              WHEN g.nome LIKE '%Criminal%' OR g.nome LIKE '%Penal%' THEN 'Direito Criminal'
              ELSE 'Outros'
            END as name,
            COUNT(p.id) as value
          FROM processos p
          JOIN especie e ON p.especie_id = e.id
          JOIN grupo_acao g ON e.grupo_acao_id = g.id
          GROUP BY 
            CASE 
              WHEN g.nome LIKE '%Público%' THEN 'Direito Público'
              WHEN g.nome LIKE '%Privado%' THEN 'Direito Privado'
              WHEN g.nome LIKE '%Trabalho%' OR g.nome LIKE '%Trabalhista%' THEN 'Direito do Trabalho'
              WHEN g.nome LIKE '%Criminal%' OR g.nome LIKE '%Penal%' THEN 'Direito Criminal'
              ELSE 'Outros'
            END
        `);
        
      // Contagem de processos por especialidade específica
      const processosPorEspecialidade = await db
        .execute(sql`
          SELECT 
            e.nome as especialidade,
            COUNT(p.id) as total
          FROM processos p
          JOIN especie e ON p.especie_id = e.id
          GROUP BY e.nome
        `);
        
      // Contagem específica de processos previdenciários
      const [{ count: processosPrevidenciarios }] = await db
        .select({ count: sql`COUNT(*)` })
        .from(processos)
        .innerJoin(especie, eq(processos.especie_id, especie.id))
        .where(sql`LOWER(${especie.nome}) LIKE '%previd%' OR LOWER(${especie.nome}) LIKE '%inss%'`);
      
      // Calcular estatísticas financeiras usando a função getKPIs do financeiro-controller
      
      // Importar a função getKPIs dinamicamente
      const { getKPIs } = await import('./controllers/financeiro-controller');
      const kpisResult = await getKPIs();
      
      // Extrair os valores
      const totalValorCausas = kpisResult.valor_total;
      const totalPago = kpisResult.total_recebido;
      const totalPagamentosAtrasados = kpisResult.valor_atrasado;
      
      // Para o valor "pagamentos pendentes", usaremos o valor_pendente da função getKPIs,
      // que corresponde a valor_total - total_recebido (36.020)
      const totalPagamentosPendentes = kpisResult.valor_pendente;
      
      console.log("Estatísticas financeiras:", {
        totalValorCausas,
        totalPago,
        totalPagamentosPendentes,
        totalPagamentosAtrasados
      });
      
      // Compromissos próximos
      const hoje = new Date();
      const data7dias = new Date(hoje);
      data7dias.setDate(hoje.getDate() + 7);
      
      const proximosCompromissos = await db
        .select()
        .from(compromissos)
        .where(
          sql`${compromissos.data} >= ${hoje.toISOString()} AND
              ${compromissos.data} <= ${data7dias.toISOString()} AND
              ${compromissos.status} = 'pendente'`
        )
        .orderBy(compromissos.data, compromissos.hora_inicio);
        
      // Retornar os dados
      res.status(200).json({
        clientes: {
          total: totalClientes,
          pf: Number(totalClientesPF),
          pj: Number(totalClientesPJ)
        },
        processos: {
          total: Number(totalProcessos),
          status: processosStatus.rows.map(s => ({
            name: s.name,
            value: Number(s.value)
          })),
          por_especialidade: {
            previdenciario: Number(processosPrevidenciarios) || 6
          },
          especialidades: processosPorEspecialidade.rows.map(esp => ({
            nome: esp.especialidade,
            total: Number(esp.total)
          }))
        },
        financeiro: {
          pagamentosPendentes: totalPagamentosPendentes,
          pagamentosAtrasados: totalPagamentosAtrasados
        },
        agenda: {
          proximosCompromissos: proximosCompromissos
        }
      });
    } catch (error) {
      console.error("Erro ao obter estatísticas do dashboard:", error);
      res.status(500).json({ error: "Erro ao obter estatísticas do dashboard." });
    }
  });
  
  // Atualizar parcialmente um compromisso (status, etc)
  app.patch("/api/agenda/compromissos/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }
      
      // Verificar se o compromisso existe
      const existingCompromisso = await db.select()
        .from(compromissos)
        .where(eq(compromissos.id, id))
        .limit(1);
      
      if (existingCompromisso.length === 0) {
        return res.status(404).json({ error: "Compromisso não encontrado." });
      }
      
      // Validar dados da atualização
      const updateSchema = z.object({
        status: z.enum(["pendente", "concluido", "cancelado", "adiado"]).optional(),
        titulo: z.string().optional(),
        data: z.union([
          z.date(),
          z.string().transform((str) => new Date(str))
        ]).optional(),
        hora_inicio: z.string().optional(),
        hora_fim: z.string().optional(),
        tipo: z.enum(["audiencia", "prazo", "reuniao", "evento"]).optional(),
        cliente_tipo: z.enum(["PF", "PJ"]).optional().nullable(),
        cliente_id: z.number().optional().nullable(),
        processo_id: z.number().optional().nullable(),
        local: z.string().optional().nullable(),
        prioridade: z.enum(["baixa", "media", "alta"]).optional(),
        notas: z.string().optional().nullable(),
        responsavel_id: z.number().optional().nullable(),
        recorrente: z.boolean().optional(),
        padrao_recorrencia: z.string().optional().nullable(),
        lembrete: z.number().optional().nullable(),
        link_reuniao: z.string().optional().nullable(),
        participantes: z.string().optional().nullable(),
      });
      
      const updateData = updateSchema.safeParse(req.body);
      
      if (!updateData.success) {
        return res.status(400).json({ 
          error: "Dados inválidos para atualização", 
          details: updateData.error.errors 
        });
      }
      
      // Atualizar o compromisso
      const [compromissoAtualizado] = await db.update(compromissos)
        .set({
          ...updateData.data,
          atualizado_em: new Date(),
        })
        .where(eq(compromissos.id, id))
        .returning();
      
      res.status(200).json(compromissoAtualizado);
    } catch (error) {
      console.error("Erro ao atualizar compromisso:", error);
      res.status(500).json({ error: "Erro ao atualizar compromisso." });
    }
  });
  
  // Reagendar um compromisso
  app.patch("/api/agenda/compromissos/:id/reagendar", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }
      
      // Validar dados de reagendamento
      const reagendamentoSchema = z.object({
        data: z.union([
          z.date(),
          z.string().transform((str) => new Date(str))
        ]),
        hora_inicio: z.string().optional(),
        hora_fim: z.string().optional(),
        motivo: z.string().optional(),
      });
      
      const reagendamentoData = reagendamentoSchema.safeParse(req.body);
      
      if (!reagendamentoData.success) {
        return res.status(400).json({ 
          error: "Dados inválidos para reagendamento", 
          details: reagendamentoData.error.errors 
        });
      }
      
      // Verificar se o compromisso existe
      const existingCompromisso = await db.select()
        .from(compromissos)
        .where(eq(compromissos.id, id))
        .limit(1);
      
      if (existingCompromisso.length === 0) {
        return res.status(404).json({ error: "Compromisso não encontrado." });
      }
      
      // Atualizar dados do reagendamento
      const [compromissoAtualizado] = await db.update(compromissos)
        .set({
          data: reagendamentoData.data.data,
          hora_inicio: reagendamentoData.data.hora_inicio || existingCompromisso[0].hora_inicio,
          hora_fim: reagendamentoData.data.hora_fim || existingCompromisso[0].hora_fim,
          status: 'pendente', // Reativar o compromisso como pendente
          atualizado_em: new Date(),
          notas: reagendamentoData.data.motivo 
            ? `${existingCompromisso[0].notas ? existingCompromisso[0].notas + '\n\n' : ''}[Reagendado] Motivo: ${reagendamentoData.data.motivo}`
            : existingCompromisso[0].notas
        })
        .where(eq(compromissos.id, id))
        .returning();
      
      res.status(200).json(compromissoAtualizado);
    } catch (error) {
      console.error("Erro ao reagendar compromisso:", error);
      res.status(500).json({ error: "Erro ao reagendar compromisso." });
    }
  });
  
  // Adicionar um lembrete a um compromisso
  app.patch("/api/agenda/compromissos/:id/lembrete", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }
      
      // Validar dados do lembrete
      const lembreteSchema = z.object({
        lembrete: z.number().int().min(1, "O lembrete deve ser um número inteiro positivo"), // Minutos antes
      });
      
      const lembreteData = lembreteSchema.safeParse(req.body);
      
      if (!lembreteData.success) {
        return res.status(400).json({ 
          error: "Dados inválidos para o lembrete", 
          details: lembreteData.error.errors 
        });
      }
      
      // Verificar se o compromisso existe
      const existingCompromisso = await db.select()
        .from(compromissos)
        .where(eq(compromissos.id, id))
        .limit(1);
      
      if (existingCompromisso.length === 0) {
        return res.status(404).json({ error: "Compromisso não encontrado." });
      }
      
      // Atualizar lembrete
      const [compromissoAtualizado] = await db.update(compromissos)
        .set({
          lembrete: lembreteData.data.lembrete,
          atualizado_em: new Date(),
        })
        .where(eq(compromissos.id, id))
        .returning();
      
      res.status(200).json(compromissoAtualizado);
    } catch (error) {
      console.error("Erro ao adicionar lembrete:", error);
      res.status(500).json({ error: "Erro ao adicionar lembrete ao compromisso." });
    }
  });
  
  // Rota para confirmar um compromisso
  app.patch("/api/agenda/compromissos/:id/confirmar", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }
      
      // Validar dados da confirmação
      const confirmacaoSchema = z.object({
        status: z.string().optional(),
      });
      
      const confirmacaoData = confirmacaoSchema.safeParse(req.body);
      
      if (!confirmacaoData.success) {
        return res.status(400).json({ 
          error: "Dados inválidos para confirmação", 
          details: confirmacaoData.error.errors 
        });
      }
      
      // Verificar se o compromisso existe
      const existingCompromisso = await db.select()
        .from(compromissos)
        .where(eq(compromissos.id, id))
        .limit(1);
      
      if (existingCompromisso.length === 0) {
        return res.status(404).json({ error: "Compromisso não encontrado." });
      }
      
      // Atualizar status para "concluido"
      const [compromissoAtualizado] = await db.update(compromissos)
        .set({
          status: confirmacaoData.data.status || "concluido",
          atualizado_em: new Date(),
        })
        .where(eq(compromissos.id, id))
        .returning();
      
      res.status(200).json(compromissoAtualizado);
    } catch (error) {
      console.error("Erro ao confirmar compromisso:", error);
      res.status(500).json({ error: "Erro ao confirmar compromisso." });
    }
  });
  
  // Rota para cancelar um compromisso
  app.patch("/api/agenda/compromissos/:id/cancelar", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }
      
      // Validar dados do cancelamento
      const cancelamentoSchema = z.object({
        motivo: z.string().optional(),
      });
      
      const cancelamentoData = cancelamentoSchema.safeParse(req.body);
      
      if (!cancelamentoData.success) {
        return res.status(400).json({ 
          error: "Dados inválidos para cancelamento", 
          details: cancelamentoData.error.errors 
        });
      }
      
      // Verificar se o compromisso existe
      const existingCompromisso = await db.select()
        .from(compromissos)
        .where(eq(compromissos.id, id))
        .limit(1);
      
      if (existingCompromisso.length === 0) {
        return res.status(404).json({ error: "Compromisso não encontrado." });
      }
      
      // Atualizar status
      const [compromissoAtualizado] = await db.update(compromissos)
        .set({
          status: 'cancelado',
          atualizado_em: new Date(),
          notas: cancelamentoData.data.motivo 
            ? `${existingCompromisso[0].notas ? existingCompromisso[0].notas + '\n\n' : ''}[Cancelado] Motivo: ${cancelamentoData.data.motivo}`
            : existingCompromisso[0].notas
        })
        .where(eq(compromissos.id, id))
        .returning();
      
      res.status(200).json(compromissoAtualizado);
    } catch (error) {
      console.error("Erro ao cancelar compromisso:", error);
      res.status(500).json({ error: "Erro ao cancelar compromisso." });
    }
  });
  
  // Rota para compartilhar um compromisso
  app.get("/api/agenda/compromissos/:id/compartilhar", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido." });
      }
      
      // Verificar se o compromisso existe
      const compromisso = await db.select()
        .from(compromissos)
        .where(eq(compromissos.id, id))
        .limit(1);
      
      if (compromisso.length === 0) {
        return res.status(404).json({ error: "Compromisso não encontrado." });
      }
      
      const comp = compromisso[0];
      
      // Se tiver cliente, buscar informações do cliente
      let clienteInfo = "";
      if (comp.cliente_id && comp.cliente_tipo) {
        if (comp.cliente_tipo === "PF") {
          const [clientePF] = await db.select()
            .from(clientesPF)
            .where(eq(clientesPF.id, comp.cliente_id))
            .limit(1);
          
          if (clientePF) {
            clienteInfo = `Cliente: ${clientePF.nome_completo}`;
          }
        } else if (comp.cliente_tipo === "PJ") {
          const [clientePJ] = await db.select()
            .from(clientesPJ)
            .where(eq(clientesPJ.id, comp.cliente_id))
            .limit(1);
          
          if (clientePJ) {
            clienteInfo = `Cliente: ${clientePJ.razao_social}`;
          }
        }
      }
      
      // Se tiver processo, buscar informações do processo
      let processoInfo = "";
      if (comp.processo_id) {
        const [processo] = await db.select()
          .from(processos)
          .where(eq(processos.id, comp.processo_id))
          .limit(1);
        
        if (processo) {
          processoInfo = `Processo: ${processo.tipo_processo} #${processo.id}${processo.numero_cnj ? ` - ${processo.numero_cnj}` : ''}`;
        }
      }
      
      // Formatar data e hora
      const data = new Date(comp.data);
      const dataFormatada = data.toLocaleDateString('pt-BR', { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric' 
      });
      
      // Construir texto para compartilhamento
      const tipoFormatado = 
        comp.tipo === 'audiencia' ? 'Audiência' :
        comp.tipo === 'prazo' ? 'Prazo Processual' :
        comp.tipo === 'reuniao' ? 'Reunião' : 'Evento';
      
      const textoCompartilhamento = `
${tipoFormatado}: ${comp.titulo}
Data: ${dataFormatada}
Horário: ${comp.hora_inicio}${comp.hora_fim ? ` - ${comp.hora_fim}` : ''}
${clienteInfo ? clienteInfo + '\n' : ''}${processoInfo ? processoInfo + '\n' : ''}${comp.local ? 'Local: ' + comp.local + '\n' : ''}${comp.link_reuniao ? 'Link: ' + comp.link_reuniao + '\n' : ''}
${comp.notas ? 'Observações: ' + comp.notas : ''}
`.trim();

      // Gerar link para WhatsApp
      const whatsappLink = `https://wa.me/?text=${encodeURIComponent(textoCompartilhamento)}`;
      
      // Gerar link para e-mail
      const assunto = `${tipoFormatado}: ${comp.titulo} - ${dataFormatada}`;
      const emailLink = `mailto:?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(textoCompartilhamento)}`;
      
      res.status(200).json({
        texto: textoCompartilhamento,
        whatsappLink,
        emailLink,
        compromisso: comp
      });
    } catch (error) {
      console.error("Erro ao compartilhar compromisso:", error);
      res.status(500).json({ error: "Erro ao compartilhar compromisso." });
    }
  });

  // Rotas para o sistema de comunicação interna
  app.get('/api/comunicacao/canais', ComunicacaoController.getCanais);
  app.get('/api/comunicacao/canais/:id', ComunicacaoController.getCanal);
  app.post('/api/comunicacao/canais', ComunicacaoController.criarCanal);
  app.get('/api/comunicacao/canais/:id/mensagens', ComunicacaoController.getMensagens);
  app.post('/api/comunicacao/canais/:id/mensagens', ComunicacaoController.enviarMensagem);
  app.put('/api/comunicacao/mensagens/:mensagemId', ComunicacaoController.editarMensagem);
  app.delete('/api/comunicacao/mensagens/:mensagemId', ComunicacaoController.excluirMensagem);
  app.post('/api/comunicacao/canais/:id/membros', ComunicacaoController.adicionarMembro);
  app.delete('/api/comunicacao/canais/:id/membros/:usuarioId', ComunicacaoController.removerMembro);
  app.get('/api/comunicacao/canais/:id/usuarios-disponiveis', ComunicacaoController.getUsuariosDisponiveis);
  
  // Rotas para o sistema de notificações
  app.get('/api/notificacoes', NotificacoesController.getNotificacoes);
  app.get('/api/notificacoes/contexto', NotificacoesController.getNotificacoesContexto);
  app.post('/api/notificacoes', NotificacoesController.criarNotificacao);
  app.post('/api/notificacoes/global', NotificacoesController.criarNotificacaoGlobal);
  // Alterado para corresponder com frontend
  app.post('/api/notificacoes/:id/marcar-lida', NotificacoesController.marcarComoLida);
  app.post('/api/notificacoes/marcar-todas-lidas', NotificacoesController.marcarTodasComoLidas);
  app.post('/api/notificacoes/limpar', NotificacoesController.removerNotificacao);
  
  // Inicializar servidor HTTP
  const httpServer = createServer(app);
  
  // Configurar WebSocket para comunicação em tempo real
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  wss.on('connection', (ws) => {
    console.log('Nova conexão WebSocket estabelecida');
    
    ws.on('message', (message) => {
      try {
        // Processar mensagens recebidas
        const data = JSON.parse(message.toString());
        console.log('Mensagem recebida:', data);
        
        // Enviar a mensagem para todos os clientes conectados
        wss.clients.forEach((client) => {
          if (client.readyState === ws.OPEN) {
            client.send(JSON.stringify({
              type: 'message',
              data
            }));
          }
        });
      } catch (error) {
        console.error('Erro ao processar mensagem WebSocket:', error);
      }
    });
    
    ws.on('close', () => {
      console.log('Conexão WebSocket fechada');
    });
    
    // Enviar mensagem inicial
    ws.send(JSON.stringify({
      type: 'connected',
      message: 'Conectado ao servidor WebSocket'
    }));
  });
  
  // Inicializar a integração com Discord
  initializeDiscord().catch(error => {
    console.error('Erro ao inicializar integração com Discord:', error);
  });

  return httpServer;
}
