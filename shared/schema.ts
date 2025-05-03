import { 
  pgTable, 
  text, 
  serial, 
  integer, 
  boolean, 
  decimal, 
  date, 
  pgEnum,
  varchar,
  uniqueIndex,
  timestamp,
  time,
  json,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Users table for authentication
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  nome_completo: text("nome_completo").notNull(),
  email: text("email").notNull().unique(),
  papel: text("papel").default("usuario").notNull(),
  ativo: boolean("ativo").default(true).notNull(),
  ultima_atualizacao: timestamp("ultima_atualizacao").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  nome_completo: true,
  email: true,
  papel: true,
  ativo: true,
});

// Tabela de permissões de usuários
export const permissoesUsuario = pgTable("permissoes_usuario", {
  id: serial("id").primaryKey(),
  usuario_id: integer("usuario_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  recurso: text("recurso").notNull(), // Nome do recurso ou funcionalidade
  permitido: boolean("permitido").default(true).notNull(),
  criado_em: timestamp("criado_em").defaultNow(),
  atualizado_em: timestamp("atualizado_em").defaultNow(),
});

export const permissoesUsuarioRelations = relations(permissoesUsuario, ({ one }) => ({
  usuario: one(users, {
    fields: [permissoesUsuario.usuario_id],
    references: [users.id],
  }),
}));

export const insertPermissaoSchema = createInsertSchema(permissoesUsuario).pick({
  usuario_id: true,
  recurso: true,
  permitido: true,
});

// Enums são criados diretamente nas tabelas

// Supporting tables
export const estadoCivil = pgTable("estado_civil_tab", {
  id: serial("id").primaryKey(),
  nome: varchar("nome", { length: 50 }).notNull(),
});

export const sexo = pgTable("sexo_tab", {
  id: serial("id").primaryKey(),
  nome: varchar("nome", { length: 50 }).notNull(),
});

export const origemCliente = pgTable("origem_cliente_tab", {
  id: serial("id").primaryKey(),
  nome: varchar("nome", { length: 50 }).notNull(),
});

export const parceiros = pgTable("parceiros", {
  id: serial("id").primaryKey(),
  nome: varchar("nome", { length: 100 }).notNull(),
});

export const destino = pgTable("destino", {
  id: serial("id").primaryKey(),
  nome: varchar("nome", { length: 50 }).notNull(),
});

export const grupoAcao = pgTable("grupo_acao", {
  id: serial("id").primaryKey(),
  nome: varchar("nome", { length: 50 }).notNull(),
});

export const especie = pgTable("especie", {
  id: serial("id").primaryKey(),
  nome: varchar("nome", { length: 100 }).notNull(),
  grupo_acao_id: integer("grupo_acao_id").references(() => grupoAcao.id),
});

export const especieDetalhada = pgTable("especie_detalhada", {
  id: serial("id").primaryKey(),
  nome: varchar("nome", { length: 255 }).notNull(),
  especie_id: integer("especie_id").references(() => especie.id),
});

export const escritorio = pgTable("escritorio", {
  id: serial("id").primaryKey(),
  nome: varchar("nome", { length: 50 }).notNull(),
});

export const tipoAcao = pgTable("tipo_acao", {
  id: serial("id").primaryKey(),
  nome: varchar("nome", { length: 100 }).notNull(),
});

export const fase = pgTable("fase", {
  id: serial("id").primaryKey(),
  nome: varchar("nome", { length: 100 }).notNull(),
});

export const etapa = pgTable("etapa", {
  id: serial("id").primaryKey(),
  nome: varchar("nome", { length: 100 }).notNull(),
});

export const tipoAndamento = pgTable("tipo_andamento", {
  id: serial("id").primaryKey(),
  nome: varchar("nome", { length: 100 }).notNull(),
});

export const andamentoProcesso = pgTable("andamento_processo", {
  id: serial("id").primaryKey(),
  processo_id: integer("processo_id").notNull().references(() => processos.id, { onDelete: "cascade" }),
  data: timestamp("data").notNull().defaultNow(),
  tipo_andamento_id: integer("tipo_andamento_id").references(() => tipoAndamento.id),
  descricao: text("descricao").notNull(),
  etapa_id: integer("etapa_id").references(() => etapa.id),
  data_prazo: timestamp("data_prazo"),
  responsavel: varchar("responsavel", { length: 100 }),
  status: varchar("status", { length: 50 }).default("Pendente"),
  arquivos: text("arquivos"), // URLs para arquivos relacionados
  observacoes: text("observacoes"),
  criado_por: integer("criado_por").references(() => users.id),
  criado_em: timestamp("criado_em").notNull().defaultNow(),
  atualizado_em: timestamp("atualizado_em"),
});

export const tipoPagamento = pgTable("tipo_pagamento", {
  id: serial("id").primaryKey(),
  nome: varchar("nome", { length: 100 }).notNull(),
});

export const formaPagamento = pgTable("forma_pagamento", {
  id: serial("id").primaryKey(),
  nome: varchar("nome", { length: 100 }).notNull(),
});

export const opcaoPagamento = pgTable("opcao_pagamento", {
  id: serial("id").primaryKey(),
  nome: varchar("nome", { length: 100 }).notNull(),
});

export const numeroParcelas = pgTable("numero_parcelas", {
  id: serial("id").primaryKey(),
  numero: integer("numero").notNull(),
  nome: varchar("nome", { length: 30 }).notNull(),
});

export const opcaoBancariaRecebimento = pgTable("opcao_bancaria_recebimento", {
  id: serial("id").primaryKey(),
  nome: varchar("nome", { length: 100 }).notNull(),
});

export const opcaoBancariaPagamento = pgTable("opcao_bancaria_pagamento", {
  id: serial("id").primaryKey(),
  nome: varchar("nome", { length: 100 }).notNull(),
});

// Main tables
export const clientesPF = pgTable("clientes_pf", {
  id: serial("id").primaryKey(),
  foto: text("foto"),
  cpf: varchar("cpf", { length: 11 }).notNull().unique(),
  nome_completo: varchar("nome_completo", { length: 255 }).notNull(),
  origem_id: integer("origem_id").references(() => origemCliente.id),
  parceiro_id: integer("parceiro_id").references(() => parceiros.id),
  renda: decimal("renda", { precision: 10, scale: 2 }),
  nome_mae: varchar("nome_mae", { length: 255 }),
  naturalidade: varchar("naturalidade", { length: 100 }),
  documentos: text("documentos"),
  anotacoes: text("anotacoes"),
  rg: varchar("rg", { length: 20 }),
  data_nascimento: date("data_nascimento"),
  estado_civil_id: integer("estado_civil_id").references(() => estadoCivil.id),
  profissao: varchar("profissao", { length: 100 }),
  sexo_id: integer("sexo_id").references(() => sexo.id),
  nacionalidade: varchar("nacionalidade", { length: 100 }),
  telefone_whatsapp: varchar("telefone_whatsapp", { length: 15 }),
  email: varchar("email", { length: 255 }),
  cep: varchar("cep", { length: 9 }),
  pais: varchar("pais", { length: 100 }),
  endereco: varchar("endereco", { length: 255 }),
  complemento: varchar("complemento", { length: 255 }),
  bairro: varchar("bairro", { length: 100 }),
  cidade: varchar("cidade", { length: 100 }),
  estado: varchar("estado", { length: 2 }),
  arquivado: boolean("arquivado").default(false).notNull(),
  observacoes: text("observacoes"),
});

export const clientesPJ = pgTable("clientes_pj", {
  id: serial("id").primaryKey(),
  foto: text("foto"),
  cnpj: varchar("cnpj", { length: 14 }).notNull().unique(),
  razao_social: varchar("razao_social", { length: 255 }).notNull(),
  nome_fantasia: varchar("nome_fantasia", { length: 255 }),
  nome_empresario: varchar("nome_empresario", { length: 255 }),
  cpf_empresario: varchar("cpf_empresario", { length: 11 }).unique(),
  ramo_atividade: varchar("ramo_atividade", { length: 100 }),
  origem_id: integer("origem_id").references(() => origemCliente.id),
  parceiro_id: integer("parceiro_id").references(() => parceiros.id),
  faturamento: decimal("faturamento", { precision: 10, scale: 2 }),
  data_constituicao: date("data_constituicao"),
  data_fundacao: date("data_fundacao"),
  documentos: text("documentos"),
  anotacoes: text("anotacoes"),
  inscricao_estadual: varchar("inscricao_estadual", { length: 20 }),
  inscricao_municipal: varchar("inscricao_municipal", { length: 20 }),
  telefone_whatsapp: varchar("telefone_whatsapp", { length: 15 }),
  email: varchar("email", { length: 255 }),
  cep: varchar("cep", { length: 9 }),
  pais: varchar("pais", { length: 100 }),
  endereco: varchar("endereco", { length: 255 }),
  complemento: varchar("complemento", { length: 255 }),
  bairro: varchar("bairro", { length: 100 }),
  cidade: varchar("cidade", { length: 100 }),
  estado: varchar("estado", { length: 2 }),
  arquivado: boolean("arquivado").default(false).notNull(),
  observacoes: text("observacoes"),
});

export const processos = pgTable("processos", {
  id: serial("id").primaryKey(),
  tipo_processo: text("tipo_processo", { enum: ["Processo", "Processo_Êxito", "Processo_Híbrido"] }).notNull(),
  cliente_tipo: text("cliente_tipo", { enum: ["PF", "PJ"] }).notNull(),
  cliente_id: integer("cliente_id").notNull(),
  partes_envolvidas: text("partes_envolvidas"),
  anotacoes: text("anotacoes"),
  advogado_responsavel_id: integer("advogado_responsavel_id").references(() => users.id),
  vara_tribunal: varchar("vara_tribunal", { length: 255 }),
  comarca: varchar("comarca", { length: 255 }),
  grupo_acao_id: integer("grupo_acao_id").references(() => grupoAcao.id),
  especie_id: integer("especie_id").references(() => especie.id),
  especie_detalhada_id: integer("especie_detalhada_id").references(() => especieDetalhada.id),
  escritorio_id: integer("escritorio_id").references(() => escritorio.id),
  destino_id: integer("destino_id").references(() => destino.id),
  tipo_acao_id: integer("tipo_acao_id").references(() => tipoAcao.id),
  fase_id: integer("fase_id").references(() => fase.id),
  etapa_id: integer("etapa_id").references(() => etapa.id),
  numero_cnj: varchar("numero_cnj", { length: 25 }).unique(),
  numero_protocolo: varchar("numero_protocolo", { length: 50 }),
  processo_originario: varchar("processo_originario", { length: 50 }),
  data_requerimento: date("data_requerimento"),
  documentos: text("documentos"),
  valor_causa: decimal("valor_causa", { precision: 10, scale: 2 }),
  valor_honorarios: decimal("valor_honorarios", { precision: 10, scale: 2 }),
  percentual_exito: decimal("percentual_exito", { precision: 5, scale: 2 }),
  valor_total_causa: decimal("valor_total_causa", { precision: 10, scale: 2 }),
  tipo_pagamento_id: integer("tipo_pagamento_id").references(() => tipoPagamento.id),
  forma_pagamento_id: integer("forma_pagamento_id").references(() => formaPagamento.id),
  opcao_pagamento_id: integer("opcao_pagamento_id").references(() => opcaoPagamento.id),
  numero_parcelas_id: integer("numero_parcelas_id").references(() => numeroParcelas.id),
  data_vencimento_parcela_1: date("data_vencimento_parcela_1"),
  data_pagamento_parcela_1: date("data_pagamento_parcela_1"),
  valor_parcela_1: decimal("valor_parcela_1", { precision: 10, scale: 2 }),
});

export const pagamentos = pgTable("pagamentos", {
  id: serial("id").primaryKey(),
  processo_id: integer("processo_id").references(() => processos.id),
  numero_parcela: integer("numero_parcela").notNull(),
  valor_parcela: decimal("valor_parcela", { precision: 10, scale: 2 }).notNull(),
  data_vencimento: date("data_vencimento").notNull(),
  data_pagamento: date("data_pagamento"),
  situacao: text("situacao", { enum: ["Em dia", "Próxima do Pagamento", "Vence Hoje", "Em atraso", "Super Atrasada", "Quitada"] }).notNull(),
  forma_pagamento_id: integer("forma_pagamento_id").references(() => formaPagamento.id),
  destino_id: integer("destino_id").references(() => destino.id),
  opcao_bancaria_recebimento_id: integer("opcao_bancaria_recebimento_id").references(() => opcaoBancariaRecebimento.id),
  comprovante: text("comprovante"),
  anotacoes: text("anotacoes"),
});

// Nova tabela para faturamento
export const faturamentos = pgTable("faturamentos", {
  id: serial("id").primaryKey(),
  processo_id: integer("processo_id").references(() => processos.id).notNull(),
  valor_total: decimal("valor_total", { precision: 10, scale: 2 }).notNull(),
  status: text("status", { enum: ["emdia", "parcial", "vencida", "paga"] }).notNull(),
  numero_parcelas: integer("numero_parcelas").notNull(),
  criado_em: timestamp("criado_em").defaultNow(),
  atualizado_em: timestamp("atualizado_em"),
  forma_pagamento_id: integer("forma_pagamento_id").references(() => formaPagamento.id),
  opcao_pagamento_id: integer("opcao_pagamento_id").references(() => opcaoPagamento.id),
  opcao_bancaria_recebimento_id: integer("opcao_bancaria_recebimento_id").references(() => opcaoBancariaRecebimento.id),
});

// Relation definitions
export const clientesPFRelations = relations(clientesPF, ({ many }) => ({
  processos: many(processos),
}));

export const clientesPJRelations = relations(clientesPJ, ({ many }) => ({
  processos: many(processos),
}));

export const andamentoProcessoRelations = relations(andamentoProcesso, ({ one }) => ({
  processo: one(processos, {
    fields: [andamentoProcesso.processo_id],
    references: [processos.id]
  }),
  tipoAndamento: one(tipoAndamento, {
    fields: [andamentoProcesso.tipo_andamento_id],
    references: [tipoAndamento.id]
  }),
  etapa: one(etapa, {
    fields: [andamentoProcesso.etapa_id],
    references: [etapa.id]
  }),
  criadoPor: one(users, {
    fields: [andamentoProcesso.criado_por],
    references: [users.id]
  }),
}));

export const processosRelations = relations(processos, ({ many, one }) => ({
  pagamentos: many(pagamentos),
  faturamentos: many(faturamentos),
  andamentos: many(andamentoProcesso),
  advogadoResponsavel: one(users, {
    fields: [processos.advogado_responsavel_id],
    references: [users.id]
  }),
  grupoAcao: one(grupoAcao, {
    fields: [processos.grupo_acao_id],
    references: [grupoAcao.id]
  }),
  especie: one(especie, {
    fields: [processos.especie_id],
    references: [especie.id]
  }),
  especieDetalhada: one(especieDetalhada, {
    fields: [processos.especie_detalhada_id],
    references: [especieDetalhada.id]
  }),
  escritorio: one(escritorio, {
    fields: [processos.escritorio_id],
    references: [escritorio.id]
  }),
  destino: one(destino, {
    fields: [processos.destino_id],
    references: [destino.id]
  }),
  tipoAcao: one(tipoAcao, {
    fields: [processos.tipo_acao_id],
    references: [tipoAcao.id]
  }),
  fase: one(fase, {
    fields: [processos.fase_id],
    references: [fase.id]
  }),
  etapa: one(etapa, {
    fields: [processos.etapa_id],
    references: [etapa.id]
  }),
  numeroParcelas: one(numeroParcelas, {
    fields: [processos.numero_parcelas_id],
    references: [numeroParcelas.id]
  }),
}));

export const pagamentosRelations = relations(pagamentos, ({ one }) => ({
  processo: one(processos, {
    fields: [pagamentos.processo_id],
    references: [processos.id]
  }),
  formaPagamento: one(formaPagamento, {
    fields: [pagamentos.forma_pagamento_id],
    references: [formaPagamento.id]
  }),
  destino: one(destino, {
    fields: [pagamentos.destino_id],
    references: [destino.id]
  }),
  opcaoBancariaRecebimento: one(opcaoBancariaRecebimento, {
    fields: [pagamentos.opcao_bancaria_recebimento_id],
    references: [opcaoBancariaRecebimento.id]
  }),
}));

export const faturamentosRelations = relations(faturamentos, ({ one }) => ({
  processo: one(processos, {
    fields: [faturamentos.processo_id],
    references: [processos.id]
  }),
  formaPagamento: one(formaPagamento, {
    fields: [faturamentos.forma_pagamento_id],
    references: [formaPagamento.id]
  }),
  opcaoPagamento: one(opcaoPagamento, {
    fields: [faturamentos.opcao_pagamento_id],
    references: [opcaoPagamento.id]
  }),
  opcaoBancariaRecebimento: one(opcaoBancariaRecebimento, {
    fields: [faturamentos.opcao_bancaria_recebimento_id],
    references: [opcaoBancariaRecebimento.id]
  }),
}));

// Tabelas para o sistema de comunicação interna
export const canaisComunicacao = pgTable("canais_comunicacao", {
  id: serial("id").primaryKey(),
  nome: varchar("nome", { length: 100 }).notNull(),
  descricao: text("descricao"),
  tipo: text("tipo", { enum: ["geral", "departamento", "equipe", "projeto"] }).notNull(),
  criado_por: integer("criado_por").references(() => users.id),
  criado_em: timestamp("criado_em").defaultNow(),
  atualizado_em: timestamp("atualizado_em"),
  discord_channel_id: text("discord_channel_id"),
  ativo: boolean("ativo").default(true).notNull(),
});

export const canaisComunicacaoMembros = pgTable("canais_comunicacao_membros", {
  id: serial("id").primaryKey(),
  canal_id: integer("canal_id").notNull().references(() => canaisComunicacao.id, { onDelete: "cascade" }),
  usuario_id: integer("usuario_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  papel: text("papel", { enum: ["admin", "membro"] }).default("membro").notNull(),
  notificacoes_ativas: boolean("notificacoes_ativas").default(true).notNull(),
  adicionado_em: timestamp("adicionado_em").defaultNow(),
});

export const mensagens = pgTable("mensagens", {
  id: serial("id").primaryKey(),
  canal_id: integer("canal_id").notNull().references(() => canaisComunicacao.id, { onDelete: "cascade" }),
  usuario_id: integer("usuario_id").notNull().references(() => users.id),
  conteudo: text("conteudo").notNull(),
  anexos: json("anexos"),
  enviada_em: timestamp("enviada_em").defaultNow(),
  editada_em: timestamp("editada_em"),
  discord_message_id: text("discord_message_id"),
  lida_por: json("lida_por"), // Array de IDs de usuários
  respondendo_a: integer("respondendo_a").references(() => mensagens.id),
  mentions: json("mentions"), // Array de IDs de usuários mencionados
});

export const canaisComunicacaoRelations = relations(canaisComunicacao, ({ one, many }) => ({
  criadoPor: one(users, {
    fields: [canaisComunicacao.criado_por],
    references: [users.id]
  }),
  membros: many(canaisComunicacaoMembros),
  mensagens: many(mensagens),
}));

export const canaisComunicacaoMembrosRelations = relations(canaisComunicacaoMembros, ({ one }) => ({
  canal: one(canaisComunicacao, {
    fields: [canaisComunicacaoMembros.canal_id],
    references: [canaisComunicacao.id]
  }),
  usuario: one(users, {
    fields: [canaisComunicacaoMembros.usuario_id],
    references: [users.id]
  }),
}));

export const mensagensRelations = relations(mensagens, ({ one }) => ({
  canal: one(canaisComunicacao, {
    fields: [mensagens.canal_id],
    references: [canaisComunicacao.id]
  }),
  usuario: one(users, {
    fields: [mensagens.usuario_id],
    references: [users.id]
  }),
  respondendoA: one(mensagens, {
    fields: [mensagens.respondendo_a],
    references: [mensagens.id]
  }),
}));

export const especieRelations = relations(especie, ({ one, many }) => ({
  grupoAcao: one(grupoAcao, {
    fields: [especie.grupo_acao_id],
    references: [grupoAcao.id]
  }),
  especiesDetalhadas: many(especieDetalhada)
}));

export const especieDetalhadaRelations = relations(especieDetalhada, ({ one }) => ({
  especie: one(especie, {
    fields: [especieDetalhada.especie_id],
    references: [especie.id]
  }),
}));

// Types
// Tipos de inserção para andamento
export const insertAndamentoSchema = createInsertSchema(andamentoProcesso).omit({
  id: true, 
  criado_em: true,
  atualizado_em: true
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertAndamento = z.infer<typeof insertAndamentoSchema>;
// Insert schemas para o sistema de comunicação interna
export const insertCanalSchema = createInsertSchema(canaisComunicacao).omit({
  id: true,
  criado_em: true,
  atualizado_em: true,
  discord_channel_id: true,
});

export const insertCanalMembroSchema = createInsertSchema(canaisComunicacaoMembros).omit({
  id: true,
  adicionado_em: true,
});

export const insertMensagemSchema = createInsertSchema(mensagens).omit({
  id: true,
  enviada_em: true,
  editada_em: true,
  discord_message_id: true,
  lida_por: true,
  mentions: true,
});

// Tipos exportados
export type User = typeof users.$inferSelect;
export type ClientePF = typeof clientesPF.$inferSelect;
export type ClientePJ = typeof clientesPJ.$inferSelect;
export type ProcessoBase = typeof processos.$inferSelect;
export type Canal = typeof canaisComunicacao.$inferSelect;
export type CanalMembro = typeof canaisComunicacaoMembros.$inferSelect;
export type Mensagem = typeof mensagens.$inferSelect;

// Tipos de inserção
export type InsertCanal = z.infer<typeof insertCanalSchema>;
export type InsertCanalMembro = z.infer<typeof insertCanalMembroSchema>;
export type InsertMensagem = z.infer<typeof insertMensagemSchema>;

// Tipo Processo ampliado com propriedades dinâmicas para a UI
export type Processo = ProcessoBase & {
  cliente_nome?: string;
  advogado_responsavel?: string;
  faturamento_id?: number; // ID do faturamento associado (caso exista)
};

// Enumeração para status de tarefa
export const statusTarefaEnum = pgEnum('status_tarefa', [
  'super_urgente',
  'urgente', 
  'moderado', 
  'leve',
  'tarefa_finalizada'
]);

// Enumeração para o tipo de tarefa
export const tipoTarefaEnum = pgEnum('tipo_tarefa', [
  'individual',
  'equipe'
]);

// Tabela de tarefas
export const tarefas = pgTable("tarefas", {
  id: serial("id").primaryKey(),
  titulo: text("titulo").notNull(),
  tipo_tarefa: tipoTarefaEnum("tipo_tarefa").notNull(),
  status: statusTarefaEnum("status").notNull(),
  processo_id: integer("processo_id").references(() => processos.id),
  data_inicio: date("data_inicio").notNull(),
  data_limite: date("data_limite").notNull(),
  observacoes: text("observacoes"),
  criado_por: integer("criado_por").references(() => users.id).notNull(),
  criado_em: timestamp("criado_em").defaultNow(),
  atualizado_em: timestamp("atualizado_em").defaultNow(),
});

// Tabela de descrições de tarefas (permite várias descrições por tarefa)
export const descricoesTarefas = pgTable("descricoes_tarefas", {
  id: serial("id").primaryKey(),
  tarefa_id: integer("tarefa_id").notNull().references(() => tarefas.id, { onDelete: 'cascade' }),
  descricao: text("descricao").notNull(),
  criado_em: timestamp("criado_em").defaultNow(),
});

// Tabela de atribuições de tarefas (relaciona tarefas com usuários)
export const atribuicoesTarefas = pgTable("atribuicoes_tarefas", {
  id: serial("id").primaryKey(),
  tarefa_id: integer("tarefa_id").notNull().references(() => tarefas.id, { onDelete: 'cascade' }),
  usuario_id: integer("usuario_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  finalizada: boolean("finalizada").default(false).notNull(),
  data_finalizacao: timestamp("data_finalizacao"),
  criado_em: timestamp("criado_em").defaultNow(),
  atualizado_em: timestamp("atualizado_em").defaultNow(),
});

// Relações para as tabelas de tarefas
export const tarefasRelations = relations(tarefas, ({ one, many }) => ({
  processo: one(processos, {
    fields: [tarefas.processo_id],
    references: [processos.id]
  }),
  criador: one(users, {
    fields: [tarefas.criado_por],
    references: [users.id]
  }),
  descricoes: many(descricoesTarefas),
  atribuicoes: many(atribuicoesTarefas)
}));

export const descricoesTarefasRelations = relations(descricoesTarefas, ({ one }) => ({
  tarefa: one(tarefas, {
    fields: [descricoesTarefas.tarefa_id],
    references: [tarefas.id]
  })
}));

export const atribuicoesTarefasRelations = relations(atribuicoesTarefas, ({ one }) => ({
  tarefa: one(tarefas, {
    fields: [atribuicoesTarefas.tarefa_id],
    references: [tarefas.id]
  }),
  usuario: one(users, {
    fields: [atribuicoesTarefas.usuario_id],
    references: [users.id]
  })
}));
// Tabela para armazenar histórico de conversas do assistente IA
export const conversasIA = pgTable("conversas_ia", {
  id: serial("id").primaryKey(),
  usuario_id: integer("usuario_id").references(() => users.id),
  pergunta: text("pergunta").notNull(),
  resposta: text("resposta").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  feedback: integer("feedback"), // 1 (positivo), 0 (neutro), -1 (negativo)
  area_direito: varchar("area_direito", { length: 100 }),
  tags: text("tags").array(),
});

// Tabelas para o Sistema de Recomendação Dinâmica de Recursos Legais
export const categoriasRecursosLegais = pgTable("categorias_recursos_legais", {
  id: serial("id").primaryKey(),
  nome: varchar("nome", { length: 100 }).notNull(),
  descricao: text("descricao"),
  ordem: integer("ordem"),
  icone: varchar("icone", { length: 50 }),
  criado_em: timestamp("criado_em").defaultNow().notNull(),
  atualizado_em: timestamp("atualizado_em"),
});

export const recursosLegais = pgTable("recursos_legais", {
  id: serial("id").primaryKey(),
  tipo: varchar("tipo", { length: 50 }).notNull(), // legislacao, jurisprudencia, modelo, artigo, etc.
  titulo: varchar("titulo", { length: 255 }).notNull(),
  descricao: text("descricao"),
  conteudo: text("conteudo"),
  url: text("url"),
  arquivo: text("arquivo"),
  publicado: boolean("publicado").default(true).notNull(),
  destacado: boolean("destacado").default(false),
  visualizacoes: integer("visualizacoes").default(0),
  categoria_id: integer("categoria_id").references(() => categoriasRecursosLegais.id),
  criado_por: integer("criado_por").references(() => users.id),
  criado_em: timestamp("criado_em").defaultNow().notNull(),
  atualizado_em: timestamp("atualizado_em"),
  tags: text("tags").array(),
  areas_direito: text("areas_direito").array(),
  termo_busca: text("termo_busca"),
  relevancia: integer("relevancia").default(0),
});

// Tabela de termos de busca (para permitir pesquisas mais relevantes)
export const termosBusca = pgTable("termos_busca", {
  id: serial("id").primaryKey(),
  termo: varchar("termo", { length: 255 }).notNull(),
  frequencia: integer("frequencia").default(1).notNull(),
  criado_em: timestamp("criado_em").defaultNow().notNull(),
  atualizado_em: timestamp("atualizado_em"),
});

// Associações entre recursos e outras entidades
export const recursosProcessos = pgTable("recursos_processos", {
  id: serial("id").primaryKey(),
  recurso_id: integer("recurso_id").notNull().references(() => recursosLegais.id, { onDelete: 'cascade' }),
  processo_id: integer("processo_id").notNull().references(() => processos.id, { onDelete: 'cascade' }),
  relevancia: integer("relevancia").default(0),
  adicionado_por: integer("adicionado_por").references(() => users.id),
  criado_em: timestamp("criado_em").defaultNow().notNull(),
});

export const recursosRecomendados = pgTable("recursos_recomendados", {
  id: serial("id").primaryKey(),
  recurso_id: integer("recurso_id").notNull().references(() => recursosLegais.id, { onDelete: 'cascade' }),
  usuario_id: integer("usuario_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  conversa_id: integer("conversa_id").references(() => conversasIA.id),
  processo_id: integer("processo_id").references(() => processos.id),
  recomendado_em: timestamp("recomendado_em").defaultNow().notNull(),
  visualizado: boolean("visualizado").default(false),
  relevancia: integer("relevancia").default(0),
  contexto: text("contexto"),
});

// Relations
export const categoriasRecursosLegaisRelations = relations(categoriasRecursosLegais, ({ many }) => ({
  recursos: many(recursosLegais),
}));

export const recursosLegaisRelations = relations(recursosLegais, ({ one, many }) => ({
  categoria: one(categoriasRecursosLegais, {
    fields: [recursosLegais.categoria_id],
    references: [categoriasRecursosLegais.id],
  }),
  criadoPor: one(users, {
    fields: [recursosLegais.criado_por],
    references: [users.id],
  }),
  processos: many(recursosProcessos),
  recomendacoes: many(recursosRecomendados),
}));

export const recursosProcessosRelations = relations(recursosProcessos, ({ one }) => ({
  recurso: one(recursosLegais, {
    fields: [recursosProcessos.recurso_id],
    references: [recursosLegais.id],
  }),
  processo: one(processos, {
    fields: [recursosProcessos.processo_id],
    references: [processos.id],
  }),
  adicionadoPor: one(users, {
    fields: [recursosProcessos.adicionado_por],
    references: [users.id],
  }),
}));

export const recursosRecomendadosRelations = relations(recursosRecomendados, ({ one }) => ({
  recurso: one(recursosLegais, {
    fields: [recursosRecomendados.recurso_id],
    references: [recursosLegais.id],
  }),
  usuario: one(users, {
    fields: [recursosRecomendados.usuario_id],
    references: [users.id],
  }),
  conversa: one(conversasIA, {
    fields: [recursosRecomendados.conversa_id],
    references: [conversasIA.id],
  }),
  processo: one(processos, {
    fields: [recursosRecomendados.processo_id],
    references: [processos.id],
  }),
}));

// Tabelas para o Fluxograma Interativo de Recomendação de Recursos Legais
export const fluxogramaRecursos = pgTable("fluxograma_recursos", {
  id: serial("id").primaryKey(),
  titulo: varchar("titulo", { length: 255 }).notNull(),
  descricao: text("descricao"),
  ativo: boolean("ativo").default(true).notNull(),
  criado_por: integer("criado_por").references(() => users.id),
  criado_em: timestamp("criado_em").defaultNow().notNull(),
  atualizado_em: timestamp("atualizado_em"),
});

export const fluxogramaNos = pgTable("fluxograma_nos", {
  id: serial("id").primaryKey(),
  fluxograma_id: integer("fluxograma_id").notNull().references(() => fluxogramaRecursos.id, { onDelete: 'cascade' }),
  titulo: varchar("titulo", { length: 255 }).notNull(),
  descricao: text("descricao"),
  tipo: varchar("tipo", { length: 50 }).notNull().default("pergunta"), // pergunta, resultado, inicio
  posicao_x: integer("posicao_x").default(0),
  posicao_y: integer("posicao_y").default(0),
  recurso_id: integer("recurso_id").references(() => recursosLegais.id),
  ordem: integer("ordem").default(0),
  icone: varchar("icone", { length: 50 }),
  cor: varchar("cor", { length: 20 }).default("#3498db"),
  criado_em: timestamp("criado_em").defaultNow().notNull(),
  atualizado_em: timestamp("atualizado_em"),
});

export const fluxogramaArestas = pgTable("fluxograma_arestas", {
  id: serial("id").primaryKey(),
  fluxograma_id: integer("fluxograma_id").notNull().references(() => fluxogramaRecursos.id, { onDelete: 'cascade' }),
  origem_id: integer("origem_id").notNull().references(() => fluxogramaNos.id, { onDelete: 'cascade' }),
  destino_id: integer("destino_id").notNull().references(() => fluxogramaNos.id, { onDelete: 'cascade' }),
  label: varchar("label", { length: 255 }),
  cor: varchar("cor", { length: 20 }).default("#666666"),
  criado_em: timestamp("criado_em").defaultNow().notNull(),
  atualizado_em: timestamp("atualizado_em"),
});

export const fluxogramaRespostas = pgTable("fluxograma_respostas", {
  id: serial("id").primaryKey(),
  fluxograma_id: integer("fluxograma_id").notNull().references(() => fluxogramaRecursos.id, { onDelete: 'cascade' }),
  usuario_id: integer("usuario_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  caminho: text("caminho").array(),
  resultado_id: integer("resultado_id").references(() => fluxogramaNos.id),
  criado_em: timestamp("criado_em").defaultNow().notNull(),
});

// Relações para as tabelas de fluxograma
export const fluxogramaRecursosRelations = relations(fluxogramaRecursos, ({ one, many }) => ({
  criador: one(users, {
    fields: [fluxogramaRecursos.criado_por],
    references: [users.id],
  }),
  nos: many(fluxogramaNos),
  arestas: many(fluxogramaArestas),
  respostas: many(fluxogramaRespostas),
}));

export const fluxogramaNosRelations = relations(fluxogramaNos, ({ one, many }) => ({
  fluxograma: one(fluxogramaRecursos, {
    fields: [fluxogramaNos.fluxograma_id],
    references: [fluxogramaRecursos.id],
  }),
  recurso: one(recursosLegais, {
    fields: [fluxogramaNos.recurso_id],
    references: [recursosLegais.id],
  }),
  arestasOriginadas: many(fluxogramaArestas, { relationName: "no_origem" }),
  arestasRecebidas: many(fluxogramaArestas, { relationName: "no_destino" }),
}));

export const fluxogramaArestasRelations = relations(fluxogramaArestas, ({ one }) => ({
  fluxograma: one(fluxogramaRecursos, {
    fields: [fluxogramaArestas.fluxograma_id],
    references: [fluxogramaRecursos.id],
  }),
  noOrigem: one(fluxogramaNos, {
    fields: [fluxogramaArestas.origem_id],
    references: [fluxogramaNos.id],
    relationName: "no_origem",
  }),
  noDestino: one(fluxogramaNos, {
    fields: [fluxogramaArestas.destino_id],
    references: [fluxogramaNos.id],
    relationName: "no_destino",
  }),
}));

export const fluxogramaRespostasRelations = relations(fluxogramaRespostas, ({ one }) => ({
  fluxograma: one(fluxogramaRecursos, {
    fields: [fluxogramaRespostas.fluxograma_id],
    references: [fluxogramaRecursos.id],
  }),
  usuario: one(users, {
    fields: [fluxogramaRespostas.usuario_id],
    references: [users.id],
  }),
  resultado: one(fluxogramaNos, {
    fields: [fluxogramaRespostas.resultado_id],
    references: [fluxogramaNos.id],
  }),
}));

// Schemas para inserção de fluxograma
export const insertFluxogramaSchema = createInsertSchema(fluxogramaRecursos).omit({
  id: true,
  criado_em: true,
  atualizado_em: true,
});

export const insertFluxogramaNoSchema = createInsertSchema(fluxogramaNos).omit({
  id: true,
  criado_em: true,
  atualizado_em: true,
});

export const insertFluxogramaArestaSchema = createInsertSchema(fluxogramaArestas).omit({
  id: true,
  criado_em: true,
  atualizado_em: true,
});

export const insertFluxogramaRespostaSchema = createInsertSchema(fluxogramaRespostas).omit({
  id: true,
  criado_em: true,
});

// Schemas para inserção de tarefas
export const insertTarefaSchema = createInsertSchema(tarefas).omit({
  id: true,
  criado_em: true,
  atualizado_em: true
});

export const insertDescricaoTarefaSchema = createInsertSchema(descricoesTarefas).omit({
  id: true,
  criado_em: true
});

export const insertAtribuicaoTarefaSchema = createInsertSchema(atribuicoesTarefas).omit({
  id: true,
  data_finalizacao: true,
  criado_em: true,
  atualizado_em: true
});

export type Pagamento = typeof pagamentos.$inferSelect;
export type Faturamento = typeof faturamentos.$inferSelect;
export type Andamento = typeof andamentoProcesso.$inferSelect;
export type TipoAndamento = typeof tipoAndamento.$inferSelect;
export type ConversaIA = typeof conversasIA.$inferSelect;
export type RecursoLegal = typeof recursosLegais.$inferSelect;
export type CategoriaRecursoLegal = typeof categoriasRecursosLegais.$inferSelect;
export type RecursoRecomendado = typeof recursosRecomendados.$inferSelect;

// Types para o Fluxograma Interativo
export type FluxogramaRecurso = typeof fluxogramaRecursos.$inferSelect;
export type FluxogramaNos = typeof fluxogramaNos.$inferSelect;
export type FluxogramaAresta = typeof fluxogramaArestas.$inferSelect;
export type FluxogramaResposta = typeof fluxogramaRespostas.$inferSelect;
export type InsertFluxograma = z.infer<typeof insertFluxogramaSchema>;
export type InsertFluxogramaNo = z.infer<typeof insertFluxogramaNoSchema>;
export type InsertFluxogramaAresta = z.infer<typeof insertFluxogramaArestaSchema>;
export type InsertFluxogramaResposta = z.infer<typeof insertFluxogramaRespostaSchema>;

// Types para as novas entidades
export type InsertTarefa = z.infer<typeof insertTarefaSchema>;
export type InsertDescricaoTarefa = z.infer<typeof insertDescricaoTarefaSchema>;
export type InsertAtribuicaoTarefa = z.infer<typeof insertAtribuicaoTarefaSchema>;
export type Tarefa = typeof tarefas.$inferSelect;
export type DescricaoTarefa = typeof descricoesTarefas.$inferSelect;
export type AtribuicaoTarefa = typeof atribuicoesTarefas.$inferSelect;

// Enums para tabelas da Agenda
export const tipoCompromissoEnum = pgEnum('tipo_compromisso', [
  'audiencia',
  'prazo',
  'reuniao',
  'evento',
]);

export const prioridadeEnum = pgEnum('prioridade_compromisso', [
  'baixa',
  'media',
  'alta',
]);

export const statusCompromissoEnum = pgEnum('status_compromisso', [
  'pendente',
  'concluido',
  'cancelado',
  'adiado',
]);

// Tabela de compromissos para a Agenda
export const compromissos = pgTable("compromissos", {
  id: serial("id").primaryKey(),
  titulo: text("titulo").notNull(),
  data: timestamp("data").notNull(),
  hora_inicio: time("hora_inicio").notNull(),
  hora_fim: time("hora_fim"),
  tipo: tipoCompromissoEnum("tipo").notNull(),
  cliente_tipo: text("cliente_tipo", { enum: ["PF", "PJ"] }),
  cliente_id: integer("cliente_id"),
  processo_id: integer("processo_id").references(() => processos.id, { onDelete: "set null" }),
  local: text("local"),
  prioridade: prioridadeEnum("prioridade").default('media').notNull(),
  notas: text("notas"),
  status: statusCompromissoEnum("status").default('pendente').notNull(),
  responsavel_id: integer("responsavel_id").references(() => users.id),
  recorrente: boolean("recorrente").default(false),
  padrao_recorrencia: text("padrao_recorrencia"), // Para eventos recorrentes (diário, semanal, mensal)
  lembrete: integer("lembrete"), // Minutos antes para lembrar
  link_reuniao: text("link_reuniao"), // Para reuniões virtuais
  participantes: text("participantes"), // IDs de usuários separados por vírgula ou JSON
  criado_por: integer("criado_por").references(() => users.id),
  criado_em: timestamp("criado_em").notNull().defaultNow(),
  atualizado_em: timestamp("atualizado_em"),
  arquivos: text("arquivos"), // URLs para arquivos relacionados, podem ser JSON
});

// Relacionamentos
export const compromissosRelations = relations(compromissos, ({ one }) => ({
  responsavel: one(users, {
    fields: [compromissos.responsavel_id],
    references: [users.id],
  }),
  criador: one(users, {
    fields: [compromissos.criado_por],
    references: [users.id],
  }),
  processo: one(processos, {
    fields: [compromissos.processo_id],
    references: [processos.id],
  }),
}));

// Schema para inserção
export const insertCompromissoSchema = createInsertSchema(compromissos).omit({
  id: true,
  criado_em: true,
  atualizado_em: true,
});

// Types para a Agenda
export type InsertCompromisso = z.infer<typeof insertCompromissoSchema>;
export type Compromisso = typeof compromissos.$inferSelect;

//==========================================
// Esquema para notificações
//==========================================

// Tabela de notificações
export const notificacoes = pgTable('notificacoes', {
  id: serial('id').primaryKey(),
  titulo: text('titulo').notNull(),
  mensagem: text('mensagem').notNull(),
  tipo: text('tipo').notNull(), // tarefa, processo, comunicacao, financeiro, documento, sistema, recomendacao
  prioridade: text('prioridade').notNull(), // baixa, media, alta, urgente
  link: text('link'),
  usuario_id: integer('usuario_id').references(() => users.id),
  contexto: json('contexto'), // { entidadeId, entidadeTipo, icone, acao }
  data_criacao: timestamp('data_criacao').notNull().defaultNow(),
  data_expiracao: timestamp('data_expiracao'),
});

// Tabela de leitura de notificações por usuário
export const notificacoesUsuarios = pgTable('notificacoes_usuarios', {
  id: serial('id').primaryKey(),
  notificacao_id: integer('notificacao_id').notNull().references(() => notificacoes.id, { onDelete: 'cascade' }),
  usuario_id: integer('usuario_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  lida: boolean('lida').notNull().default(false),
  data_leitura: timestamp('data_leitura'),
  removida: boolean('removida').default(false),
});

// Schemas para inserção
export const insertNotificacaoSchema = createInsertSchema(notificacoes).omit({
  id: true,
  data_criacao: true,
});

export const insertNotificacaoUsuarioSchema = createInsertSchema(notificacoesUsuarios).omit({
  id: true,
});

// Types para notificações
export type Notificacao = typeof notificacoes.$inferSelect;
export type InsertNotificacao = z.infer<typeof insertNotificacaoSchema>;
export type NotificacaoUsuario = typeof notificacoesUsuarios.$inferSelect;
export type InsertNotificacaoUsuario = z.infer<typeof insertNotificacaoUsuarioSchema>;

// Relações para notificações
export const notificacoesRelations = relations(notificacoes, ({ one, many }) => ({
  usuario: one(users, {
    fields: [notificacoes.usuario_id],
    references: [users.id],
  }),
  leituras: many(notificacoesUsuarios),
}));

export const notificacoesUsuariosRelations = relations(notificacoesUsuarios, ({ one }) => ({
  notificacao: one(notificacoes, {
    fields: [notificacoesUsuarios.notificacao_id],
    references: [notificacoes.id],
  }),
  usuario: one(users, {
    fields: [notificacoesUsuarios.usuario_id],
    references: [users.id],
  }),
}));
