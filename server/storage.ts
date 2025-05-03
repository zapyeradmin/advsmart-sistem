import { 
  users, clientesPF, clientesPJ, processos, andamentoProcesso, tipoAndamento, 
  faturamentos, pagamentos, formaPagamento, opcaoBancariaRecebimento, destino,
  conversasIA, permissoesUsuario, categoriasRecursosLegais, recursosLegais, 
  recursosRecomendados, termosBusca, tarefas, descricoesTarefas, atribuicoesTarefas,
  fluxogramaRecursos, fluxogramaNos, fluxogramaArestas, fluxogramaRespostas,
  type User, type InsertUser, type ClientePF, type ClientePJ, type Processo, 
  type Andamento, type TipoAndamento, type InsertAndamento, type Faturamento, type Pagamento,
  type ConversaIA, type CategoriaRecursoLegal, type RecursoLegal, type RecursoRecomendado,
  type Tarefa, type InsertTarefa, type DescricaoTarefa, type InsertDescricaoTarefa,
  type AtribuicaoTarefa, type InsertAtribuicaoTarefa, type FluxogramaRecurso, type FluxogramaNos,
  type FluxogramaAresta, type FluxogramaResposta, insertFluxogramaSchema as InsertFluxograma,
  insertFluxogramaNoSchema as InsertFluxogramaNo, insertFluxogramaArestaSchema as InsertFluxogramaAresta,
  insertFluxogramaRespostaSchema as InsertFluxogramaResposta
} from "@shared/schema";
import { db } from "./db";
import { eq, and, isNull, isNotNull, desc, or, asc, sql } from "drizzle-orm";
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
  updateUser(id: number, userData: Partial<User>): Promise<User | undefined>;
  changeUserPassword(id: number, newPassword: string): Promise<boolean>;
  activateUser(id: number): Promise<boolean>;
  deactivateUser(id: number): Promise<boolean>;
  deleteUser(id: number): Promise<boolean>;
  hashPassword(password: string): Promise<string>;
  
  // Permissões de Usuário
  getPermissoesByUsuario(usuarioId: number): Promise<{recurso: string, permitido: boolean}[]>;
  setPermissao(usuarioId: number, recurso: string, permitido: boolean): Promise<boolean>;
  
  // Clientes Pessoa Física
  getClientePF(id: number): Promise<ClientePF | undefined>;
  getClientePFByCPF(cpf: string): Promise<ClientePF | undefined>;
  getAllClientesPF(incluirArquivados?: boolean): Promise<ClientePF[]>;
  createClientePF(cliente: Omit<ClientePF, "id">): Promise<ClientePF>;
  updateClientePF(id: number, cliente: Partial<ClientePF>): Promise<ClientePF | undefined>;
  deleteClientePF(id: number): Promise<boolean>;
  archiveClientePF(id: number, arquivar: boolean): Promise<ClientePF | undefined>;
  
  // Clientes Pessoa Jurídica
  getClientePJ(id: number): Promise<ClientePJ | undefined>;
  getClientePJByCNPJ(cnpj: string): Promise<ClientePJ | undefined>;
  getAllClientesPJ(incluirArquivados?: boolean): Promise<ClientePJ[]>;
  createClientePJ(cliente: Omit<ClientePJ, "id">): Promise<ClientePJ>;
  updateClientePJ(id: number, cliente: Partial<ClientePJ>): Promise<ClientePJ | undefined>;
  deleteClientePJ(id: number): Promise<boolean>;
  archiveClientePJ(id: number, arquivar: boolean): Promise<ClientePJ | undefined>;
  
  // Processos Judiciais
  getProcesso(id: number): Promise<Processo | undefined>;
  getProcessoByCNJ(numeroCNJ: string): Promise<Processo | undefined>;
  getAllProcessos(): Promise<Processo[]>;
  getProcessosByCliente(tipoCliente: "PF" | "PJ", clienteId: number): Promise<Processo[]>;
  createProcesso(processo: Omit<Processo, "id">): Promise<Processo>;
  updateProcesso(id: number, processo: Partial<Processo>): Promise<Processo | undefined>;
  deleteProcesso(id: number): Promise<boolean>;
  
  // Andamentos de Processo
  getAndamento(id: number): Promise<Andamento | undefined>;
  getAndamentosByProcesso(processoId: number): Promise<Andamento[]>;
  createAndamento(andamento: InsertAndamento): Promise<Andamento>;
  updateAndamento(id: number, andamento: Partial<Andamento>): Promise<Andamento | undefined>;
  deleteAndamento(id: number): Promise<boolean>;
  getAllTiposAndamento(): Promise<TipoAndamento[]>;
  
  // Faturamento
  getFaturamento(id: number): Promise<Faturamento | undefined>;
  getFaturamentosByProcesso(processoId: number): Promise<Faturamento[]>;
  getAllFaturamentos(): Promise<Faturamento[]>;
  createFaturamento(faturamento: Omit<Faturamento, "id" | "criado_em" | "atualizado_em">): Promise<Faturamento>;
  updateFaturamento(id: number, faturamento: Partial<Faturamento>): Promise<Faturamento | undefined>;
  updateFaturamentoStatus(id: number, status: "emdia" | "parcial" | "vencida" | "paga"): Promise<Faturamento | undefined>;
  registrarPagamentoParcela(faturamentoId: number, parcela: number, dados: any): Promise<boolean>;
  
  // Pagamentos
  getPagamentosByProcessoId(processoId: number): Promise<Pagamento[]>;
  
  // Assistente IA
  salvarConversaIA(
    usuarioId: number | null, 
    pergunta: string, 
    resposta: string, 
    areaDireito?: string, 
    tags?: string[]
  ): Promise<ConversaIA>;
  getConversasIA(limit?: number, offset?: number): Promise<ConversaIA[]>;
  getConversasIAByUsuario(usuarioId: number, limit?: number, offset?: number): Promise<ConversaIA[]>;
  getConversasIAByAreaDireito(areaDireito: string, limit?: number, offset?: number): Promise<ConversaIA[]>;
  registrarFeedbackConversa(conversaId: number, feedback: 1 | 0 | -1): Promise<boolean>;
  getAreasDireitoPopulares(): Promise<{area: string, count: number}[]>;
  getTagsPopulares(): Promise<{tag: string, count: number}[]>;
  
  // Recomendador Dinâmico de Recursos Legais
  // Categorias de Recursos
  getCategoriasRecursosLegais(): Promise<CategoriaRecursoLegal[]>;
  getCategoriaRecursoLegal(id: number): Promise<CategoriaRecursoLegal | undefined>;
  createCategoriaRecursoLegal(categoria: Omit<CategoriaRecursoLegal, "id" | "criado_em" | "atualizado_em">): Promise<CategoriaRecursoLegal>;
  updateCategoriaRecursoLegal(id: number, categoria: Partial<CategoriaRecursoLegal>): Promise<CategoriaRecursoLegal | undefined>;
  deleteCategoriaRecursoLegal(id: number): Promise<boolean>;
  
  // Recursos Legais
  getRecursosLegais(limit?: number, offset?: number): Promise<RecursoLegal[]>;
  getRecursoLegal(id: number): Promise<RecursoLegal | undefined>;
  createRecursoLegal(recurso: Omit<RecursoLegal, "id" | "criado_em" | "atualizado_em" | "visualizacoes" | "relevancia">): Promise<RecursoLegal>;
  updateRecursoLegal(id: number, recurso: Partial<RecursoLegal>): Promise<RecursoLegal | undefined>;
  deleteRecursoLegal(id: number): Promise<boolean>;
  getRecursosByCategoria(categoriaId: number): Promise<RecursoLegal[]>;
  getRecursosByTipo(tipo: string): Promise<RecursoLegal[]>;
  getRecursosByTags(tags: string[]): Promise<RecursoLegal[]>;
  getRecursosByAreaDireito(areaDireito: string): Promise<RecursoLegal[]>;
  pesquisarRecursosLegais(termo: string): Promise<RecursoLegal[]>;
  incrementarVisualizacaoRecurso(id: number): Promise<void>;
  
  // Recomendações
  getRecomendacoesUsuario(usuarioId: number, limit?: number, offset?: number): Promise<RecursoRecomendado[]>;
  getRecomendacoesNaoVistas(usuarioId: number): Promise<RecursoRecomendado[]>;
  criarRecomendacao(
    usuarioId: number, 
    recursoId: number, 
    contexto?: string, 
    conversaId?: number,
    processoId?: number
  ): Promise<RecursoRecomendado>;
  marcarRecomendacaoComoVisualizada(id: number): Promise<RecursoRecomendado | undefined>;
  
  // Recomendações baseadas em IA
  gerarRecomendacoesPorContexto(texto: string, usuarioId: number, quantidade?: number): Promise<RecursoRecomendado[]>;
  gerarRecomendacoesPorConversa(conversaId: number, quantidade?: number): Promise<RecursoRecomendado[]>;
  gerarRecomendacoesPorProcesso(processoId: number, quantidade?: number): Promise<RecursoRecomendado[]>;
  
  // Gerenciamento de Tarefas
  // Tarefas
  createTarefa(tarefa: InsertTarefa): Promise<Tarefa>;
  getTarefa(id: number): Promise<Tarefa | undefined>;
  updateTarefa(id: number, tarefa: Partial<Tarefa>): Promise<Tarefa | undefined>;
  deleteTarefa(id: number): Promise<boolean>;
  getTarefasByStatus(status: string): Promise<Tarefa[]>;
  getTarefasByTipo(tipo: string): Promise<Tarefa[]>;
  getTarefasByUsuario(usuarioId: number): Promise<Tarefa[]>;
  getTarefasAtrasadas(): Promise<Tarefa[]>;
  
  // Descrições de Tarefas
  addDescricaoTarefa(descricao: InsertDescricaoTarefa): Promise<DescricaoTarefa>;
  getDescricoesByTarefa(tarefaId: number): Promise<DescricaoTarefa[]>;
  updateDescricaoTarefa(id: number, descricao: Partial<DescricaoTarefa>): Promise<DescricaoTarefa | undefined>;
  deleteDescricaoTarefa(id: number): Promise<boolean>;
  
  // Atribuições de Tarefas
  atribuirTarefa(atribuicao: InsertAtribuicaoTarefa): Promise<AtribuicaoTarefa>;
  getAtribuicoesByTarefa(tarefaId: number): Promise<AtribuicaoTarefa[]>;
  getAtribuicoesByUsuario(usuarioId: number): Promise<AtribuicaoTarefa[]>;
  finalizarTarefa(atribuicaoId: number): Promise<AtribuicaoTarefa | undefined>;
  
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
  
  async hashPassword(password: string): Promise<string> {
    return hashPassword(password);
  }
  
  async updateUser(id: number, userData: Partial<User>): Promise<User | undefined> {
    try {
      // Não permitir alteração de senhas através deste método
      const { password, ...restData } = userData;
      
      // Adicionar timestamp de atualização
      const dataToUpdate = {
        ...restData,
        ultima_atualizacao: new Date(),
      };
      
      const [updatedUser] = await db
        .update(users)
        .set(dataToUpdate)
        .where(eq(users.id, id))
        .returning();
        
      return updatedUser;
    } catch (error) {
      console.error("Erro ao atualizar usuário:", error);
      return undefined;
    }
  }
  
  async changeUserPassword(id: number, newPassword: string): Promise<boolean> {
    try {
      const hashedPassword = await this.hashPassword(newPassword);
      
      await db
        .update(users)
        .set({ 
          password: hashedPassword,
          ultima_atualizacao: new Date()
        })
        .where(eq(users.id, id));
        
      return true;
    } catch (error) {
      console.error("Erro ao alterar senha do usuário:", error);
      return false;
    }
  }
  
  async activateUser(id: number): Promise<boolean> {
    try {
      await db
        .update(users)
        .set({ 
          ativo: true,
          ultima_atualizacao: new Date()
        })
        .where(eq(users.id, id));
        
      return true;
    } catch (error) {
      console.error("Erro ao ativar usuário:", error);
      return false;
    }
  }
  
  async deactivateUser(id: number): Promise<boolean> {
    try {
      // Não permitir desativar o admin principal (ID 1)
      if (id === 1) {
        return false;
      }
      
      await db
        .update(users)
        .set({ 
          ativo: false,
          ultima_atualizacao: new Date()
        })
        .where(eq(users.id, id));
        
      return true;
    } catch (error) {
      console.error("Erro ao desativar usuário:", error);
      return false;
    }
  }
  
  async deleteUser(id: number): Promise<boolean> {
    try {
      // Não permitir excluir o admin principal (ID 1)
      if (id === 1) {
        return false;
      }
      
      // Excluir permissões do usuário
      await db
        .delete(permissoesUsuario)
        .where(eq(permissoesUsuario.usuario_id, id));
      
      // Excluir o usuário
      await db
        .delete(users)
        .where(eq(users.id, id));
        
      return true;
    } catch (error) {
      console.error("Erro ao excluir usuário:", error);
      return false;
    }
  }
  
  async getPermissoesByUsuario(usuarioId: number): Promise<{recurso: string, permitido: boolean}[]> {
    try {
      const permissoes = await db
        .select({
          recurso: permissoesUsuario.recurso,
          permitido: permissoesUsuario.permitido
        })
        .from(permissoesUsuario)
        .where(eq(permissoesUsuario.usuario_id, usuarioId));
        
      return permissoes;
    } catch (error) {
      console.error("Erro ao buscar permissões do usuário:", error);
      return [];
    }
  }
  
  async setPermissao(usuarioId: number, recurso: string, permitido: boolean): Promise<boolean> {
    try {
      // Verificar se já existe uma permissão para este recurso e usuário
      const [existingPermissao] = await db
        .select()
        .from(permissoesUsuario)
        .where(
          and(
            eq(permissoesUsuario.usuario_id, usuarioId),
            eq(permissoesUsuario.recurso, recurso)
          )
        );
      
      // Se existir, atualizar
      if (existingPermissao) {
        await db
          .update(permissoesUsuario)
          .set({ 
            permitido: permitido,
            atualizado_em: new Date()
          })
          .where(
            and(
              eq(permissoesUsuario.usuario_id, usuarioId),
              eq(permissoesUsuario.recurso, recurso)
            )
          );
      } 
      // Se não existir, criar nova permissão
      else {
        await db
          .insert(permissoesUsuario)
          .values({
            usuario_id: usuarioId,
            recurso: recurso,
            permitido: permitido
          });
      }
      
      return true;
    } catch (error) {
      console.error("Erro ao definir permissão do usuário:", error);
      return false;
    }
  }
  
  // Implementação de métodos para clientes pessoa física
  async getClientePF(id: number): Promise<ClientePF | undefined> {
    const [cliente] = await db.select({
      id: clientesPF.id,
      foto: clientesPF.foto,
      cpf: clientesPF.cpf,
      nome_completo: clientesPF.nome_completo,
      origem_id: clientesPF.origem_id,
      parceiro_id: clientesPF.parceiro_id,
      renda: clientesPF.renda,
      nome_mae: clientesPF.nome_mae,
      naturalidade: clientesPF.naturalidade,
      documentos: clientesPF.documentos,
      anotacoes: clientesPF.anotacoes,
      rg: clientesPF.rg,
      data_nascimento: clientesPF.data_nascimento,
      estado_civil_id: clientesPF.estado_civil_id,
      profissao: clientesPF.profissao,
      sexo_id: clientesPF.sexo_id,
      nacionalidade: clientesPF.nacionalidade,
      telefone_whatsapp: clientesPF.telefone_whatsapp,
      email: clientesPF.email,
      cep: clientesPF.cep,
      pais: clientesPF.pais,
      endereco: clientesPF.endereco,
      complemento: clientesPF.complemento,
      bairro: clientesPF.bairro,
      cidade: clientesPF.cidade,
      estado: clientesPF.estado,
      arquivado: clientesPF.arquivado,
      observacoes: clientesPF.observacoes
    }).from(clientesPF).where(eq(clientesPF.id, id));
    return cliente || undefined;
  }
  
  async getClientePFByCPF(cpf: string): Promise<ClientePF | undefined> {
    const [cliente] = await db.select().from(clientesPF).where(eq(clientesPF.cpf, cpf));
    return cliente || undefined;
  }
  
  async getAllClientesPF(incluirArquivados: boolean = false): Promise<ClientePF[]> {
    if (incluirArquivados) {
      return await db.select({
        id: clientesPF.id,
        foto: clientesPF.foto,
        cpf: clientesPF.cpf,
        nome_completo: clientesPF.nome_completo,
        origem_id: clientesPF.origem_id,
        parceiro_id: clientesPF.parceiro_id,
        renda: clientesPF.renda,
        nome_mae: clientesPF.nome_mae,
        naturalidade: clientesPF.naturalidade,
        documentos: clientesPF.documentos,
        anotacoes: clientesPF.anotacoes,
        rg: clientesPF.rg,
        data_nascimento: clientesPF.data_nascimento,
        estado_civil_id: clientesPF.estado_civil_id,
        profissao: clientesPF.profissao,
        sexo_id: clientesPF.sexo_id,
        nacionalidade: clientesPF.nacionalidade,
        telefone_whatsapp: clientesPF.telefone_whatsapp,
        email: clientesPF.email,
        cep: clientesPF.cep,
        pais: clientesPF.pais,
        endereco: clientesPF.endereco,
        complemento: clientesPF.complemento,
        bairro: clientesPF.bairro,
        cidade: clientesPF.cidade,
        estado: clientesPF.estado,
        arquivado: clientesPF.arquivado,
        observacoes: clientesPF.observacoes
      }).from(clientesPF);
    } else {
      return await db.select({
        id: clientesPF.id,
        foto: clientesPF.foto,
        cpf: clientesPF.cpf,
        nome_completo: clientesPF.nome_completo,
        origem_id: clientesPF.origem_id,
        parceiro_id: clientesPF.parceiro_id,
        renda: clientesPF.renda,
        nome_mae: clientesPF.nome_mae,
        naturalidade: clientesPF.naturalidade,
        documentos: clientesPF.documentos,
        anotacoes: clientesPF.anotacoes,
        rg: clientesPF.rg,
        data_nascimento: clientesPF.data_nascimento,
        estado_civil_id: clientesPF.estado_civil_id,
        profissao: clientesPF.profissao,
        sexo_id: clientesPF.sexo_id,
        nacionalidade: clientesPF.nacionalidade,
        telefone_whatsapp: clientesPF.telefone_whatsapp,
        email: clientesPF.email,
        cep: clientesPF.cep,
        pais: clientesPF.pais,
        endereco: clientesPF.endereco,
        complemento: clientesPF.complemento,
        bairro: clientesPF.bairro,
        cidade: clientesPF.cidade,
        estado: clientesPF.estado,
        arquivado: clientesPF.arquivado,
        observacoes: clientesPF.observacoes
      }).from(clientesPF).where(eq(clientesPF.arquivado, false));
    }
  }
  
  async createClientePF(cliente: Omit<ClientePF, "id">): Promise<ClientePF> {
    const [newCliente] = await db.insert(clientesPF).values(cliente).returning();
    return newCliente;
  }
  
  async updateClientePF(id: number, cliente: Partial<ClientePF>): Promise<ClientePF | undefined> {
    try {
      const [updatedCliente] = await db
        .update(clientesPF)
        .set(cliente)
        .where(eq(clientesPF.id, id))
        .returning();
      return updatedCliente;
    } catch (error) {
      console.error("Erro ao atualizar cliente PF:", error);
      return undefined;
    }
  }
  
  async deleteClientePF(id: number): Promise<boolean> {
    try {
      const result = await db
        .delete(clientesPF)
        .where(eq(clientesPF.id, id));
      
      return true; // Se não lançou exceção, consideramos que foi excluído com sucesso
    } catch (error) {
      console.error("Erro ao excluir cliente PF:", error);
      return false;
    }
  }
  
  async archiveClientePF(id: number, arquivar: boolean): Promise<ClientePF | undefined> {
    try {
      const [updatedCliente] = await db
        .update(clientesPF)
        .set({ arquivado: arquivar })
        .where(eq(clientesPF.id, id))
        .returning();
      return updatedCliente;
    } catch (error) {
      console.error("Erro ao arquivar cliente PF:", error);
      return undefined;
    }
  }
  
  // Implementação de métodos para clientes pessoa jurídica
  async getClientePJ(id: number): Promise<ClientePJ | undefined> {
    const [cliente] = await db.select({
      id: clientesPJ.id,
      foto: clientesPJ.foto,
      cnpj: clientesPJ.cnpj,
      razao_social: clientesPJ.razao_social,
      nome_fantasia: clientesPJ.nome_fantasia,
      nome_empresario: clientesPJ.nome_empresario,
      cpf_empresario: clientesPJ.cpf_empresario,
      ramo_atividade: clientesPJ.ramo_atividade,
      origem_id: clientesPJ.origem_id,
      parceiro_id: clientesPJ.parceiro_id,
      faturamento: clientesPJ.faturamento,
      data_constituicao: clientesPJ.data_constituicao,
      data_fundacao: clientesPJ.data_fundacao,
      documentos: clientesPJ.documentos,
      anotacoes: clientesPJ.anotacoes,
      inscricao_estadual: clientesPJ.inscricao_estadual,
      inscricao_municipal: clientesPJ.inscricao_municipal,
      telefone_whatsapp: clientesPJ.telefone_whatsapp,
      email: clientesPJ.email,
      cep: clientesPJ.cep,
      pais: clientesPJ.pais,
      endereco: clientesPJ.endereco,
      complemento: clientesPJ.complemento,
      bairro: clientesPJ.bairro,
      cidade: clientesPJ.cidade,
      estado: clientesPJ.estado,
      arquivado: clientesPJ.arquivado,
      observacoes: clientesPJ.observacoes
    }).from(clientesPJ).where(eq(clientesPJ.id, id));
    return cliente || undefined;
  }
  
  async getClientePJByCNPJ(cnpj: string): Promise<ClientePJ | undefined> {
    const [cliente] = await db.select().from(clientesPJ).where(eq(clientesPJ.cnpj, cnpj));
    return cliente || undefined;
  }
  
  async getAllClientesPJ(incluirArquivados: boolean = false): Promise<ClientePJ[]> {
    if (incluirArquivados) {
      return await db.select({
        id: clientesPJ.id,
        foto: clientesPJ.foto,
        cnpj: clientesPJ.cnpj,
        razao_social: clientesPJ.razao_social,
        nome_fantasia: clientesPJ.nome_fantasia,
        nome_empresario: clientesPJ.nome_empresario,
        cpf_empresario: clientesPJ.cpf_empresario,
        ramo_atividade: clientesPJ.ramo_atividade,
        origem_id: clientesPJ.origem_id,
        parceiro_id: clientesPJ.parceiro_id,
        faturamento: clientesPJ.faturamento,
        data_constituicao: clientesPJ.data_constituicao,
        data_fundacao: clientesPJ.data_fundacao,
        documentos: clientesPJ.documentos,
        anotacoes: clientesPJ.anotacoes,
        inscricao_estadual: clientesPJ.inscricao_estadual,
        inscricao_municipal: clientesPJ.inscricao_municipal,
        telefone_whatsapp: clientesPJ.telefone_whatsapp,
        email: clientesPJ.email,
        cep: clientesPJ.cep,
        pais: clientesPJ.pais,
        endereco: clientesPJ.endereco,
        complemento: clientesPJ.complemento,
        bairro: clientesPJ.bairro,
        cidade: clientesPJ.cidade,
        estado: clientesPJ.estado,
        arquivado: clientesPJ.arquivado,
        observacoes: clientesPJ.observacoes
      }).from(clientesPJ);
    } else {
      return await db.select({
        id: clientesPJ.id,
        foto: clientesPJ.foto,
        cnpj: clientesPJ.cnpj,
        razao_social: clientesPJ.razao_social,
        nome_fantasia: clientesPJ.nome_fantasia,
        nome_empresario: clientesPJ.nome_empresario,
        cpf_empresario: clientesPJ.cpf_empresario,
        ramo_atividade: clientesPJ.ramo_atividade,
        origem_id: clientesPJ.origem_id,
        parceiro_id: clientesPJ.parceiro_id,
        faturamento: clientesPJ.faturamento,
        data_constituicao: clientesPJ.data_constituicao,
        data_fundacao: clientesPJ.data_fundacao,
        documentos: clientesPJ.documentos,
        anotacoes: clientesPJ.anotacoes,
        inscricao_estadual: clientesPJ.inscricao_estadual,
        inscricao_municipal: clientesPJ.inscricao_municipal,
        telefone_whatsapp: clientesPJ.telefone_whatsapp,
        email: clientesPJ.email,
        cep: clientesPJ.cep,
        pais: clientesPJ.pais,
        endereco: clientesPJ.endereco,
        complemento: clientesPJ.complemento,
        bairro: clientesPJ.bairro,
        cidade: clientesPJ.cidade,
        estado: clientesPJ.estado,
        arquivado: clientesPJ.arquivado,
        observacoes: clientesPJ.observacoes
      }).from(clientesPJ).where(eq(clientesPJ.arquivado, false));
    }
  }
  
  async createClientePJ(cliente: Omit<ClientePJ, "id">): Promise<ClientePJ> {
    const [newCliente] = await db.insert(clientesPJ).values(cliente).returning();
    return newCliente;
  }
  
  async updateClientePJ(id: number, cliente: Partial<ClientePJ>): Promise<ClientePJ | undefined> {
    try {
      const [updatedCliente] = await db
        .update(clientesPJ)
        .set(cliente)
        .where(eq(clientesPJ.id, id))
        .returning();
      return updatedCliente;
    } catch (error) {
      console.error("Erro ao atualizar cliente PJ:", error);
      return undefined;
    }
  }
  
  async deleteClientePJ(id: number): Promise<boolean> {
    try {
      const result = await db
        .delete(clientesPJ)
        .where(eq(clientesPJ.id, id));
      
      return true; // Se não lançou exceção, consideramos que foi excluído com sucesso
    } catch (error) {
      console.error("Erro ao excluir cliente PJ:", error);
      return false;
    }
  }
  
  async archiveClientePJ(id: number, arquivar: boolean): Promise<ClientePJ | undefined> {
    try {
      const [updatedCliente] = await db
        .update(clientesPJ)
        .set({ arquivado: arquivar })
        .where(eq(clientesPJ.id, id))
        .returning();
      return updatedCliente;
    } catch (error) {
      console.error("Erro ao arquivar cliente PJ:", error);
      return undefined;
    }
  }
  
  // Implementação de métodos para processos judiciais
  async getProcesso(id: number): Promise<Processo | undefined> {
    try {
      const [processo] = await db.select().from(processos).where(eq(processos.id, id));
      
      if (!processo) return undefined;
      
      let clienteNome = '';
      let advogadoResponsavel = '';
      
      // Buscar nome do cliente com base no tipo (PF ou PJ)
      if (processo.cliente_tipo === 'PF' && processo.cliente_id) {
        const clientePF = await this.getClientePF(processo.cliente_id);
        if (clientePF) {
          clienteNome = clientePF.nome_completo;
        }
      } else if (processo.cliente_tipo === 'PJ' && processo.cliente_id) {
        const clientePJ = await this.getClientePJ(processo.cliente_id);
        if (clientePJ) {
          clienteNome = clientePJ.razao_social;
        }
      }
      
      // Buscar nome do advogado responsável
      if (processo.advogado_responsavel_id) {
        const advogado = await this.getUser(processo.advogado_responsavel_id);
        if (advogado) {
          advogadoResponsavel = advogado.nome_completo || advogado.username;
        }
      }
      
      return {
        ...processo,
        cliente_nome: clienteNome,
        advogado_responsavel: advogadoResponsavel
      };
    } catch (error) {
      console.error("Erro ao buscar processo:", error);
      return undefined;
    }
  }
  
  async getProcessoByCNJ(numeroCNJ: string): Promise<Processo | undefined> {
    try {
      const [processo] = await db.select().from(processos).where(eq(processos.numero_cnj, numeroCNJ));
      
      if (!processo) return undefined;
      
      // Buscar o processo completo com as informações de cliente e advogado
      return this.getProcesso(processo.id);
    } catch (error) {
      console.error("Erro ao buscar processo por número CNJ:", error);
      return undefined;
    }
  }
  
  async getAllProcessos(): Promise<Processo[]> {
    try {
      const result = await db.select().from(processos).orderBy(desc(processos.id));
      
      // Processar cada processo para adicionar informações complementares
      const processosCompletos = await Promise.all(result.map(async (processo) => {
        let clienteNome = '';
        let advogadoResponsavel = '';
        
        // Buscar nome do cliente com base no tipo (PF ou PJ)
        if (processo.cliente_tipo === 'PF' && processo.cliente_id) {
          const clientePF = await this.getClientePF(processo.cliente_id);
          if (clientePF) {
            clienteNome = clientePF.nome_completo;
          }
        } else if (processo.cliente_tipo === 'PJ' && processo.cliente_id) {
          const clientePJ = await this.getClientePJ(processo.cliente_id);
          if (clientePJ) {
            clienteNome = clientePJ.razao_social;
          }
        }
        
        // Buscar nome do advogado responsável
        if (processo.advogado_responsavel_id) {
          const advogado = await this.getUser(processo.advogado_responsavel_id);
          if (advogado) {
            advogadoResponsavel = advogado.nome_completo || advogado.username;
          }
        }
        
        return {
          ...processo,
          cliente_nome: clienteNome,
          advogado_responsavel: advogadoResponsavel
        };
      }));
      
      return processosCompletos;
    } catch (error) {
      console.error("Erro ao listar processos:", error);
      return [];
    }
  }
  
  async getProcessosByCliente(tipoCliente: "PF" | "PJ", clienteId: number): Promise<Processo[]> {
    try {
      return await db.select()
        .from(processos)
        .where(
          and(
            eq(processos.cliente_tipo, tipoCliente),
            eq(processos.cliente_id, clienteId)
          )
        )
        .orderBy(desc(processos.id));
    } catch (error) {
      console.error(`Erro ao buscar processos do cliente ${tipoCliente} #${clienteId}:`, error);
      return [];
    }
  }
  
  async createProcesso(processo: Omit<Processo, "id">): Promise<Processo> {
    try {
      const [newProcesso] = await db.insert(processos).values(processo).returning();
      return newProcesso;
    } catch (error) {
      console.error("Erro ao criar processo:", error);
      throw error;
    }
  }
  
  async updateProcesso(id: number, processo: Partial<Processo>): Promise<Processo | undefined> {
    try {
      const [updatedProcesso] = await db
        .update(processos)
        .set(processo)
        .where(eq(processos.id, id))
        .returning();
      return updatedProcesso;
    } catch (error) {
      console.error("Erro ao atualizar processo:", error);
      return undefined;
    }
  }
  
  async deleteProcesso(id: number): Promise<boolean> {
    try {
      await db.delete(processos).where(eq(processos.id, id));
      return true;
    } catch (error) {
      console.error("Erro ao excluir processo:", error);
      return false;
    }
  }

  // Implementação de métodos para andamentos de processo
  async getAndamento(id: number): Promise<Andamento | undefined> {
    try {
      const [andamento] = await db.select().from(andamentoProcesso).where(eq(andamentoProcesso.id, id));
      return andamento || undefined;
    } catch (error) {
      console.error("Erro ao buscar andamento:", error);
      return undefined;
    }
  }

  async getAndamentosByProcesso(processoId: number): Promise<Andamento[]> {
    try {
      return await db.select()
        .from(andamentoProcesso)
        .where(eq(andamentoProcesso.processo_id, processoId))
        .orderBy(desc(andamentoProcesso.data));
    } catch (error) {
      console.error(`Erro ao buscar andamentos do processo #${processoId}:`, error);
      return [];
    }
  }

  async createAndamento(andamento: InsertAndamento): Promise<Andamento> {
    try {
      // Converter strings de data para objetos Date
      const dadosProcessados = { ...andamento };
      
      // Processar campo data se existir e for string
      if (dadosProcessados.data) {
        if (typeof dadosProcessados.data === 'string') {
          dadosProcessados.data = new Date(dadosProcessados.data);
        }
      } else {
        dadosProcessados.data = new Date();
      }
      
      // Processar campo data_prazo se existir e for string
      if (dadosProcessados.data_prazo && typeof dadosProcessados.data_prazo === 'string') {
        dadosProcessados.data_prazo = new Date(dadosProcessados.data_prazo);
      }
      
      // Garantir que temos valores padrão para campos importantes
      const dadosAndamento = {
        ...dadosProcessados,
        status: dadosProcessados.status || "Pendente",
        criado_em: new Date()
      };

      const [newAndamento] = await db.insert(andamentoProcesso)
        .values(dadosAndamento)
        .returning();
      
      // Atualizar data de requerimento do processo para manter sincronizado com o andamento
      if (newAndamento && newAndamento.processo_id && newAndamento.data) {
        try {
          // Buscar o processo para verificar se precisa atualizar
          const processo = await this.getProcesso(newAndamento.processo_id);
          
          if (processo) {
            // Se o processo não tiver data de requerimento, atualize com a data do andamento
            if (!processo.data_requerimento) {
              // Usar formato de string simples para armazenar a data
              const formattedDate = new Date(
                typeof newAndamento.data === 'string'
                  ? newAndamento.data
                  : newAndamento.data
              ).toISOString().split('T')[0];
                
              await db.update(processos)
                .set({ data_requerimento: formattedDate })
                .where(eq(processos.id, newAndamento.processo_id));
            }
          }
        } catch (updateError) {
          console.error("Erro ao atualizar data de requerimento do processo:", updateError);
          // Apenas loga o erro, mas não interrompe a criação do andamento
        }
      }
      
      return newAndamento;
    } catch (error) {
      console.error("Erro ao criar andamento:", error);
      throw error;
    }
  }

  async updateAndamento(id: number, andamento: Partial<Andamento>): Promise<Andamento | undefined> {
    try {
      // Obter o andamento original para referência
      const [andamentoOriginal] = await db.select().from(andamentoProcesso).where(eq(andamentoProcesso.id, id));
      if (!andamentoOriginal) {
        console.error("Andamento não encontrado para atualização:", id);
        return undefined;
      }
      
      // Converter strings de data para objetos Date
      const dadosProcessados = { ...andamento };
      
      // Processar campo data se existir
      if (dadosProcessados.data && typeof dadosProcessados.data === 'string') {
        dadosProcessados.data = new Date(dadosProcessados.data);
      }
      
      // Processar campo data_prazo se existir
      if (dadosProcessados.data_prazo && typeof dadosProcessados.data_prazo === 'string') {
        dadosProcessados.data_prazo = new Date(dadosProcessados.data_prazo);
      }
      
      // Atualizar campo de data de atualização
      const dadosAtualizados = {
        ...dadosProcessados,
        atualizado_em: new Date()
      };

      const [updatedAndamento] = await db
        .update(andamentoProcesso)
        .set(dadosAtualizados)
        .where(eq(andamentoProcesso.id, id))
        .returning();
      
      // Verificar se a data foi alterada e atualizar o processo se necessário
      if (updatedAndamento && 
          andamento.data && 
          andamentoOriginal.processo_id) {
        try {
          // Verificar se este é o andamento mais antigo (com menor data) do processo
          const andamentosOrdenados = await db.select()
            .from(andamentoProcesso)
            .where(eq(andamentoProcesso.processo_id, andamentoOriginal.processo_id))
            .orderBy(asc(andamentoProcesso.data))
            .limit(1);
          
          // Se este é o andamento mais antigo do processo, atualizar a data do processo
          if (andamentosOrdenados.length > 0 && andamentosOrdenados[0].id === updatedAndamento.id) {
            // Usar formato de string simples para armazenar a data
            const formattedDate = new Date(
              typeof updatedAndamento.data === 'string'
                ? updatedAndamento.data
                : updatedAndamento.data
            ).toISOString().split('T')[0];
              
            await db.update(processos)
              .set({ data_requerimento: formattedDate })
              .where(eq(processos.id, andamentoOriginal.processo_id));
          }
        } catch (updateError) {
          console.error("Erro ao atualizar data de requerimento do processo:", updateError);
          // Apenas loga o erro, mas não interrompe a atualização do andamento
        }
      }
      
      return updatedAndamento;
    } catch (error) {
      console.error("Erro ao atualizar andamento:", error);
      return undefined;
    }
  }

  async deleteAndamento(id: number): Promise<boolean> {
    try {
      await db.delete(andamentoProcesso).where(eq(andamentoProcesso.id, id));
      return true;
    } catch (error) {
      console.error("Erro ao excluir andamento:", error);
      return false;
    }
  }

  async getAllTiposAndamento(): Promise<TipoAndamento[]> {
    try {
      return await db.select().from(tipoAndamento).orderBy(asc(tipoAndamento.nome));
    } catch (error) {
      console.error("Erro ao listar tipos de andamento:", error);
      return [];
    }
  }

  // Implementação de métodos para faturamentos
  async getFaturamento(id: number): Promise<Faturamento | undefined> {
    try {
      const [faturamento] = await db.select().from(faturamentos).where(eq(faturamentos.id, id));
      return faturamento || undefined;
    } catch (error) {
      console.error("Erro ao buscar faturamento:", error);
      return undefined;
    }
  }

  async getFaturamentosByProcesso(processoId: number): Promise<Faturamento[]> {
    try {
      return await db.select().from(faturamentos).where(eq(faturamentos.processo_id, processoId));
    } catch (error) {
      console.error("Erro ao buscar faturamentos do processo:", error);
      return [];
    }
  }

  async getAllFaturamentos(): Promise<Faturamento[]> {
    try {
      return await db.select().from(faturamentos);
    } catch (error) {
      console.error("Erro ao listar todos os faturamentos:", error);
      return [];
    }
  }

  async createFaturamento(faturamento: Omit<Faturamento, "id" | "criado_em" | "atualizado_em">): Promise<Faturamento> {
    try {
      const [newFaturamento] = await db.insert(faturamentos).values({
        ...faturamento,
        atualizado_em: new Date()
      }).returning();
      return newFaturamento;
    } catch (error) {
      console.error("Erro ao criar faturamento:", error);
      throw error;
    }
  }

  async updateFaturamento(id: number, faturamentoData: Partial<Faturamento>): Promise<Faturamento | undefined> {
    try {
      const [updatedFaturamento] = await db
        .update(faturamentos)
        .set({
          ...faturamentoData,
          atualizado_em: new Date()
        })
        .where(eq(faturamentos.id, id))
        .returning();
      return updatedFaturamento;
    } catch (error) {
      console.error("Erro ao atualizar faturamento:", error);
      return undefined;
    }
  }

  async updateFaturamentoStatus(id: number, status: "emdia" | "parcial" | "vencida" | "paga"): Promise<Faturamento | undefined> {
    try {
      const [updatedFaturamento] = await db
        .update(faturamentos)
        .set({
          status,
          atualizado_em: new Date()
        })
        .where(eq(faturamentos.id, id))
        .returning();
      
      console.log(`Faturamento ${id} atualizado para status: ${status}`);
      return updatedFaturamento;
    } catch (error) {
      console.error("Erro ao atualizar status do faturamento:", error);
      return undefined;
    }
  }

  async registrarPagamentoParcela(faturamentoId: number, parcela: number, dados: any): Promise<boolean> {
    try {
      // 1. Encontrar o faturamento
      const faturamento = await this.getFaturamento(faturamentoId);
      if (!faturamento) {
        throw new Error(`Faturamento ${faturamentoId} não encontrado`);
      }

      // 2. Verificar se já existe um pagamento para essa parcela
      const pagamentosExistentes = await db
        .select()
        .from(pagamentos)
        .where(
          and(
            eq(pagamentos.processo_id, faturamento.processo_id),
            eq(pagamentos.numero_parcela, parcela)
          )
        );

      let dataHoje = new Date().toISOString().split('T')[0];
      
      // Se já existir um pagamento para essa parcela, atualizamos
      if (pagamentosExistentes.length > 0) {
        await db
          .update(pagamentos)
          .set({
            data_pagamento: dataHoje,
            situacao: "Quitada",
            forma_pagamento_id: Number(dados.formaPagamentoId || null),
            opcao_bancaria_recebimento_id: Number(dados.opcaoBancariaId || null),
            anotacoes: dados.observacoes || null
          })
          .where(
            and(
              eq(pagamentos.processo_id, faturamento.processo_id),
              eq(pagamentos.numero_parcela, parcela)
            )
          );
        
        console.log(`Pagamento existente da parcela ${parcela} para o processo ${faturamento.processo_id} atualizado`);
      } else {
        // Caso contrário, criamos um novo pagamento
        // Calcular o valor da parcela com base no faturamento
        const valorTotal = parseFloat(String(faturamento.valor_total));
        const numParcelas = Number(faturamento.numero_parcelas);
        const valorParcela = Number((valorTotal / numParcelas).toFixed(2));
        
        // Definir a situação como constante para garantir o tipo correto
        const situacaoPagamento: "Em dia" | "Próxima do Pagamento" | "Vence Hoje" | "Em atraso" | "Super Atrasada" | "Quitada" = "Quitada";
        
        // Criar um objeto para a inserção que corresponda exatamente ao schema de pagamentos
        const pagamentoDados = {
          processo_id: faturamento.processo_id,
          numero_parcela: parcela,
          valor_parcela: valorParcela.toString(), // Converter para string conforme esperado pelo schema
          data_vencimento: dataHoje, // Usar a data atual caso não tenha uma data de vencimento
          data_pagamento: dataHoje,
          situacao: situacaoPagamento,
          forma_pagamento_id: dados.formaPagamentoId ? Number(dados.formaPagamentoId) : null,
          destino_id: null,
          opcao_bancaria_recebimento_id: dados.opcaoBancariaId ? Number(dados.opcaoBancariaId) : null,
          comprovante: dados.comprovante || null,
          anotacoes: `pago em ${dataHoje.replace(/-/g, '/')} `
        };
        
        await db
          .insert(pagamentos)
          .values([pagamentoDados]);
          
        console.log(`Novo pagamento registrado para parcela ${parcela} do processo ${faturamento.processo_id}`);
      }

      // 3. Atualizar o status do faturamento baseado no número de parcelas pagas
      // Buscar todos os pagamentos deste processo novamente (para pegar o estado atualizado)
      const pagamentosDoProcesso = await db
        .select()
        .from(pagamentos)
        .where(
          and(
            eq(pagamentos.processo_id, faturamento.processo_id),
            eq(pagamentos.situacao, situacaoPagamento)
          )
        );

      // Verificar se todas as parcelas foram pagas
      const totalParcelas = faturamento.numero_parcelas;
      const parcelasPagas = pagamentosDoProcesso.length;

      let novoStatus: "emdia" | "parcial" | "vencida" | "paga" = faturamento.status as any;
      
      if (parcelasPagas >= totalParcelas) {
        novoStatus = "paga";
      } else if (parcelasPagas > 0) {
        novoStatus = "parcial";
      }

      // Atualizar o status do faturamento
      await this.updateFaturamentoStatus(faturamentoId, novoStatus);

      console.log(`Pagamento da parcela ${parcela} registrado com sucesso. Novo status: ${novoStatus}`);
      return true;

    } catch (error) {
      console.error("Erro ao registrar pagamento de parcela:", error);
      return false;
    }
  }
  
  // Implementação para buscar pagamentos de um processo
  async getPagamentosByProcessoId(processoId: number): Promise<Pagamento[]> {
    try {
      const { db } = await import("./db");
      const { pagamentos, formaPagamento, opcaoBancariaRecebimento } = await import("@shared/schema");
      const { eq } = await import("drizzle-orm");
      
      // Buscar todos os pagamentos do processo ordenados pelo número da parcela
      const result = await db.select({
        id: pagamentos.id,
        processo_id: pagamentos.processo_id,
        numero_parcela: pagamentos.numero_parcela,
        valor_parcela: pagamentos.valor_parcela,
        data_vencimento: pagamentos.data_vencimento,
        data_pagamento: pagamentos.data_pagamento,
        situacao: pagamentos.situacao,
        forma_pagamento_id: pagamentos.forma_pagamento_id,
        forma_pagamento_nome: formaPagamento.nome,
        opcao_bancaria_id: pagamentos.opcao_bancaria_recebimento_id,
        opcao_bancaria_nome: opcaoBancariaRecebimento.nome,
        anotacoes: pagamentos.anotacoes
      })
      .from(pagamentos)
      .leftJoin(formaPagamento, eq(pagamentos.forma_pagamento_id, formaPagamento.id))
      .leftJoin(opcaoBancariaRecebimento, eq(pagamentos.opcao_bancaria_recebimento_id, opcaoBancariaRecebimento.id))
      .where(eq(pagamentos.processo_id, processoId))
      .orderBy(pagamentos.numero_parcela);
      
      return result;
    } catch (error) {
      console.error(`Erro ao buscar pagamentos do processo #${processoId}:`, error);
      return [];
    }
  }

  // Implementação dos métodos para o Assistente IA
  async salvarConversaIA(
    usuarioId: number | null, 
    pergunta: string, 
    resposta: string, 
    areaDireito?: string, 
    tags?: string[]
  ): Promise<ConversaIA> {
    try {
      const [conversa] = await db.insert(conversasIA).values({
        usuario_id: usuarioId,
        pergunta,
        resposta,
        area_direito: areaDireito,
        tags: tags,
        feedback: null,
      }).returning();
      
      return conversa;
    } catch (error) {
      console.error("Erro ao salvar conversa do assistente IA:", error);
      throw error;
    }
  }

  async getConversasIA(limit: number = 100, offset: number = 0): Promise<ConversaIA[]> {
    try {
      const conversas = await db
        .select()
        .from(conversasIA)
        .orderBy(desc(conversasIA.timestamp))
        .limit(limit)
        .offset(offset);
      
      return conversas;
    } catch (error) {
      console.error("Erro ao buscar conversas do assistente IA:", error);
      return [];
    }
  }

  async getConversasIAByUsuario(usuarioId: number, limit: number = 100, offset: number = 0): Promise<ConversaIA[]> {
    try {
      const conversas = await db
        .select()
        .from(conversasIA)
        .where(eq(conversasIA.usuario_id, usuarioId))
        .orderBy(desc(conversasIA.timestamp))
        .limit(limit)
        .offset(offset);
      
      return conversas;
    } catch (error) {
      console.error("Erro ao buscar conversas do assistente IA por usuário:", error);
      return [];
    }
  }

  async getConversasIAByAreaDireito(areaDireito: string, limit: number = 100, offset: number = 0): Promise<ConversaIA[]> {
    try {
      const conversas = await db
        .select()
        .from(conversasIA)
        .where(eq(conversasIA.area_direito, areaDireito))
        .orderBy(desc(conversasIA.timestamp))
        .limit(limit)
        .offset(offset);
      
      return conversas;
    } catch (error) {
      console.error("Erro ao buscar conversas do assistente IA por área do direito:", error);
      return [];
    }
  }
  
  async getConversasIAByTags(tags: string[], limit: number = 3): Promise<ConversaIA[]> {
    try {
      // Para cada tag, buscar conversas que contenham essa tag
      let todasConversas: ConversaIA[] = [];
      
      for (const tag of tags) {
        const conversas = await db
          .select()
          .from(conversasIA)
          .where(sql`${conversasIA.tags} @> ARRAY[${tag}]::text[]`)
          .orderBy(desc(conversasIA.timestamp))
          .limit(limit);
        
        todasConversas = [...todasConversas, ...conversas];
      }
      
      // Remover duplicações pelo ID
      const idsProcessados = new Set<number>();
      const conversasUnicas = todasConversas.filter(c => {
        if (idsProcessados.has(c.id)) return false;
        idsProcessados.add(c.id);
        return true;
      }).slice(0, limit);
      
      return conversasUnicas;
    } catch (error) {
      console.error("Erro ao buscar conversas do assistente IA por tags:", error);
      return [];
    }
  }

  async registrarFeedbackConversa(conversaId: number, feedback: 1 | 0 | -1): Promise<boolean> {
    try {
      await db
        .update(conversasIA)
        .set({ feedback })
        .where(eq(conversasIA.id, conversaId));
      
      return true;
    } catch (error) {
      console.error("Erro ao registrar feedback para conversa:", error);
      return false;
    }
  }
  
  async getConversasIAByFeedbackPositivo(areaDireito: string | undefined, limit: number = 3): Promise<ConversaIA[]> {
    try {
      let query = db
        .select()
        .from(conversasIA)
        .where(eq(conversasIA.feedback, 1))
        .orderBy(desc(conversasIA.timestamp))
        .limit(limit);
      
      // Se área de direito foi especificada, adicionar filtro adicional
      if (areaDireito) {
        query = db
          .select()
          .from(conversasIA)
          .where(and(
            eq(conversasIA.feedback, 1),
            eq(conversasIA.area_direito, areaDireito)
          ))
          .orderBy(desc(conversasIA.timestamp))
          .limit(limit);
      }
      
      const conversas = await query;
      return conversas;
    } catch (error) {
      console.error("Erro ao buscar conversas com feedback positivo:", error);
      return [];
    }
  }

  async getAreasDireitoPopulares(): Promise<{area: string, count: number}[]> {
    try {
      // Usando SQL bruto para consultas de agregação mais complexas
      const result = await db.execute(sql`
        SELECT area_direito as area, COUNT(*) as count 
        FROM conversas_ia 
        WHERE area_direito IS NOT NULL 
        GROUP BY area_direito 
        ORDER BY count DESC
        LIMIT 10
      `);
      
      return result.rows as {area: string, count: number}[];
    } catch (error) {
      console.error("Erro ao buscar áreas de direito populares:", error);
      return [];
    }
  }

  async getTagsPopulares(): Promise<{tag: string, count: number}[]> {
    try {
      // Usando SQL bruto para consultas com arrays
      const result = await db.execute(sql`
        SELECT tag, COUNT(*) as count 
        FROM conversas_ia, unnest(tags) as tag 
        GROUP BY tag 
        ORDER BY count DESC
        LIMIT 20
      `);
      
      return result.rows as {tag: string, count: number}[];
    } catch (error) {
      console.error("Erro ao buscar tags populares:", error);
      return [];
    }
  }

  // Implementação Recomendador Dinâmico de Recursos Legais
  // Métodos para Categorias de Recursos
  async getCategoriasRecursosLegais(): Promise<CategoriaRecursoLegal[]> {
    try {
      const categorias = await db
        .select()
        .from(categoriasRecursosLegais)
        .orderBy(categoriasRecursosLegais.ordem);
      return categorias;
    } catch (error) {
      console.error("Erro ao buscar categorias de recursos legais:", error);
      return [];
    }
  }

  async getCategoriaRecursoLegal(id: number): Promise<CategoriaRecursoLegal | undefined> {
    try {
      const [categoria] = await db
        .select()
        .from(categoriasRecursosLegais)
        .where(eq(categoriasRecursosLegais.id, id));
      return categoria;
    } catch (error) {
      console.error(`Erro ao buscar categoria de recurso legal ID ${id}:`, error);
      return undefined;
    }
  }

  async createCategoriaRecursoLegal(categoria: Omit<CategoriaRecursoLegal, "id" | "criado_em" | "atualizado_em">): Promise<CategoriaRecursoLegal> {
    try {
      const [novaCat] = await db
        .insert(categoriasRecursosLegais)
        .values(categoria)
        .returning();
      return novaCat;
    } catch (error) {
      console.error("Erro ao criar categoria de recurso legal:", error);
      throw new Error("Não foi possível criar a categoria de recurso legal");
    }
  }

  async updateCategoriaRecursoLegal(id: number, categoria: Partial<CategoriaRecursoLegal>): Promise<CategoriaRecursoLegal | undefined> {
    try {
      const dataToUpdate = {
        ...categoria,
        atualizado_em: new Date(),
      };
      
      const [categoriaAtualizada] = await db
        .update(categoriasRecursosLegais)
        .set(dataToUpdate)
        .where(eq(categoriasRecursosLegais.id, id))
        .returning();
        
      return categoriaAtualizada;
    } catch (error) {
      console.error(`Erro ao atualizar categoria de recurso legal ID ${id}:`, error);
      return undefined;
    }
  }

  async deleteCategoriaRecursoLegal(id: number): Promise<boolean> {
    try {
      await db
        .delete(categoriasRecursosLegais)
        .where(eq(categoriasRecursosLegais.id, id));
      return true;
    } catch (error) {
      console.error(`Erro ao excluir categoria de recurso legal ID ${id}:`, error);
      return false;
    }
  }

  // Métodos para Recursos Legais
  async getRecursosLegais(limit: number = 50, offset: number = 0): Promise<RecursoLegal[]> {
    try {
      const recursos = await db
        .select()
        .from(recursosLegais)
        .where(eq(recursosLegais.publicado, true))
        .orderBy(desc(recursosLegais.criado_em))
        .limit(limit)
        .offset(offset);
      return recursos;
    } catch (error) {
      console.error("Erro ao buscar recursos legais:", error);
      return [];
    }
  }

  async getRecursoLegal(id: number): Promise<RecursoLegal | undefined> {
    try {
      const [recurso] = await db
        .select()
        .from(recursosLegais)
        .where(eq(recursosLegais.id, id));
      return recurso;
    } catch (error) {
      console.error(`Erro ao buscar recurso legal ID ${id}:`, error);
      return undefined;
    }
  }

  async createRecursoLegal(recurso: Omit<RecursoLegal, "id" | "criado_em" | "atualizado_em" | "visualizacoes" | "relevancia">): Promise<RecursoLegal> {
    try {
      const [novoRecurso] = await db
        .insert(recursosLegais)
        .values(recurso)
        .returning();
      return novoRecurso;
    } catch (error) {
      console.error("Erro ao criar recurso legal:", error);
      throw new Error("Não foi possível criar o recurso legal");
    }
  }

  async updateRecursoLegal(id: number, recurso: Partial<RecursoLegal>): Promise<RecursoLegal | undefined> {
    try {
      const dataToUpdate = {
        ...recurso,
        atualizado_em: new Date(),
      };
      
      const [recursoAtualizado] = await db
        .update(recursosLegais)
        .set(dataToUpdate)
        .where(eq(recursosLegais.id, id))
        .returning();
        
      return recursoAtualizado;
    } catch (error) {
      console.error(`Erro ao atualizar recurso legal ID ${id}:`, error);
      return undefined;
    }
  }

  async deleteRecursoLegal(id: number): Promise<boolean> {
    try {
      await db
        .delete(recursosLegais)
        .where(eq(recursosLegais.id, id));
      return true;
    } catch (error) {
      console.error(`Erro ao excluir recurso legal ID ${id}:`, error);
      return false;
    }
  }

  async getRecursosByCategoria(categoriaId: number): Promise<RecursoLegal[]> {
    try {
      const recursos = await db
        .select()
        .from(recursosLegais)
        .where(
          and(
            eq(recursosLegais.categoria_id, categoriaId),
            eq(recursosLegais.publicado, true)
          )
        )
        .orderBy(desc(recursosLegais.criado_em));
      return recursos;
    } catch (error) {
      console.error(`Erro ao buscar recursos da categoria ID ${categoriaId}:`, error);
      return [];
    }
  }

  async getRecursosByTipo(tipo: string): Promise<RecursoLegal[]> {
    try {
      const recursos = await db
        .select()
        .from(recursosLegais)
        .where(
          and(
            eq(recursosLegais.tipo, tipo),
            eq(recursosLegais.publicado, true)
          )
        )
        .orderBy(desc(recursosLegais.criado_em));
      return recursos;
    } catch (error) {
      console.error(`Erro ao buscar recursos do tipo ${tipo}:`, error);
      return [];
    }
  }

  async getRecursosByTags(tags: string[]): Promise<RecursoLegal[]> {
    if (!tags.length) return [];
    
    try {
      // Para cada tag, procuraremos recursos que a contenham
      const recursos = await db
        .select()
        .from(recursosLegais)
        .where(
          and(
            eq(recursosLegais.publicado, true),
            sql`${recursosLegais.tags} && ${tags}`
          )
        )
        .orderBy(desc(recursosLegais.relevancia));
      return recursos;
    } catch (error) {
      console.error(`Erro ao buscar recursos pelas tags:`, error);
      return [];
    }
  }

  async getRecursosByAreaDireito(areaDireito: string): Promise<RecursoLegal[]> {
    try {
      const recursos = await db
        .select()
        .from(recursosLegais)
        .where(
          and(
            eq(recursosLegais.publicado, true),
            sql`${recursosLegais.areas_direito} @> ARRAY[${areaDireito}]`
          )
        )
        .orderBy(desc(recursosLegais.relevancia));
      return recursos;
    } catch (error) {
      console.error(`Erro ao buscar recursos pela área de direito ${areaDireito}:`, error);
      return [];
    }
  }

  async pesquisarRecursosLegais(termo: string): Promise<RecursoLegal[]> {
    if (!termo) return [];
    
    // Remover espaços extras e converter para minúsculas
    const termoNormalizado = termo.trim().toLowerCase();
    
    // Registrar o termo de busca para análise de tendências
    try {
      const [existingTerm] = await db
        .select()
        .from(termosBusca)
        .where(eq(termosBusca.termo, termoNormalizado));
      
      if (existingTerm) {
        await db
          .update(termosBusca)
          .set({ 
            frequencia: existingTerm.frequencia + 1,
            atualizado_em: new Date()
          })
          .where(eq(termosBusca.id, existingTerm.id));
      } else {
        await db
          .insert(termosBusca)
          .values({
            termo: termoNormalizado,
            frequencia: 1
          });
      }
    } catch (error) {
      console.error("Erro ao registrar termo de busca:", error);
    }
    
    try {
      // Pesquisa usando FTS (Full Text Search) se disponível, caso contrário, ILIKE
      const recursos = await db
        .select()
        .from(recursosLegais)
        .where(
          and(
            eq(recursosLegais.publicado, true),
            or(
              sql`${recursosLegais.titulo} ILIKE ${`%${termoNormalizado}%`}`,
              sql`${recursosLegais.descricao} ILIKE ${`%${termoNormalizado}%`}`,
              sql`${recursosLegais.conteudo} ILIKE ${`%${termoNormalizado}%`}`,
              sql`${recursosLegais.termo_busca} ILIKE ${`%${termoNormalizado}%`}`
            )
          )
        )
        .orderBy(desc(recursosLegais.relevancia));
      return recursos;
    } catch (error) {
      console.error("Erro ao pesquisar recursos legais:", error);
      return [];
    }
  }

  async incrementarVisualizacaoRecurso(id: number): Promise<void> {
    try {
      await db
        .update(recursosLegais)
        .set({ 
          visualizacoes: sql`${recursosLegais.visualizacoes} + 1` 
        })
        .where(eq(recursosLegais.id, id));
    } catch (error) {
      console.error(`Erro ao incrementar visualização do recurso ID ${id}:`, error);
    }
  }

  // Métodos para Recomendações
  async getRecomendacoesUsuario(usuarioId: number, limit: number = 20, offset: number = 0): Promise<RecursoRecomendado[]> {
    try {
      const recomendacoes = await db
        .select()
        .from(recursosRecomendados)
        .where(eq(recursosRecomendados.usuario_id, usuarioId))
        .orderBy(desc(recursosRecomendados.recomendado_em))
        .limit(limit)
        .offset(offset);
      return recomendacoes;
    } catch (error) {
      console.error(`Erro ao buscar recomendações para o usuário ID ${usuarioId}:`, error);
      return [];
    }
  }

  async getRecomendacoesNaoVistas(usuarioId: number): Promise<RecursoRecomendado[]> {
    try {
      const recomendacoes = await db
        .select()
        .from(recursosRecomendados)
        .where(
          and(
            eq(recursosRecomendados.usuario_id, usuarioId),
            eq(recursosRecomendados.visualizado, false)
          )
        )
        .orderBy(desc(recursosRecomendados.recomendado_em));
      return recomendacoes;
    } catch (error) {
      console.error(`Erro ao buscar recomendações não vistas para o usuário ID ${usuarioId}:`, error);
      return [];
    }
  }

  async criarRecomendacao(
    usuarioId: number, 
    recursoId: number, 
    contexto?: string, 
    conversaId?: number,
    processoId?: number
  ): Promise<RecursoRecomendado> {
    try {
      const [recomendacao] = await db
        .insert(recursosRecomendados)
        .values({
          usuario_id: usuarioId,
          recurso_id: recursoId,
          contexto,
          conversa_id: conversaId,
          processo_id: processoId,
          relevancia: 5 // Valor padrão de relevância
        })
        .returning();
      return recomendacao;
    } catch (error) {
      console.error("Erro ao criar recomendação:", error);
      throw new Error("Não foi possível criar a recomendação");
    }
  }

  async marcarRecomendacaoComoVisualizada(id: number): Promise<RecursoRecomendado | undefined> {
    try {
      const [recomendacao] = await db
        .update(recursosRecomendados)
        .set({ visualizado: true })
        .where(eq(recursosRecomendados.id, id))
        .returning();
      return recomendacao;
    } catch (error) {
      console.error(`Erro ao marcar recomendação ID ${id} como visualizada:`, error);
      return undefined;
    }
  }

  // Métodos para o Fluxograma Interativo de Recomendação
  
  // Obter lista de fluxogramas
  async getFluxogramas(limit: number = 20, offset: number = 0): Promise<FluxogramaRecurso[]> {
    try {
      const fluxogramas = await db
        .select()
        .from(fluxogramaRecursos)
        .where(eq(fluxogramaRecursos.ativo, true))
        .orderBy(desc(fluxogramaRecursos.criado_em))
        .limit(limit)
        .offset(offset);
      
      return fluxogramas;
    } catch (error) {
      console.error("Erro ao buscar fluxogramas:", error);
      return [];
    }
  }
  
  // Obter um fluxograma específico
  async getFluxograma(id: number): Promise<FluxogramaRecurso | undefined> {
    try {
      const [fluxograma] = await db
        .select()
        .from(fluxogramaRecursos)
        .where(eq(fluxogramaRecursos.id, id))
        .limit(1);
      
      return fluxograma;
    } catch (error) {
      console.error(`Erro ao buscar fluxograma ID ${id}:`, error);
      return undefined;
    }
  }
  
  // Criar um novo fluxograma
  async criarFluxograma(dados: InsertFluxograma): Promise<FluxogramaRecurso | undefined> {
    try {
      const [fluxograma] = await db
        .insert(fluxogramaRecursos)
        .values({
          ...dados,
          criado_em: new Date(),
        })
        .returning();
      
      return fluxograma;
    } catch (error) {
      console.error("Erro ao criar fluxograma:", error);
      return undefined;
    }
  }
  
  // Atualizar um fluxograma
  async atualizarFluxograma(id: number, dados: Partial<InsertFluxograma>): Promise<FluxogramaRecurso | undefined> {
    try {
      const [fluxograma] = await db
        .update(fluxogramaRecursos)
        .set({
          ...dados,
          atualizado_em: new Date(),
        })
        .where(eq(fluxogramaRecursos.id, id))
        .returning();
      
      return fluxograma;
    } catch (error) {
      console.error(`Erro ao atualizar fluxograma ID ${id}:`, error);
      return undefined;
    }
  }
  
  // Excluir um fluxograma
  async excluirFluxograma(id: number): Promise<boolean> {
    try {
      const result = await db
        .delete(fluxogramaRecursos)
        .where(eq(fluxogramaRecursos.id, id));
      
      return true;
    } catch (error) {
      console.error(`Erro ao excluir fluxograma ID ${id}:`, error);
      return false;
    }
  }
  
  // Obter nós de um fluxograma
  async getNosFluxograma(fluxogramaId: number): Promise<FluxogramaNos[]> {
    try {
      const nos = await db
        .select()
        .from(fluxogramaNos)
        .where(eq(fluxogramaNos.fluxograma_id, fluxogramaId))
        .orderBy(fluxogramaNos.ordem);
      
      return nos;
    } catch (error) {
      console.error(`Erro ao buscar nós do fluxograma ID ${fluxogramaId}:`, error);
      return [];
    }
  }
  
  // Obter um nó específico
  async getNoFluxograma(id: number): Promise<FluxogramaNos | undefined> {
    try {
      const [no] = await db
        .select()
        .from(fluxogramaNos)
        .where(eq(fluxogramaNos.id, id))
        .limit(1);
      
      return no;
    } catch (error) {
      console.error(`Erro ao buscar nó ID ${id}:`, error);
      return undefined;
    }
  }
  
  // Criar um nó no fluxograma
  async criarNoFluxograma(dados: InsertFluxogramaNo): Promise<FluxogramaNos | undefined> {
    try {
      const [no] = await db
        .insert(fluxogramaNos)
        .values({
          ...dados,
          criado_em: new Date(),
        })
        .returning();
      
      return no;
    } catch (error) {
      console.error("Erro ao criar nó no fluxograma:", error);
      return undefined;
    }
  }
  
  // Atualizar um nó
  async atualizarNoFluxograma(id: number, dados: Partial<InsertFluxogramaNo>): Promise<FluxogramaNos | undefined> {
    try {
      const [no] = await db
        .update(fluxogramaNos)
        .set({
          ...dados,
          atualizado_em: new Date(),
        })
        .where(eq(fluxogramaNos.id, id))
        .returning();
      
      return no;
    } catch (error) {
      console.error(`Erro ao atualizar nó ID ${id}:`, error);
      return undefined;
    }
  }
  
  // Excluir um nó
  async excluirNoFluxograma(id: number): Promise<boolean> {
    try {
      const result = await db
        .delete(fluxogramaNos)
        .where(eq(fluxogramaNos.id, id));
      
      return true;
    } catch (error) {
      console.error(`Erro ao excluir nó ID ${id}:`, error);
      return false;
    }
  }
  
  // Obter arestas de um fluxograma
  async getArestasFluxograma(fluxogramaId: number): Promise<FluxogramaAresta[]> {
    try {
      const arestas = await db
        .select()
        .from(fluxogramaArestas)
        .where(eq(fluxogramaArestas.fluxograma_id, fluxogramaId));
      
      return arestas;
    } catch (error) {
      console.error(`Erro ao buscar arestas do fluxograma ID ${fluxogramaId}:`, error);
      return [];
    }
  }
  
  // Obter uma aresta específica
  async getArestaFluxograma(id: number): Promise<FluxogramaAresta | undefined> {
    try {
      const [aresta] = await db
        .select()
        .from(fluxogramaArestas)
        .where(eq(fluxogramaArestas.id, id))
        .limit(1);
      
      return aresta;
    } catch (error) {
      console.error(`Erro ao buscar aresta ID ${id}:`, error);
      return undefined;
    }
  }
  
  // Criar uma aresta no fluxograma
  async criarArestaFluxograma(dados: InsertFluxogramaAresta): Promise<FluxogramaAresta | undefined> {
    try {
      const [aresta] = await db
        .insert(fluxogramaArestas)
        .values({
          ...dados,
          criado_em: new Date(),
        })
        .returning();
      
      return aresta;
    } catch (error) {
      console.error("Erro ao criar aresta no fluxograma:", error);
      return undefined;
    }
  }
  
  // Atualizar uma aresta
  async atualizarArestaFluxograma(id: number, dados: Partial<InsertFluxogramaAresta>): Promise<FluxogramaAresta | undefined> {
    try {
      const [aresta] = await db
        .update(fluxogramaArestas)
        .set({
          ...dados,
          atualizado_em: new Date(),
        })
        .where(eq(fluxogramaArestas.id, id))
        .returning();
      
      return aresta;
    } catch (error) {
      console.error(`Erro ao atualizar aresta ID ${id}:`, error);
      return undefined;
    }
  }
  
  // Excluir uma aresta
  async excluirArestaFluxograma(id: number): Promise<boolean> {
    try {
      const result = await db
        .delete(fluxogramaArestas)
        .where(eq(fluxogramaArestas.id, id));
      
      return true;
    } catch (error) {
      console.error(`Erro ao excluir aresta ID ${id}:`, error);
      return false;
    }
  }
  
  // Registrar uma resposta de fluxograma
  async registrarRespostaFluxograma(dados: InsertFluxogramaResposta): Promise<FluxogramaResposta | undefined> {
    try {
      const [resposta] = await db
        .insert(fluxogramaRespostas)
        .values({
          ...dados,
          criado_em: new Date(),
        })
        .returning();
      
      return resposta;
    } catch (error) {
      console.error("Erro ao registrar resposta do fluxograma:", error);
      return undefined;
    }
  }
  
  // Obter respostas de um usuário para um fluxograma
  async getRespostasUsuarioFluxograma(fluxogramaId: number, usuarioId: number): Promise<FluxogramaResposta[]> {
    try {
      const respostas = await db
        .select()
        .from(fluxogramaRespostas)
        .where(
          and(
            eq(fluxogramaRespostas.fluxograma_id, fluxogramaId),
            eq(fluxogramaRespostas.usuario_id, usuarioId)
          )
        )
        .orderBy(desc(fluxogramaRespostas.criado_em));
      
      return respostas;
    } catch (error) {
      console.error(`Erro ao buscar respostas do usuário ID ${usuarioId} para o fluxograma ID ${fluxogramaId}:`, error);
      return [];
    }
  }
  
  // Obter fluxograma completo com nós e arestas
  async getFluxogramaCompleto(id: number): Promise<{ fluxograma: FluxogramaRecurso, nos: FluxogramaNos[], arestas: FluxogramaAresta[] } | undefined> {
    try {
      const fluxograma = await this.getFluxograma(id);
      if (!fluxograma) {
        return undefined;
      }
      
      const nos = await this.getNosFluxograma(id);
      const arestas = await this.getArestasFluxograma(id);
      
      return {
        fluxograma,
        nos,
        arestas
      };
    } catch (error) {
      console.error(`Erro ao buscar fluxograma completo ID ${id}:`, error);
      return undefined;
    }
  }

  // Métodos para Recomendações baseadas em IA
  async gerarRecomendacoesPorContexto(texto: string, usuarioId: number, quantidade: number = 3): Promise<RecursoRecomendado[]> {
    try {
      // 1. Extrair palavras-chave e tópicos relevantes do texto
      const palavrasChave = this.extrairPalavrasChave(texto);
      
      // 2. Buscar recursos relacionados às palavras-chave
      let recursos = await this.getRecursosByTags(palavrasChave);
      
      // 3. Se não encontrar recursos suficientes, tentar busca geral
      if (recursos.length < quantidade) {
        // Usar a primeira frase ou parte do texto para busca
        const termoBusca = texto.split('.')[0] || texto.substring(0, 100);
        const recursosAdicionais = await this.pesquisarRecursosLegais(termoBusca);
        
        // Adicionar apenas recursos que ainda não estão na lista
        const idsAtuais = new Set(recursos.map(r => r.id));
        for (const recurso of recursosAdicionais) {
          if (!idsAtuais.has(recurso.id)) {
            recursos.push(recurso);
            idsAtuais.add(recurso.id);
            if (recursos.length >= quantidade) break;
          }
        }
      }
      
      // 4. Limitar à quantidade solicitada
      recursos = recursos.slice(0, quantidade);
      
      // 5. Criar recomendações para cada recurso encontrado
      const recomendacoes: RecursoRecomendado[] = [];
      for (const recurso of recursos) {
        try {
          const recomendacao = await this.criarRecomendacao(
            usuarioId,
            recurso.id,
            `Recomendado com base no texto: "${texto.substring(0, 100)}..."`
          );
          recomendacoes.push(recomendacao);
        } catch (error) {
          console.error(`Erro ao criar recomendação para o recurso ID ${recurso.id}:`, error);
        }
      }
      
      return recomendacoes;
    } catch (error) {
      console.error("Erro ao gerar recomendações por contexto:", error);
      return [];
    }
  }

  async gerarRecomendacoesPorConversa(conversaId: number, quantidade: number = 3): Promise<RecursoRecomendado[]> {
    try {
      // 1. Buscar a conversa
      const [conversa] = await db
        .select()
        .from(conversasIA)
        .where(eq(conversasIA.id, conversaId));
      
      if (!conversa) {
        throw new Error(`Conversa ID ${conversaId} não encontrada`);
      }
      
      // 2. Extrair texto relevante da conversa
      const textoRelevante = `${conversa.pergunta} ${conversa.resposta}`;
      
      // 3. Usar as tags da conversa se disponíveis, ou extrair palavras-chave
      let palavrasChave: string[] = [];
      if (conversa.tags && conversa.tags.length > 0) {
        palavrasChave = conversa.tags;
      } else {
        palavrasChave = this.extrairPalavrasChave(textoRelevante);
      }
      
      // 4. Se tiver área de direito, adicionar aos critérios de busca
      let recursos: RecursoLegal[] = [];
      if (conversa.area_direito) {
        recursos = await this.getRecursosByAreaDireito(conversa.area_direito);
      }
      
      // 5. Se não encontrar recursos suficientes, buscar pelas tags/palavras-chave
      if (recursos.length < quantidade && palavrasChave.length > 0) {
        const recursosAdicionais = await this.getRecursosByTags(palavrasChave);
        
        // Adicionar apenas recursos que ainda não estão na lista
        const idsAtuais = new Set(recursos.map(r => r.id));
        for (const recurso of recursosAdicionais) {
          if (!idsAtuais.has(recurso.id)) {
            recursos.push(recurso);
            idsAtuais.add(recurso.id);
            if (recursos.length >= quantidade) break;
          }
        }
      }
      
      // 6. Se ainda não encontrar recursos suficientes, fazer busca geral
      if (recursos.length < quantidade) {
        const termoBusca = textoRelevante.substring(0, 100);
        const recursosAdicionais = await this.pesquisarRecursosLegais(termoBusca);
        
        // Adicionar apenas recursos que ainda não estão na lista
        const idsAtuais = new Set(recursos.map(r => r.id));
        for (const recurso of recursosAdicionais) {
          if (!idsAtuais.has(recurso.id)) {
            recursos.push(recurso);
            idsAtuais.add(recurso.id);
            if (recursos.length >= quantidade) break;
          }
        }
      }
      
      // 7. Limitar à quantidade solicitada
      recursos = recursos.slice(0, quantidade);
      
      // 8. Criar recomendações para cada recurso encontrado
      const recomendacoes: RecursoRecomendado[] = [];
      
      // Verificar se a conversa tem usuário associado
      if (!conversa.usuario_id) {
        return [];
      }
      
      for (const recurso of recursos) {
        try {
          const recomendacao = await this.criarRecomendacao(
            conversa.usuario_id,
            recurso.id,
            `Recomendado com base na conversa ID ${conversaId}`,
            conversaId
          );
          recomendacoes.push(recomendacao);
        } catch (error) {
          console.error(`Erro ao criar recomendação para o recurso ID ${recurso.id}:`, error);
        }
      }
      
      return recomendacoes;
    } catch (error) {
      console.error(`Erro ao gerar recomendações para a conversa ID ${conversaId}:`, error);
      return [];
    }
  }

  async gerarRecomendacoesPorProcesso(processoId: number, quantidade: number = 3): Promise<RecursoRecomendado[]> {
    try {
      // 1. Buscar o processo
      const processo = await this.getProcesso(processoId);
      
      if (!processo) {
        throw new Error(`Processo ID ${processoId} não encontrado`);
      }
      
      // 2. Buscar IDs de referências relacionadas ao processo
      const [dadosGrupoAcao] = await db
        .select({ nome: grupoAcao.nome })
        .from(grupoAcao)
        .where(eq(grupoAcao.id, processo.grupo_acao_id || 0))
        .limit(1);

      const [dadosEspecie] = await db
        .select({ nome: especie.nome })
        .from(especie)
        .where(eq(especie.id, processo.especie_id || 0))
        .limit(1);

      const [dadosTipoAcao] = await db
        .select({ nome: tipoAcao.nome })
        .from(tipoAcao)
        .where(eq(tipoAcao.id, processo.tipo_acao_id || 0))
        .limit(1);

      const [dadosFase] = await db
        .select({ nome: fase.nome })
        .from(fase)
        .where(eq(fase.id, processo.fase_id || 0))
        .limit(1);

      const [dadosEtapa] = await db
        .select({ nome: etapa.nome })
        .from(etapa)
        .where(eq(etapa.id, processo.etapa_id || 0))
        .limit(1);
      
      // 3. Extrair elementos relevantes do processo para busca
      const frasesBusca: string[] = [];
      
      // Adicionar elementos do processo que são relevantes para busca
      if (dadosGrupoAcao?.nome) frasesBusca.push(`grupo de ação ${dadosGrupoAcao.nome}`);
      if (dadosEspecie?.nome) frasesBusca.push(`espécie ${dadosEspecie.nome}`);
      if (dadosTipoAcao?.nome) frasesBusca.push(`tipo de ação ${dadosTipoAcao.nome}`);
      if (dadosFase?.nome) frasesBusca.push(`fase ${dadosFase.nome}`);
      if (dadosEtapa?.nome) frasesBusca.push(`etapa ${dadosEtapa.nome}`);
      
      // Se não houver frases específicas, usar dados básicos do processo
      if (frasesBusca.length === 0) {
        if (processo.numero_cnj) frasesBusca.push(`processo ${processo.numero_cnj}`);
        if (processo.descricao) frasesBusca.push(processo.descricao);
      }
      
      // 4. Buscar recursos relacionados às frases extraídas
      let recursos: RecursoLegal[] = [];
      
      for (const frase of frasesBusca) {
        const recursosEncontrados = await this.pesquisarRecursosLegais(frase);
        
        // Adicionar apenas recursos que ainda não estão na lista
        const idsAtuais = new Set(recursos.map(r => r.id));
        for (const recurso of recursosEncontrados) {
          if (!idsAtuais.has(recurso.id)) {
            recursos.push(recurso);
            idsAtuais.add(recurso.id);
            if (recursos.length >= quantidade * 2) break; // Buscar mais para depois ordenar por relevância
          }
        }
      }
      
      // 5. Ordenar recursos por relevância e limitar à quantidade solicitada
      recursos.sort((a, b) => (b.relevancia || 0) - (a.relevancia || 0));
      recursos = recursos.slice(0, quantidade);
      
      // 6. Criar recomendações para cada recurso encontrado
      const recomendacoes: RecursoRecomendado[] = [];
      
      // Verificar se o processo tem advogado associado
      if (!processo.advogado_responsavel_id) {
        // Se não tiver, usar o primeiro administrador
        const [admin] = await db
          .select()
          .from(users)
          .where(eq(users.papel, 'administrador'))
          .limit(1);
          
        if (!admin) {
          return [];
        }
        
        for (const recurso of recursos) {
          try {
            const recomendacao = await this.criarRecomendacao(
              admin.id,
              recurso.id,
              `Recomendado com base no processo judicial ${processo.numero_cnj || processoId}`,
              undefined,
              processoId
            );
            recomendacoes.push(recomendacao);
          } catch (error) {
            console.error(`Erro ao criar recomendação para o recurso ID ${recurso.id}:`, error);
          }
        }
      } else {
        // Se tiver advogado responsável, usar ele
        for (const recurso of recursos) {
          try {
            const recomendacao = await this.criarRecomendacao(
              processo.advogado_responsavel_id,
              recurso.id,
              `Recomendado com base no processo judicial ${processo.numero_cnj || processoId}`,
              undefined,
              processoId
            );
            recomendacoes.push(recomendacao);
          } catch (error) {
            console.error(`Erro ao criar recomendação para o recurso ID ${recurso.id}:`, error);
          }
        }
      }
      
      return recomendacoes;
    } catch (error) {
      console.error(`Erro ao gerar recomendações para o processo ID ${processoId}:`, error);
      return [];
    }
  }

  // Método auxiliar para extrair palavras-chave de um texto
  private extrairPalavrasChave(texto: string): string[] {
    if (!texto) return [];
    
    // Lista de palavras a ignorar (stopwords em português)
    const stopwords = new Set([
      "a", "ao", "aos", "aquela", "aquelas", "aquele", "aqueles", "aquilo", "as", "até", "com", "como",
      "da", "das", "de", "dela", "delas", "dele", "deles", "depois", "do", "dos", "e", "ela", "elas",
      "ele", "eles", "em", "entre", "era", "eram", "éramos", "essa", "essas", "esse", "esses", "esta",
      "estas", "este", "estes", "eu", "foi", "fomos", "for", "foram", "forem", "fui", "há", "isso",
      "isto", "já", "lhe", "lhes", "mais", "mas", "me", "mesmo", "meu", "meus", "minha", "minhas",
      "na", "nas", "nem", "no", "nos", "nós", "nossa", "nossas", "nosso", "nossos", "num", "numa",
      "o", "os", "ou", "para", "pela", "pelas", "pelo", "pelos", "por", "qual", "quando", "que",
      "quem", "são", "se", "seja", "sejam", "sejamos", "sem", "será", "serão", "serei", "seremos",
      "seria", "seriam", "seríamos", "seu", "seus", "só", "somos", "sou", "sua", "suas", "também",
      "te", "tem", "tém", "temos", "tenho", "ter", "teu", "teus", "teve", "tinha", "tinham",
      "tínhamos", "tiver", "tiverem", "tivermos", "tu", "tua", "tuas", "um", "uma", "você", "vocês", "vos"
    ]);
    
    // Normalizar o texto: converter para minúsculas, remover pontuação
    const textoNormalizado = texto.toLowerCase()
      .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, " ")
      .replace(/\s{2,}/g, " ")
      .trim();
    
    // Tokenizar o texto
    const palavras = textoNormalizado.split(" ");
    
    // Filtrar stopwords e palavras muito curtas
    const palavrasFiltradas = palavras.filter(palavra => 
      palavra.length > 3 && !stopwords.has(palavra)
    );
    
    // Contar frequência das palavras
    const contagem: Record<string, number> = {};
    palavrasFiltradas.forEach(palavra => {
      contagem[palavra] = (contagem[palavra] || 0) + 1;
    });
    
    // Ordenar por frequência e pegar as mais comuns
    const palavrasChave = Object.entries(contagem)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([palavra]) => palavra);
    
    return palavrasChave;
  }
  
  //==============================
  // Implementação de métodos para Tarefas
  //==============================
  
  // Tarefas
  async createTarefa(tarefa: InsertTarefa): Promise<Tarefa> {
    try {
      const [novaTarefa] = await db.insert(tarefas).values(tarefa).returning();
      return novaTarefa;
    } catch (error) {
      console.error("Erro ao criar tarefa:", error);
      throw error;
    }
  }
  
  async getTarefa(id: number): Promise<Tarefa | undefined> {
    try {
      const [tarefa] = await db.select().from(tarefas).where(eq(tarefas.id, id));
      return tarefa;
    } catch (error) {
      console.error("Erro ao buscar tarefa:", error);
      return undefined;
    }
  }
  
  async updateTarefa(id: number, tarefaData: Partial<Tarefa>): Promise<Tarefa | undefined> {
    try {
      const [tarefaAtualizada] = await db
        .update(tarefas)
        .set({
          ...tarefaData,
          atualizado_em: new Date()
        })
        .where(eq(tarefas.id, id))
        .returning();
      return tarefaAtualizada;
    } catch (error) {
      console.error("Erro ao atualizar tarefa:", error);
      return undefined;
    }
  }
  
  async deleteTarefa(id: number): Promise<boolean> {
    try {
      // Primeiro, exclui as descrições e atribuições associadas
      await db.delete(descricoesTarefas).where(eq(descricoesTarefas.tarefa_id, id));
      await db.delete(atribuicoesTarefas).where(eq(atribuicoesTarefas.tarefa_id, id));
      
      // Em seguida, exclui a tarefa
      await db.delete(tarefas).where(eq(tarefas.id, id));
      return true;
    } catch (error) {
      console.error("Erro ao excluir tarefa:", error);
      return false;
    }
  }
  
  async getTarefasByStatus(status: string): Promise<Tarefa[]> {
    try {
      return await db.select().from(tarefas).where(eq(tarefas.status, status));
    } catch (error) {
      console.error("Erro ao buscar tarefas por status:", error);
      return [];
    }
  }
  
  async getTarefasByTipo(tipo: string): Promise<Tarefa[]> {
    try {
      return await db.select().from(tarefas).where(eq(tarefas.tipo_tarefa, tipo));
    } catch (error) {
      console.error("Erro ao buscar tarefas por tipo:", error);
      return [];
    }
  }
  
  async getTarefasByUsuario(usuarioId: number): Promise<Tarefa[]> {
    try {
      // Buscar tarefas onde o usuário é responsável (via tabela de atribuições)
      const atribuicoes = await db
        .select({ tarefa_id: atribuicoesTarefas.tarefa_id })
        .from(atribuicoesTarefas)
        .where(eq(atribuicoesTarefas.usuario_id, usuarioId));
        
      if (atribuicoes.length === 0) {
        return [];
      }
      
      const tarefaIds = atribuicoes.map(a => a.tarefa_id);
      return await db
        .select()
        .from(tarefas)
        .where(
          or(
            // Tarefas onde o usuário é responsável via atribuições
            sql`${tarefas.id} IN (${tarefaIds.join(',')})`,
            // Ou tarefas criadas pelo usuário
            eq(tarefas.criado_por, usuarioId)
          )
        );
    } catch (error) {
      console.error("Erro ao buscar tarefas por usuário:", error);
      return [];
    }
  }
  
  async getTarefasAtrasadas(): Promise<Tarefa[]> {
    try {
      const hoje = new Date();
      hoje.setHours(0, 0, 0, 0); // Início do dia hoje
      
      // Buscar tarefas com data limite anterior a hoje
      return await db
        .select()
        .from(tarefas)
        .where(
          sql`${tarefas.data_limite} < ${hoje.toISOString().split('T')[0]}`
        )
        .orderBy(tarefas.data_limite);
    } catch (error) {
      console.error("Erro ao buscar tarefas atrasadas:", error);
      return [];
    }
  }
  
  // Descrições de Tarefas
  async addDescricaoTarefa(descricao: InsertDescricaoTarefa): Promise<DescricaoTarefa> {
    try {
      const [novaDescricao] = await db.insert(descricoesTarefas).values(descricao).returning();
      return novaDescricao;
    } catch (error) {
      console.error("Erro ao adicionar descrição a tarefa:", error);
      throw error;
    }
  }
  
  async getDescricoesByTarefa(tarefaId: number): Promise<DescricaoTarefa[]> {
    try {
      return await db
        .select()
        .from(descricoesTarefas)
        .where(eq(descricoesTarefas.tarefa_id, tarefaId));
    } catch (error) {
      console.error("Erro ao buscar descrições da tarefa:", error);
      return [];
    }
  }
  
  async updateDescricaoTarefa(id: number, descricaoData: Partial<DescricaoTarefa>): Promise<DescricaoTarefa | undefined> {
    try {
      const [descricaoAtualizada] = await db
        .update(descricoesTarefas)
        .set(descricaoData)
        .where(eq(descricoesTarefas.id, id))
        .returning();
      return descricaoAtualizada;
    } catch (error) {
      console.error("Erro ao atualizar descrição de tarefa:", error);
      return undefined;
    }
  }
  
  async deleteDescricaoTarefa(id: number): Promise<boolean> {
    try {
      await db.delete(descricoesTarefas).where(eq(descricoesTarefas.id, id));
      return true;
    } catch (error) {
      console.error("Erro ao excluir descrição de tarefa:", error);
      return false;
    }
  }
  
  // Atribuições de Tarefas
  async atribuirTarefa(atribuicao: InsertAtribuicaoTarefa): Promise<AtribuicaoTarefa> {
    try {
      const [novaAtribuicao] = await db.insert(atribuicoesTarefas).values(atribuicao).returning();
      return novaAtribuicao;
    } catch (error) {
      console.error("Erro ao atribuir tarefa:", error);
      throw error;
    }
  }
  
  async getAtribuicoesByTarefa(tarefaId: number): Promise<AtribuicaoTarefa[]> {
    try {
      return await db
        .select()
        .from(atribuicoesTarefas)
        .where(eq(atribuicoesTarefas.tarefa_id, tarefaId));
    } catch (error) {
      console.error("Erro ao buscar atribuições da tarefa:", error);
      return [];
    }
  }
  
  async getAtribuicoesByUsuario(usuarioId: number): Promise<AtribuicaoTarefa[]> {
    try {
      return await db
        .select()
        .from(atribuicoesTarefas)
        .where(eq(atribuicoesTarefas.usuario_id, usuarioId));
    } catch (error) {
      console.error("Erro ao buscar atribuições do usuário:", error);
      return [];
    }
  }
  
  async finalizarTarefa(atribuicaoId: number): Promise<AtribuicaoTarefa | undefined> {
    try {
      const [atribuicaoAtualizada] = await db
        .update(atribuicoesTarefas)
        .set({ 
          finalizada: true,
          data_finalizacao: new Date(),
          atualizado_em: new Date()
        })
        .where(eq(atribuicoesTarefas.id, atribuicaoId))
        .returning();
      return atribuicaoAtualizada;
    } catch (error) {
      console.error("Erro ao finalizar tarefa:", error);
      return undefined;
    }
  }
}

export const storage = new DatabaseStorage();
