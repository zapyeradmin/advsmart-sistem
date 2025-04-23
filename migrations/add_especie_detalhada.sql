-- Migração para adicionar a tabela especie_detalhada e alterar a tabela processos

-- Criar a tabela especie_detalhada
CREATE TABLE IF NOT EXISTS "especie_detalhada" (
  "id" SERIAL PRIMARY KEY,
  "nome" VARCHAR(100) NOT NULL,
  "especie_id" INTEGER NOT NULL REFERENCES "especie"("id")
);

-- Adicionar a coluna especie_detalhada_id à tabela processos
ALTER TABLE "processos" ADD COLUMN IF NOT EXISTS "especie_detalhada_id" INTEGER REFERENCES "especie_detalhada"("id");

-- Inserir dados para espécies detalhadas do Direito Civil
INSERT INTO "especie_detalhada" ("nome", "especie_id") VALUES
  ('Ação de Indenização', 1),
  ('Ação de Reparação de Danos', 1),
  ('Ação Revisional', 1),
  ('Ação de Despejo', 1),
  ('Ação de Usucapião', 1);

-- Inserir dados para espécies detalhadas do Direito do Consumidor
INSERT INTO "especie_detalhada" ("nome", "especie_id") VALUES
  ('Reclamação contra Operadora', 2),
  ('Reclamação Bancária', 2),
  ('Reclamação de Produtos', 2),
  ('Reclamação de Serviços', 2);

-- Inserir dados para espécies detalhadas do Direito Empresarial
INSERT INTO "especie_detalhada" ("nome", "especie_id") VALUES
  ('Dissolução de Sociedade', 3),
  ('Recuperação Judicial', 3),
  ('Recuperação Extrajudicial', 3),
  ('Falência', 3);

-- Inserir dados para espécies detalhadas do Direito Contratual
INSERT INTO "especie_detalhada" ("nome", "especie_id") VALUES
  ('Rescisão Contratual', 4),
  ('Execução de Contrato', 4),
  ('Revisão de Contrato', 4);

-- Inserir dados para espécies detalhadas do Direito Imobiliário
INSERT INTO "especie_detalhada" ("nome", "especie_id") VALUES
  ('Compra e Venda', 5),
  ('Locação', 5),
  ('Condomínio', 5),
  ('Financiamento Imobiliário', 5);

-- Inserir dados para espécies detalhadas do Direito de Família
INSERT INTO "especie_detalhada" ("nome", "especie_id") VALUES
  ('Divórcio', 6),
  ('Pensão Alimentícia', 6),
  ('Guarda de Menores', 6),
  ('União Estável', 6),
  ('Inventário', 6);

-- Inserir dados para espécies detalhadas do Direito Sucessório
INSERT INTO "especie_detalhada" ("nome", "especie_id") VALUES
  ('Testamento', 7),
  ('Doação', 7),
  ('Herança', 7);

-- Inserir dados para espécies detalhadas do Direito Eleitoral
INSERT INTO "especie_detalhada" ("nome", "especie_id") VALUES
  ('Registro de Candidatura', 18),
  ('Propaganda Eleitoral', 18),
  ('Prestação de Contas', 18),
  ('Recurso Eleitoral', 18);

-- Inserir dados para espécies detalhadas do Direito Administrativo
INSERT INTO "especie_detalhada" ("nome", "especie_id") VALUES
  ('Licitação', 8),
  ('Concurso Público', 8),
  ('Improbidade Administrativa', 8);

-- Inserir dados para espécies detalhadas do Direito Tributário
INSERT INTO "especie_detalhada" ("nome", "especie_id") VALUES
  ('Execução Fiscal', 9),
  ('Planejamento Tributário', 9),
  ('Compensação Tributária', 9);

-- Inserir dados para espécies detalhadas do Direito Previdenciário
INSERT INTO "especie_detalhada" ("nome", "especie_id") VALUES
  ('Aposentadoria por Tempo de Contribuição', 10),
  ('Aposentadoria por Idade', 10),
  ('Aposentadoria Especial', 10),
  ('Pensão por Morte', 10),
  ('Auxílio-doença', 10);

-- Inserir dados para espécies detalhadas do Direito Ambiental
INSERT INTO "especie_detalhada" ("nome", "especie_id") VALUES
  ('Licenciamento Ambiental', 11),
  ('Infração Ambiental', 11),
  ('Reparação de Dano Ambiental', 11);

-- Inserir dados para espécies detalhadas do Direito Penal
INSERT INTO "especie_detalhada" ("nome", "especie_id") VALUES
  ('Crimes contra a Pessoa', 12),
  ('Crimes contra o Patrimônio', 12),
  ('Crimes Financeiros', 12),
  ('Crimes Digitais', 12),
  ('Crimes Tributários', 12);

-- Inserir dados para espécies detalhadas do Direito Processual Penal
INSERT INTO "especie_detalhada" ("nome", "especie_id") VALUES
  ('Habeas Corpus', 13),
  ('Recurso Criminal', 13),
  ('Revisão Criminal', 13);

-- Inserir dados para espécies detalhadas da Execução Penal
INSERT INTO "especie_detalhada" ("nome", "especie_id") VALUES
  ('Progressão de Regime', 14),
  ('Livramento Condicional', 14),
  ('Indulto/Comutação de Pena', 14);

-- Inserir dados para espécies detalhadas da Reclamação Trabalhista
INSERT INTO "especie_detalhada" ("nome", "especie_id") VALUES
  ('Verbas Rescisórias', 15),
  ('Horas Extras', 15),
  ('Adicional de Insalubridade/Periculosidade', 15),
  ('Assédio Moral/Sexual', 15);

-- Inserir dados para espécies detalhadas do Acordo Coletivo
INSERT INTO "especie_detalhada" ("nome", "especie_id") VALUES
  ('Negociação Coletiva', 16),
  ('Dissídio Coletivo', 16);

-- Inserir dados para espécies detalhadas da Consultoria Trabalhista
INSERT INTO "especie_detalhada" ("nome", "especie_id") VALUES
  ('Elaboração de Contratos', 17),
  ('Compliance Trabalhista', 17),
  ('Auditoria Trabalhista', 17);