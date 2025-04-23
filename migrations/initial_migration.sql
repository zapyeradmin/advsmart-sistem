-- Initial migration to create all tables

-- Supporting tables
CREATE TABLE IF NOT EXISTS "estado_civil_tab" (
  "id" SERIAL PRIMARY KEY,
  "nome" VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS "sexo_tab" (
  "id" SERIAL PRIMARY KEY,
  "nome" VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS "origem_cliente_tab" (
  "id" SERIAL PRIMARY KEY,
  "nome" VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS "parceiros" (
  "id" SERIAL PRIMARY KEY,
  "nome" VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS "destino" (
  "id" SERIAL PRIMARY KEY,
  "nome" VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS "grupo_acao" (
  "id" SERIAL PRIMARY KEY,
  "nome" VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS "especie" (
  "id" SERIAL PRIMARY KEY,
  "nome" VARCHAR(100) NOT NULL,
  "grupo_acao_id" INTEGER REFERENCES "grupo_acao"("id")
);

CREATE TABLE IF NOT EXISTS "escritorio" (
  "id" SERIAL PRIMARY KEY,
  "nome" VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS "tipo_acao" (
  "id" SERIAL PRIMARY KEY,
  "nome" VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS "fase" (
  "id" SERIAL PRIMARY KEY,
  "nome" VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS "etapa" (
  "id" SERIAL PRIMARY KEY,
  "nome" VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS "andamento_processo" (
  "id" SERIAL PRIMARY KEY,
  "nome" VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS "tipo_pagamento" (
  "id" SERIAL PRIMARY KEY,
  "nome" VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS "forma_pagamento" (
  "id" SERIAL PRIMARY KEY,
  "nome" VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS "opcao_pagamento" (
  "id" SERIAL PRIMARY KEY,
  "nome" VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS "opcao_bancaria_recebimento" (
  "id" SERIAL PRIMARY KEY,
  "nome" VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS "opcao_bancaria_pagamento" (
  "id" SERIAL PRIMARY KEY,
  "nome" VARCHAR(100) NOT NULL
);

-- Main tables
CREATE TABLE IF NOT EXISTS "users" (
  "id" SERIAL PRIMARY KEY,
  "username" TEXT NOT NULL UNIQUE,
  "password" TEXT NOT NULL,
  "nome_completo" TEXT NOT NULL,
  "email" TEXT NOT NULL UNIQUE,
  "papel" TEXT NOT NULL DEFAULT 'usuario'
);

CREATE TABLE IF NOT EXISTS "clientes_pf" (
  "id" SERIAL PRIMARY KEY,
  "foto" TEXT,
  "cpf" VARCHAR(11) NOT NULL UNIQUE,
  "nome_completo" VARCHAR(255) NOT NULL,
  "origem_id" INTEGER REFERENCES "origem_cliente_tab"("id"),
  "parceiro_id" INTEGER REFERENCES "parceiros"("id"),
  "renda" DECIMAL(10, 2),
  "nome_mae" VARCHAR(255),
  "naturalidade" VARCHAR(100),
  "documentos" TEXT,
  "anotacoes" TEXT,
  "rg" VARCHAR(20),
  "data_nascimento" DATE,
  "estado_civil_id" INTEGER REFERENCES "estado_civil_tab"("id"),
  "profissao" VARCHAR(100),
  "sexo_id" INTEGER REFERENCES "sexo_tab"("id"),
  "nacionalidade" VARCHAR(100),
  "telefone_whatsapp" VARCHAR(15),
  "email" VARCHAR(255),
  "cep" VARCHAR(9),
  "pais" VARCHAR(100),
  "endereco" VARCHAR(255),
  "complemento" VARCHAR(255),
  "bairro" VARCHAR(100),
  "cidade" VARCHAR(100),
  "estado" VARCHAR(2),
  "arquivado" BOOLEAN NOT NULL DEFAULT false,
  "observacoes" TEXT
);

CREATE TABLE IF NOT EXISTS "clientes_pj" (
  "id" SERIAL PRIMARY KEY,
  "foto" TEXT,
  "cnpj" VARCHAR(14) NOT NULL UNIQUE,
  "razao_social" VARCHAR(255) NOT NULL,
  "nome_fantasia" VARCHAR(255),
  "nome_empresario" VARCHAR(255),
  "cpf_empresario" VARCHAR(11) UNIQUE,
  "ramo_atividade" VARCHAR(100),
  "origem_id" INTEGER REFERENCES "origem_cliente_tab"("id"),
  "parceiro_id" INTEGER REFERENCES "parceiros"("id"),
  "faturamento" DECIMAL(10, 2),
  "data_constituicao" DATE,
  "data_fundacao" DATE,
  "documentos" TEXT,
  "anotacoes" TEXT,
  "inscricao_estadual" VARCHAR(20),
  "inscricao_municipal" VARCHAR(20),
  "telefone_whatsapp" VARCHAR(15),
  "email" VARCHAR(255),
  "cep" VARCHAR(9),
  "pais" VARCHAR(100),
  "endereco" VARCHAR(255),
  "complemento" VARCHAR(255),
  "bairro" VARCHAR(100),
  "cidade" VARCHAR(100),
  "estado" VARCHAR(2),
  "arquivado" BOOLEAN NOT NULL DEFAULT false,
  "observacoes" TEXT
);

CREATE TABLE IF NOT EXISTS "processos" (
  "id" SERIAL PRIMARY KEY,
  "tipo_processo" TEXT NOT NULL,
  "cliente_tipo" TEXT NOT NULL,
  "cliente_id" INTEGER NOT NULL,
  "partes_envolvidas" TEXT,
  "anotacoes" TEXT,
  "grupo_acao_id" INTEGER REFERENCES "grupo_acao"("id"),
  "especie_id" INTEGER REFERENCES "especie"("id"),
  "escritorio_id" INTEGER REFERENCES "escritorio"("id"),
  "destino_id" INTEGER REFERENCES "destino"("id"),
  "tipo_acao_id" INTEGER REFERENCES "tipo_acao"("id"),
  "fase_id" INTEGER REFERENCES "fase"("id"),
  "etapa_id" INTEGER REFERENCES "etapa"("id"),
  "numero_cnj" VARCHAR(25) UNIQUE,
  "numero_protocolo" VARCHAR(50),
  "processo_originario" VARCHAR(50),
  "data_requerimento" DATE,
  "documentos" TEXT,
  "valor_causa" DECIMAL(10, 2),
  "valor_honorarios" DECIMAL(10, 2),
  "percentual_exito" DECIMAL(5, 2),
  "valor_total_causa" DECIMAL(10, 2),
  "tipo_pagamento_id" INTEGER REFERENCES "tipo_pagamento"("id"),
  "forma_pagamento_id" INTEGER REFERENCES "forma_pagamento"("id"),
  "opcao_pagamento_id" INTEGER REFERENCES "opcao_pagamento"("id"),
  "data_vencimento_parcela_1" DATE,
  "data_pagamento_parcela_1" DATE
);

CREATE TABLE IF NOT EXISTS "pagamentos" (
  "id" SERIAL PRIMARY KEY,
  "processo_id" INTEGER REFERENCES "processos"("id"),
  "numero_parcela" INTEGER NOT NULL,
  "valor_parcela" DECIMAL(10, 2) NOT NULL,
  "data_vencimento" DATE NOT NULL,
  "data_pagamento" DATE,
  "situacao" TEXT NOT NULL,
  "forma_pagamento_id" INTEGER REFERENCES "forma_pagamento"("id"),
  "destino_id" INTEGER REFERENCES "destino"("id"),
  "opcao_bancaria_recebimento_id" INTEGER REFERENCES "opcao_bancaria_recebimento"("id"),
  "comprovante" TEXT,
  "anotacoes" TEXT
);

-- Session table for authentication
CREATE TABLE IF NOT EXISTS "session" (
  "sid" VARCHAR NOT NULL PRIMARY KEY,
  "sess" JSON NOT NULL,
  "expire" TIMESTAMP(6) NOT NULL
);
CREATE INDEX IF NOT EXISTS "IDX_session_expire" ON "session" ("expire");

-- Insert default data
-- Estado Civil
INSERT INTO "estado_civil_tab" ("nome") VALUES 
  ('Solteiro(a)'), 
  ('Casado(a)'), 
  ('Divorciado(a)'), 
  ('Viúvo(a)'), 
  ('União Estável')
ON CONFLICT DO NOTHING;

-- Sexo
INSERT INTO "sexo_tab" ("nome") VALUES 
  ('Masculino'), 
  ('Feminino'), 
  ('Outro')
ON CONFLICT DO NOTHING;

-- Origem Cliente
INSERT INTO "origem_cliente_tab" ("nome") VALUES 
  ('Indicação'), 
  ('Marketing Digital'), 
  ('Evento'), 
  ('Rede Social'), 
  ('Contato Direto')
ON CONFLICT DO NOTHING;

-- Escritórios
INSERT INTO "escritorio" ("nome") VALUES 
  ('Escritório Matriz'), 
  ('Escritório Filial'), 
  ('Outro')
ON CONFLICT DO NOTHING;

-- Destino
INSERT INTO "destino" ("nome") VALUES 
  ('Conta bancária Pessoa Física'), 
  ('Conta bancária Pessoa Jurídica')
ON CONFLICT DO NOTHING;

-- Tipo de Ação 
INSERT INTO "tipo_acao" ("nome") VALUES 
  ('Negociação'),
  ('Fechado'),
  ('Não Fechado'),
  ('Administrativo'),
  ('ExtraJudicial'),
  ('Judicial'),
  ('Recursal'),
  ('Execução/Cobrança'),
  ('Arquivamento')
ON CONFLICT DO NOTHING;

-- Fases
INSERT INTO "fase" ("nome") VALUES 
  ('Fase Postulatória (Inicial)'),
  ('Fase de Contestação'),
  ('Fase Instrutória'),
  ('Fase Decisória'),
  ('Fase Recursal'),
  ('Cumprimento da Sentença'),
  ('Arquivamento')
ON CONFLICT DO NOTHING;

-- Etapas
INSERT INTO "etapa" ("nome") VALUES 
  ('Petição Inicial'),
  ('Distribuição'),
  ('Autuação'),
  ('Publicação no Diário da Justiça'),
  ('Citação do Réu'),
  ('Intimação das Partes'),
  ('Contestação'),
  ('Réplica'),
  ('Agravo de Instrumento'),
  ('Impugnação'),
  ('Reconvenção'),
  ('Produção de Provas'),
  ('Provas Apresentadas'),
  ('Diligência'),
  ('Perícia'),
  ('Audiências'),
  ('Oitiva de Testemunhas'),
  ('Inspeção Judicial'),
  ('Despacho'),
  ('Decisão Liminar'),
  ('Sentença'),
  ('Cumprimento de Sentença'),
  ('Homologação de Acordo'),
  ('Arquivamento Provisório'),
  ('Apelação'),
  ('Agravo Retido'),
  ('Recurso Especial'),
  ('Recurso Extraordinário'),
  ('Embargos de Declaração'),
  ('Penhora de Bens'),
  ('Arresto'),
  ('Avaliação de Bens'),
  ('Remição'),
  ('Trânsito em Julgado'),
  ('Baixa Definitiva'),
  ('Arquivamento'),
  ('Certidão de Julgamento'),
  ('Concessão de Benefício (Previdenciário)'),
  ('Revisão de Benefício (Previdenciário)'),
  ('Restabelecimento de Benefício (Previdenciário)'),
  ('Reclamação Trabalhista'),
  ('Recurso Ordinário para o TST'),
  ('Prisão Preventiva (Criminal)'),
  ('Relaxamento de Prisão (Criminal)'),
  ('Suspensão Condicional do Processo (Criminal)'),
  ('Juntada de Documentos'),
  ('Certidão de Intimação'),
  ('Expedição de Alvará'),
  ('Emissão de Mandado')
ON CONFLICT DO NOTHING;

-- Grupos de Ação
INSERT INTO "grupo_acao" ("nome") VALUES 
  ('Espécie Direito Privado'),
  ('Espécie Direito Público'),
  ('Espécie Direito Criminal'),
  ('Espécie Direito Trabalhista')
ON CONFLICT DO NOTHING;

-- Tipos de Pagamento
INSERT INTO "tipo_pagamento" ("nome") VALUES 
  ('Pagamento à Vista em Dinheiro'),
  ('Pagamento à Vista em Depósito/Transferência'),
  ('Pagamento à Vista em Cartão'),
  ('Pagamento à Vista em PIX'),
  ('Pagamento Parcelado em Dinheiro'),
  ('Pagamento Parcelado em Depósito/Transferência'),
  ('Pagamento Parcelado em Cartão'),
  ('Pagamento Parcelado em PIX'),
  ('Pagamento Parcelado em Dinheiro e Depósito/Transferência'),
  ('Pagamento Parcelado em Dinheiro e Cartão'),
  ('Pagamento Parcelado em Dinheiro e PIX')
ON CONFLICT DO NOTHING;

-- Formas de Pagamento
INSERT INTO "forma_pagamento" ("nome") VALUES 
  ('Dinheiro'),
  ('Depósito/Transferência'),
  ('Cartão de Crédito'),
  ('Cartão de Débito'),
  ('PIX'),
  ('Cheque'),
  ('Boleto Bancário'),
  ('TED/DOC')
ON CONFLICT DO NOTHING;

-- Opções Bancárias
INSERT INTO "opcao_pagamento" ("nome") VALUES 
  ('Conta 1: Banco Bradesco | Conta Pessoa Física | Conta Corrente e Poupança | Agência: 0586 | Conta: 100350-0'),
  ('Conta 2 : Banco Bradesco  | Conta Pessoa Jurídica | Conta Corrente | Agência: 0586 | Conta: 87.763-8'),
  ('Conta 3: Cooperativa Sicredi  | Conta Pessoa Jurídica | Conta Corrente | Agência: 2206 | Conta: 25.488-6'),
  ('Conta 4: Banco Caixa Econômica Federal | Conta Pessoa Física | Conta corrente | Operação: 3701  | Agência: 0914 | Conta: 593509975-2'),
  ('Conta 5: Banco do Brasil | Conta Pessoa Física | Conta corrente | Agência: 0981 | Conta: 101.521-4')
ON CONFLICT DO NOTHING;

-- Inserir usuário administrador se não existir
INSERT INTO "users" ("username", "password", "nome_completo", "email", "papel")
VALUES (
  'admin', 
  'd2e4a220a8c1910431573247697a9532c8811c32e5c12b51511e60ff27627466.fd4c9c4c7eb60427e818b2a5a5c1cb2b', -- senha: admin123
  'Administrador do Sistema', 
  'admin@sistema.com', 
  'admin'
) ON CONFLICT DO NOTHING;