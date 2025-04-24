-- Renomear a tabela existente para manter a compatibilidade
ALTER TABLE IF EXISTS andamento_processo RENAME TO andamento_processo_old;

-- Criação da tabela de tipos de andamento
CREATE TABLE IF NOT EXISTS tipo_andamento (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL
);

-- Criação da tabela de andamento de processo
CREATE TABLE IF NOT EXISTS andamento_processo (
  id SERIAL PRIMARY KEY,
  processo_id INTEGER NOT NULL REFERENCES processos(id) ON DELETE CASCADE,
  data TIMESTAMP NOT NULL DEFAULT NOW(),
  tipo_andamento_id INTEGER REFERENCES tipo_andamento(id),
  descricao TEXT NOT NULL,
  etapa_id INTEGER REFERENCES etapa(id),
  data_prazo TIMESTAMP,
  responsavel VARCHAR(100),
  status VARCHAR(50) DEFAULT 'Pendente',
  arquivos TEXT,
  observacoes TEXT,
  criado_por INTEGER REFERENCES users(id),
  criado_em TIMESTAMP NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMP
);

-- Inserir valores iniciais para tipos de andamento
INSERT INTO tipo_andamento (nome) VALUES 
('Audiência'),
('Decisão'),
('Despacho'),
('Movimentação Processual'),
('Perícia'),
('Prazo'),
('Publicação'),
('Sentença'),
('Recurso'),
('Diligência'),
('Petição'),
('Outro');

-- Índices
CREATE INDEX idx_andamento_processo_id ON andamento_processo(processo_id);
CREATE INDEX idx_andamento_data ON andamento_processo(data);
CREATE INDEX idx_andamento_tipo ON andamento_processo(tipo_andamento_id);
CREATE INDEX idx_andamento_status ON andamento_processo(status);