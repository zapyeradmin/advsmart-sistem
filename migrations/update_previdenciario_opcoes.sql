-- Deletar primeiro as opções antigas para Direito Previdenciário
DELETE FROM "especie_detalhada" WHERE "especie_id" = 10;

-- Inserir as novas opções para Direito Previdenciário com os nomes exatos solicitados
INSERT INTO "especie_detalhada" ("nome", "especie_id") VALUES
  ('Aposentadoria Rural', 10),
  ('Aposentadoria Urbana', 10),
  ('Aposentadoria Híbrida', 10),
  ('Revisão Aposentadoria', 10),
  ('Auxílio-Reclusão rural', 10),
  ('Auxílio-Reclusão Urbano', 10),
  ('Benefício por Incapacidade Rural', 10),
  ('Benefício por Incapacidade Urbano', 10),
  ('BPC LOAS – Deficiente', 10),
  ('BPC LOAS – Idoso', 10),
  ('Salário-Maternidade Urbano', 10),
  ('Salário-Maternidade Rural', 10),
  ('Pensão por Morte Rural', 10),
  ('Pensão por Morte Urbano', 10),
  ('Auxílio-Acidente Rural', 10),
  ('Auxílio-Acidente Urbano', 10),
  ('Planejamento Previdenciário', 10),
  ('Alterar Representante', 10),
  ('Restabelecimento do Benefício por Incapacidade Rural', 10),
  ('Restabelecimento do Benefício por Incapacidade Urbana', 10),
  ('Prorrogação de Benefício por Incapacidade Rural', 10),
  ('Prorrogação de Benefício por Incapacidade Urbana', 10),
  ('Averbação de Vínculo no INSS', 10),
  ('Revisão de benefícios', 10),
  ('RPV (Dívida Ativa da Previdência)', 10);