# ADVSMART IA - Esquema Técnico Completo do Sistema

## 📊 ÍNDICE

1. [Arquitetura Geral](#arquitetura-geral)
2. [Banco de Dados - Esquema Completo](#banco-de-dados)
3. [Endpoints da API](#endpoints-api)
4. [Integrações Frontend-Backend](#integracoes)
5. [Lógicas de Negócio](#logicas-negocio)
6. [Fluxo de Dados](#fluxo-dados)
7. [Sistema de IA](#sistema-ia)

---

## 🏗️ ARQUITETURA GERAL <a name="arquitetura-geral"></a>

### Stack Tecnológico

**Frontend:**
- React 18.2.0 + TypeScript 5.x
- Vite (bundler)
- Tailwind CSS + shadcn/ui (UI components)
- Wouter (routing)
- TanStack React Query (server state)
- React Hook Form + Zod (validação)

**Backend:**
- Node.js 20.x + Express.js
- TypeScript
- Passport.js (autenticação)
- Drizzle ORM (PostgreSQL)
- WebSocket (comunicação real-time)

**Banco de Dados:**
- PostgreSQL 14+
- Neon.tech (desenvolvimento)

**APIs Externas:**
- Perplexity API (sonar) - IA principal
- OpenAI API (gpt-5) - fallback
- Anthropic Claude - fallback opcional
- Discord Bot - notificações

---

## 💾 BANCO DE DADOS - ESQUEMA COMPLETO <a name="banco-de-dados"></a>

### 1. AUTENTICAÇÃO E USUÁRIOS

#### Tabela: `users`
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  nome_completo TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  papel TEXT DEFAULT 'usuario' NOT NULL,
  ativo BOOLEAN DEFAULT TRUE NOT NULL,
  ultima_atualizacao TIMESTAMP DEFAULT NOW()
);
```

**Campos:**
- `id`: Identificador único (auto-increment)
- `username`: Nome de usuário para login (único)
- `password`: Senha hasheada com bcrypt
- `nome_completo`: Nome completo do usuário
- `email`: Email único
- `papel`: Papel do usuário (admin, usuario, guest)
- `ativo`: Status do usuário (true/false)
- `ultima_atualizacao`: Data da última atualização

**Relações:**
- Tem muitas: `permissoesUsuario`, `processos` (como advogado), `tarefas`, `compromissos`

#### Tabela: `permissoes_usuario`
```sql
CREATE TABLE permissoes_usuario (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recurso TEXT NOT NULL,
  permitido BOOLEAN DEFAULT TRUE NOT NULL,
  criado_em TIMESTAMP DEFAULT NOW(),
  atualizado_em TIMESTAMP DEFAULT NOW()
);
```

**Campos:**
- `usuario_id`: ID do usuário (FK)
- `recurso`: Nome do recurso/funcionalidade
- `permitido`: Permissão concedida (true/false)

---

### 2. GESTÃO DE CLIENTES

#### Tabela: `clientes_pf` (Pessoas Físicas)
```sql
CREATE TABLE clientes_pf (
  id SERIAL PRIMARY KEY,
  foto TEXT,
  cpf VARCHAR(11) NOT NULL UNIQUE,
  nome_completo VARCHAR(255) NOT NULL,
  origem_id INTEGER REFERENCES origem_cliente_tab(id),
  parceiro_id INTEGER REFERENCES parceiros(id),
  renda DECIMAL(10, 2),
  nome_mae VARCHAR(255),
  naturalidade VARCHAR(100),
  documentos TEXT,
  anotacoes TEXT,
  rg VARCHAR(20),
  data_nascimento DATE,
  estado_civil_id INTEGER REFERENCES estado_civil_tab(id),
  profissao VARCHAR(100),
  sexo_id INTEGER REFERENCES sexo_tab(id),
  nacionalidade VARCHAR(100),
  telefone_whatsapp VARCHAR(15),
  email VARCHAR(255),
  cep VARCHAR(9),
  pais VARCHAR(100),
  endereco VARCHAR(255),
  complemento VARCHAR(255),
  bairro VARCHAR(100),
  cidade VARCHAR(100),
  estado VARCHAR(2),
  arquivado BOOLEAN DEFAULT FALSE NOT NULL,
  observacoes TEXT
);
```

**Validações:**
- CPF: 11 dígitos, único
- Email: formato válido
- Telefone: mínimo 8 dígitos

**Relações:**
- Tem muitos: `processos`

#### Tabela: `clientes_pj` (Pessoas Jurídicas)
```sql
CREATE TABLE clientes_pj (
  id SERIAL PRIMARY KEY,
  foto TEXT,
  cnpj VARCHAR(14) NOT NULL UNIQUE,
  razao_social VARCHAR(255) NOT NULL,
  nome_fantasia VARCHAR(255),
  nome_empresario VARCHAR(255),
  cpf_empresario VARCHAR(11) UNIQUE,
  ramo_atividade VARCHAR(100),
  origem_id INTEGER REFERENCES origem_cliente_tab(id),
  parceiro_id INTEGER REFERENCES parceiros(id),
  faturamento DECIMAL(10, 2),
  data_constituicao DATE,
  data_fundacao DATE,
  documentos TEXT,
  anotacoes TEXT,
  inscricao_estadual VARCHAR(20),
  inscricao_municipal VARCHAR(20),
  telefone_whatsapp VARCHAR(15),
  email VARCHAR(255),
  cep VARCHAR(9),
  pais VARCHAR(100),
  endereco VARCHAR(255),
  complemento VARCHAR(255),
  bairro VARCHAR(100),
  cidade VARCHAR(100),
  estado VARCHAR(2),
  arquivado BOOLEAN DEFAULT FALSE NOT NULL,
  observacoes TEXT
);
```

**Validações:**
- CNPJ: 14 dígitos, único
- CPF empresário: 11 dígitos, único

---

### 3. TABELAS AUXILIARES (LOOKUPS)

#### Estado Civil
```sql
CREATE TABLE estado_civil_tab (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(50) NOT NULL
);
-- Valores: Solteiro(a), Casado(a), Divorciado(a), Viúvo(a), União Estável
```

#### Sexo
```sql
CREATE TABLE sexo_tab (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(50) NOT NULL
);
-- Valores: Masculino, Feminino, Outro, Prefiro não informar
```

#### Origem do Cliente
```sql
CREATE TABLE origem_cliente_tab (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(50) NOT NULL
);
-- Valores: Indicação, Google, Redes Sociais, etc.
```

#### Parceiros
```sql
CREATE TABLE parceiros (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL
);
```

#### Destino
```sql
CREATE TABLE destino (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(50) NOT NULL
);
-- Valores: Escritório, Parceiro, Correspondente
```

#### Grupo de Ação
```sql
CREATE TABLE grupo_acao (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(50) NOT NULL
);
```

#### Espécie
```sql
CREATE TABLE especie (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  grupo_acao_id INTEGER REFERENCES grupo_acao(id)
);
```

#### Espécie Detalhada
```sql
CREATE TABLE especie_detalhada (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  especie_id INTEGER REFERENCES especie(id)
);
```

#### Escritório
```sql
CREATE TABLE escritorio (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(50) NOT NULL
);
```

#### Tipo de Ação
```sql
CREATE TABLE tipo_acao (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL
);
```

#### Fase
```sql
CREATE TABLE fase (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL
);
```

#### Etapa
```sql
CREATE TABLE etapa (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL
);
```

#### Tipo de Andamento
```sql
CREATE TABLE tipo_andamento (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL
);
```

---

### 4. PROCESSOS JUDICIAIS

#### Tabela: `processos`
```sql
CREATE TABLE processos (
  id SERIAL PRIMARY KEY,
  tipo_processo TEXT CHECK (tipo_processo IN ('Processo', 'Processo_Êxito', 'Processo_Híbrido')) NOT NULL,
  cliente_tipo TEXT CHECK (cliente_tipo IN ('PF', 'PJ')) NOT NULL,
  cliente_id INTEGER NOT NULL,
  partes_envolvidas TEXT,
  anotacoes TEXT,
  advogado_responsavel_id INTEGER REFERENCES users(id),
  vara_tribunal VARCHAR(255),
  comarca VARCHAR(255),
  grupo_acao_id INTEGER REFERENCES grupo_acao(id),
  especie_id INTEGER REFERENCES especie(id),
  especie_detalhada_id INTEGER REFERENCES especie_detalhada(id),
  escritorio_id INTEGER REFERENCES escritorio(id),
  destino_id INTEGER REFERENCES destino(id),
  tipo_acao_id INTEGER REFERENCES tipo_acao(id),
  fase_id INTEGER REFERENCES fase(id),
  etapa_id INTEGER REFERENCES etapa(id),
  numero_cnj VARCHAR(25) UNIQUE,
  numero_protocolo VARCHAR(50),
  processo_originario VARCHAR(50),
  data_requerimento DATE,
  documentos TEXT,
  valor_causa DECIMAL(10, 2),
  valor_honorarios DECIMAL(10, 2),
  percentual_exito DECIMAL(5, 2),
  valor_total_causa DECIMAL(10, 2),
  tipo_pagamento_id INTEGER REFERENCES tipo_pagamento(id),
  forma_pagamento_id INTEGER REFERENCES forma_pagamento(id),
  opcao_pagamento_id INTEGER REFERENCES opcao_pagamento(id),
  numero_parcelas_id INTEGER REFERENCES numero_parcelas(id),
  data_vencimento_parcela_1 DATE,
  data_pagamento_parcela_1 DATE,
  valor_parcela_1 DECIMAL(10, 2)
);
```

**Campos Importantes:**
- `tipo_processo`: Processo normal, Êxito ou Híbrido
- `cliente_tipo`: PF (Pessoa Física) ou PJ (Pessoa Jurídica)
- `cliente_id`: ID do cliente (referência polimórfica)
- `numero_cnj`: Número CNJ único do processo
- `valor_causa`: Valor da causa
- `percentual_exito`: Percentual de honorários de êxito

**Relações:**
- Pertence a: `users` (advogado), `clientes_pf` ou `clientes_pj`
- Tem muitos: `andamento_processo`, `pagamentos`, `faturamentos`

#### Tabela: `andamento_processo`
```sql
CREATE TABLE andamento_processo (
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
```

**Campos:**
- `processo_id`: ID do processo (FK)
- `tipo_andamento_id`: Tipo de andamento
- `descricao`: Descrição do andamento
- `data_prazo`: Data limite (se aplicável)
- `status`: Pendente, Em andamento, Concluído

---

### 5. FINANCEIRO

#### Tabela: `tipo_pagamento`
```sql
CREATE TABLE tipo_pagamento (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL
);
```

#### Tabela: `forma_pagamento`
```sql
CREATE TABLE forma_pagamento (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL
);
-- Valores: PIX, Boleto, Cartão de Crédito, Transferência
```

#### Tabela: `opcao_pagamento`
```sql
CREATE TABLE opcao_pagamento (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL
);
```

#### Tabela: `numero_parcelas`
```sql
CREATE TABLE numero_parcelas (
  id SERIAL PRIMARY KEY,
  numero INTEGER NOT NULL,
  nome VARCHAR(30) NOT NULL
);
-- Valores: 1x, 2x, 3x, ..., 12x
```

#### Tabela: `opcao_bancaria_recebimento`
```sql
CREATE TABLE opcao_bancaria_recebimento (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL
);
```

#### Tabela: `opcao_bancaria_pagamento`
```sql
CREATE TABLE opcao_bancaria_pagamento (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL
);
```

#### Tabela: `pagamentos`
```sql
CREATE TABLE pagamentos (
  id SERIAL PRIMARY KEY,
  processo_id INTEGER REFERENCES processos(id),
  numero_parcela INTEGER NOT NULL,
  valor_parcela DECIMAL(10, 2) NOT NULL,
  data_vencimento DATE NOT NULL,
  data_pagamento DATE,
  situacao TEXT CHECK (situacao IN ('Em dia', 'Próxima do Pagamento', 'Vence Hoje', 'Em atraso', 'Super Atrasada', 'Quitada')) NOT NULL,
  forma_pagamento_id INTEGER REFERENCES forma_pagamento(id),
  destino_id INTEGER REFERENCES destino(id),
  opcao_bancaria_recebimento_id INTEGER REFERENCES opcao_bancaria_recebimento(id),
  comprovante TEXT,
  anotacoes TEXT
);
```

**Lógica de Situação:**
- `Em dia`: Vencimento > 30 dias
- `Próxima do Pagamento`: Vencimento entre 8-30 dias
- `Vence Hoje`: Vencimento hoje
- `Em atraso`: 1-30 dias de atraso
- `Super Atrasada`: > 30 dias de atraso
- `Quitada`: Pago

#### Tabela: `faturamentos`
```sql
CREATE TABLE faturamentos (
  id SERIAL PRIMARY KEY,
  processo_id INTEGER REFERENCES processos(id) NOT NULL,
  valor_total DECIMAL(10, 2) NOT NULL,
  status TEXT CHECK (status IN ('emdia', 'parcial', 'vencida', 'paga')) NOT NULL,
  numero_parcelas INTEGER NOT NULL,
  criado_em TIMESTAMP DEFAULT NOW(),
  atualizado_em TIMESTAMP,
  forma_pagamento_id INTEGER REFERENCES forma_pagamento(id),
  opcao_pagamento_id INTEGER REFERENCES opcao_pagamento(id),
  opcao_bancaria_recebimento_id INTEGER REFERENCES opcao_bancaria_recebimento(id)
);
```

---

### 6. TAREFAS E COMPROMISSOS

#### Tabela: `tarefas`
```sql
CREATE TABLE tarefas (
  id SERIAL PRIMARY KEY,
  titulo TEXT NOT NULL,
  tipo_tarefa status_tarefa_enum NOT NULL, -- individual, equipe
  status status_tarefa_enum NOT NULL, -- super_urgente, urgente, moderado, leve, tarefa_finalizada
  processo_id INTEGER REFERENCES processos(id),
  data_inicio DATE NOT NULL,
  data_limite DATE NOT NULL,
  observacoes TEXT,
  criado_por INTEGER REFERENCES users(id) NOT NULL,
  criado_em TIMESTAMP DEFAULT NOW(),
  atualizado_em TIMESTAMP DEFAULT NOW()
);
```

**Enums:**
- `tipo_tarefa`: individual, equipe
- `status`: super_urgente, urgente, moderado, leve, tarefa_finalizada

#### Tabela: `descricoes_tarefas`
```sql
CREATE TABLE descricoes_tarefas (
  id SERIAL PRIMARY KEY,
  tarefa_id INTEGER NOT NULL REFERENCES tarefas(id) ON DELETE CASCADE,
  descricao TEXT NOT NULL,
  criado_em TIMESTAMP DEFAULT NOW()
);
```

#### Tabela: `atribuicoes_tarefas`
```sql
CREATE TABLE atribuicoes_tarefas (
  id SERIAL PRIMARY KEY,
  tarefa_id INTEGER NOT NULL REFERENCES tarefas(id) ON DELETE CASCADE,
  usuario_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  finalizada BOOLEAN DEFAULT FALSE NOT NULL,
  data_finalizacao TIMESTAMP,
  criado_em TIMESTAMP DEFAULT NOW(),
  atualizado_em TIMESTAMP DEFAULT NOW()
);
```

#### Tabela: `compromissos`
```sql
CREATE TABLE compromissos (
  id SERIAL PRIMARY KEY,
  titulo VARCHAR(255) NOT NULL,
  tipo tipo_compromisso_enum NOT NULL, -- audiencia, prazo, reuniao, evento
  data DATE NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_fim TIME,
  local VARCHAR(255),
  link_reuniao TEXT,
  processo_id INTEGER REFERENCES processos(id),
  cliente_id INTEGER,
  cliente_tipo TEXT CHECK (cliente_tipo IN ('PF', 'PJ')),
  participantes INTEGER[] DEFAULT '{}',
  prioridade prioridade_enum, -- alta, media, baixa
  status status_compromisso_enum DEFAULT 'agendado', -- agendado, confirmado, realizado, cancelado
  lembrete_antecedencia INTEGER,
  notas TEXT,
  criado_por INTEGER REFERENCES users(id) NOT NULL,
  criado_em TIMESTAMP DEFAULT NOW(),
  atualizado_em TIMESTAMP DEFAULT NOW()
);
```

**Enums:**
- `tipo`: audiencia, prazo, reuniao, evento
- `prioridade`: alta, media, baixa
- `status`: agendado, confirmado, realizado, cancelado

---

### 7. COMUNICAÇÃO INTERNA

#### Tabela: `canais_comunicacao`
```sql
CREATE TABLE canais_comunicacao (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  descricao TEXT,
  tipo TEXT CHECK (tipo IN ('geral', 'departamento', 'equipe', 'projeto')) NOT NULL,
  criado_por INTEGER REFERENCES users(id),
  criado_em TIMESTAMP DEFAULT NOW(),
  atualizado_em TIMESTAMP,
  discord_channel_id TEXT,
  ativo BOOLEAN DEFAULT TRUE NOT NULL
);
```

#### Tabela: `canais_comunicacao_membros`
```sql
CREATE TABLE canais_comunicacao_membros (
  id SERIAL PRIMARY KEY,
  canal_id INTEGER NOT NULL REFERENCES canais_comunicacao(id) ON DELETE CASCADE,
  usuario_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  papel TEXT CHECK (papel IN ('admin', 'membro')) DEFAULT 'membro' NOT NULL,
  notificacoes_ativas BOOLEAN DEFAULT TRUE NOT NULL,
  adicionado_em TIMESTAMP DEFAULT NOW()
);
```

#### Tabela: `mensagens`
```sql
CREATE TABLE mensagens (
  id SERIAL PRIMARY KEY,
  canal_id INTEGER NOT NULL REFERENCES canais_comunicacao(id) ON DELETE CASCADE,
  usuario_id INTEGER NOT NULL REFERENCES users(id),
  conteudo TEXT NOT NULL,
  anexos JSON,
  enviada_em TIMESTAMP DEFAULT NOW(),
  editada_em TIMESTAMP,
  discord_message_id TEXT,
  lida_por JSON,
  respondendo_a INTEGER REFERENCES mensagens(id),
  mentions JSON
);
```

---

### 8. NOTIFICAÇÕES

#### Tabela: `notificacoes`
```sql
CREATE TABLE notificacoes (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tipo tipo_notificacao_enum NOT NULL,
  titulo VARCHAR(255) NOT NULL,
  mensagem TEXT NOT NULL,
  lida BOOLEAN DEFAULT FALSE NOT NULL,
  data_leitura TIMESTAMP,
  link TEXT,
  entidade_tipo TEXT,
  entidade_id INTEGER,
  prioridade prioridade_notificacao_enum DEFAULT 'normal',
  criado_em TIMESTAMP DEFAULT NOW()
);
```

**Enums:**
- `tipo`: alerta, informacao, sucesso, aviso, erro
- `prioridade`: baixa, normal, alta, urgente

---

### 9. ASSISTENTE IA

#### Tabela: `conversas_ia`
```sql
CREATE TABLE conversas_ia (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER REFERENCES users(id),
  pergunta TEXT NOT NULL,
  resposta TEXT NOT NULL,
  timestamp TIMESTAMP DEFAULT NOW() NOT NULL,
  feedback INTEGER, -- 1 (positivo), 0 (neutro), -1 (negativo)
  area_direito VARCHAR(100),
  tags TEXT[]
);
```

**Campos:**
- `usuario_id`: ID do usuário (null para anônimo)
- `pergunta`: Pergunta feita pelo usuário
- `resposta`: Resposta gerada pela IA
- `feedback`: Avaliação do usuário (1, 0, -1)
- `area_direito`: Área do direito detectada automaticamente
- `tags`: Tags extraídas da conversa

---

### 10. RECURSOS LEGAIS

#### Tabela: `categorias_recursos_legais`
```sql
CREATE TABLE categorias_recursos_legais (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  descricao TEXT,
  ordem INTEGER,
  icone VARCHAR(50),
  criado_em TIMESTAMP DEFAULT NOW() NOT NULL,
  atualizado_em TIMESTAMP
);
```

#### Tabela: `recursos_legais`
```sql
CREATE TABLE recursos_legais (
  id SERIAL PRIMARY KEY,
  tipo VARCHAR(50) NOT NULL, -- legislacao, jurisprudencia, modelo, artigo
  titulo VARCHAR(255) NOT NULL,
  descricao TEXT,
  conteudo TEXT,
  url TEXT,
  arquivo TEXT,
  publicado BOOLEAN DEFAULT TRUE NOT NULL,
  destacado BOOLEAN DEFAULT FALSE,
  visualizacoes INTEGER DEFAULT 0,
  categoria_id INTEGER REFERENCES categorias_recursos_legais(id),
  criado_por INTEGER REFERENCES users(id),
  criado_em TIMESTAMP DEFAULT NOW() NOT NULL,
  atualizado_em TIMESTAMP,
  tags TEXT[],
  areas_direito TEXT[],
  termo_busca TEXT,
  relevancia INTEGER DEFAULT 0
);
```

#### Tabela: `recursos_recomendados`
```sql
CREATE TABLE recursos_recomendados (
  id SERIAL PRIMARY KEY,
  recurso_id INTEGER NOT NULL REFERENCES recursos_legais(id) ON DELETE CASCADE,
  usuario_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  conversa_id INTEGER REFERENCES conversas_ia(id),
  processo_id INTEGER REFERENCES processos(id),
  recomendado_em TIMESTAMP DEFAULT NOW() NOT NULL,
  visualizado BOOLEAN DEFAULT FALSE,
  relevancia INTEGER DEFAULT 0,
  contexto TEXT
);
```

#### Tabela: `termos_busca`
```sql
CREATE TABLE termos_busca (
  id SERIAL PRIMARY KEY,
  termo VARCHAR(255) NOT NULL,
  frequencia INTEGER DEFAULT 1 NOT NULL,
  criado_em TIMESTAMP DEFAULT NOW() NOT NULL,
  atualizado_em TIMESTAMP
);
```

---

### 11. FLUXOGRAMA INTERATIVO

#### Tabela: `fluxograma_recursos`
```sql
CREATE TABLE fluxograma_recursos (
  id SERIAL PRIMARY KEY,
  titulo VARCHAR(255) NOT NULL,
  descricao TEXT,
  ativo BOOLEAN DEFAULT TRUE NOT NULL,
  criado_por INTEGER REFERENCES users(id),
  criado_em TIMESTAMP DEFAULT NOW() NOT NULL,
  atualizado_em TIMESTAMP
);
```

#### Tabela: `fluxograma_nos`
```sql
CREATE TABLE fluxograma_nos (
  id SERIAL PRIMARY KEY,
  fluxograma_id INTEGER NOT NULL REFERENCES fluxograma_recursos(id) ON DELETE CASCADE,
  titulo VARCHAR(255) NOT NULL,
  descricao TEXT,
  tipo VARCHAR(50) NOT NULL DEFAULT 'pergunta', -- pergunta, resultado, inicio
  posicao_x INTEGER DEFAULT 0,
  posicao_y INTEGER DEFAULT 0,
  recurso_id INTEGER REFERENCES recursos_legais(id),
  ordem INTEGER DEFAULT 0,
  icone VARCHAR(50),
  cor VARCHAR(20) DEFAULT '#3498db',
  criado_em TIMESTAMP DEFAULT NOW() NOT NULL,
  atualizado_em TIMESTAMP
);
```

#### Tabela: `fluxograma_arestas`
```sql
CREATE TABLE fluxograma_arestas (
  id SERIAL PRIMARY KEY,
  fluxograma_id INTEGER NOT NULL REFERENCES fluxograma_recursos(id) ON DELETE CASCADE,
  origem_id INTEGER NOT NULL REFERENCES fluxograma_nos(id) ON DELETE CASCADE,
  destino_id INTEGER NOT NULL REFERENCES fluxograma_nos(id) ON DELETE CASCADE,
  label VARCHAR(255),
  cor VARCHAR(20) DEFAULT '#666666',
  criado_em TIMESTAMP DEFAULT NOW() NOT NULL,
  atualizado_em TIMESTAMP
);
```

#### Tabela: `fluxograma_respostas`
```sql
CREATE TABLE fluxograma_respostas (
  id SERIAL PRIMARY KEY,
  fluxograma_id INTEGER NOT NULL REFERENCES fluxograma_recursos(id) ON DELETE CASCADE,
  usuario_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  caminho TEXT[],
  resultado_id INTEGER REFERENCES fluxograma_nos(id),
  criado_em TIMESTAMP DEFAULT NOW() NOT NULL
);
```

---

## 🔌 ENDPOINTS DA API <a name="endpoints-api"></a>

### AUTENTICAÇÃO

| Método | Endpoint | Descrição | Autenticado |
|--------|----------|-----------|-------------|
| POST | `/api/register` | Registrar novo usuário | Não |
| POST | `/api/login` | Login de usuário | Não |
| POST | `/api/logout` | Logout de usuário | Sim |
| GET | `/api/user` | Obter dados do usuário logado | Sim |

**Exemplo de resposta `/api/user`:**
```json
{
  "id": 1,
  "username": "admin",
  "nome_completo": "Administrador",
  "email": "admin@advsmart.com",
  "papel": "admin",
  "ativo": true
}
```

---

### CLIENTES PESSOA FÍSICA

| Método | Endpoint | Descrição | Autenticado |
|--------|----------|-----------|-------------|
| GET | `/api/clientes/pf` | Listar todos os clientes PF | Sim |
| GET | `/api/clientes/pf/:id` | Obter cliente PF por ID | Sim |
| POST | `/api/clientes/pf` | Criar novo cliente PF | Sim |
| PUT | `/api/clientes/pf/:id` | Atualizar cliente PF | Sim |
| DELETE | `/api/clientes/pf/:id` | Excluir cliente PF | Sim |
| POST | `/api/clientes/pf/:id/arquivar` | Arquivar cliente PF | Sim |
| POST | `/api/clientes/pf/:id/desarquivar` | Desarquivar cliente PF | Sim |

**Query Parameters:**
- `incluirArquivados=true` - Incluir clientes arquivados na listagem

**Exemplo de body POST `/api/clientes/pf`:**
```json
{
  "cpf": "12345678901",
  "nome_completo": "João da Silva",
  "telefone_whatsapp": "11999887766",
  "email": "joao@email.com",
  "data_nascimento": "1990-01-15",
  "estado_civil_id": 1,
  "profissao": "Engenheiro",
  "renda": "5000.00",
  "endereco": "Rua Principal, 123",
  "cidade": "São Paulo",
  "estado": "SP",
  "cep": "01000-000"
}
```

---

### CLIENTES PESSOA JURÍDICA

| Método | Endpoint | Descrição | Autenticado |
|--------|----------|-----------|-------------|
| GET | `/api/clientes/pj` | Listar todos os clientes PJ | Sim |
| GET | `/api/clientes/pj/:id` | Obter cliente PJ por ID | Sim |
| POST | `/api/clientes/pj` | Criar novo cliente PJ | Sim |
| PUT | `/api/clientes/pj/:id` | Atualizar cliente PJ | Sim |
| DELETE | `/api/clientes/pj/:id` | Excluir cliente PJ | Sim |
| POST | `/api/clientes/pj/:id/arquivar` | Arquivar cliente PJ | Sim |
| POST | `/api/clientes/pj/:id/desarquivar` | Desarquivar cliente PJ | Sim |

---

### PROCESSOS JUDICIAIS

| Método | Endpoint | Descrição | Autenticado |
|--------|----------|-----------|-------------|
| GET | `/api/processos` | Listar todos os processos | Sim |
| GET | `/api/processos/:id` | Obter processo por ID | Sim |
| GET | `/api/processos/cliente/:tipo/:id` | Obter processos por cliente (PF/PJ) | Sim |
| POST | `/api/processos` | Criar novo processo | Sim |
| PUT | `/api/processos/:id` | Atualizar processo | Sim |
| DELETE | `/api/processos/:id` | Excluir processo | Sim |
| GET | `/api/processos/:id/completo` | Obter processo com dados completos | Sim |

**Exemplo de body POST `/api/processos`:**
```json
{
  "tipo_processo": "Processo",
  "cliente_tipo": "PF",
  "cliente_id": 1,
  "numero_cnj": "0001234-56.2025.8.26.0100",
  "advogado_responsavel_id": 1,
  "vara_tribunal": "1ª Vara Cível",
  "comarca": "São Paulo",
  "grupo_acao_id": 1,
  "especie_id": 2,
  "valor_causa": "50000.00",
  "valor_honorarios": "5000.00",
  "data_requerimento": "2025-01-01"
}
```

---

### ANDAMENTOS DE PROCESSO

| Método | Endpoint | Descrição | Autenticado |
|--------|----------|-----------|-------------|
| GET | `/api/processos/:id/andamentos` | Listar andamentos do processo | Sim |
| GET | `/api/andamentos/:id` | Obter andamento por ID | Sim |
| POST | `/api/andamentos` | Criar novo andamento | Sim |
| PUT | `/api/andamentos/:id` | Atualizar andamento | Sim |
| DELETE | `/api/andamentos/:id` | Excluir andamento | Sim |

**Exemplo de body POST `/api/andamentos`:**
```json
{
  "processo_id": 1,
  "tipo_andamento_id": 3,
  "descricao": "Audiência de conciliação realizada",
  "etapa_id": 5,
  "data_prazo": "2025-02-15T10:00:00",
  "responsavel": "Dr. João Silva",
  "status": "Concluído"
}
```

---

### PAGAMENTOS

| Método | Endpoint | Descrição | Autenticado |
|--------|----------|-----------|-------------|
| GET | `/api/pagamentos/processo/:id` | Listar pagamentos do processo | Sim |
| GET | `/api/pagamentos/proximos-vencimento` | Pagamentos próximos do vencimento | Sim |
| GET | `/api/pagamentos/vencidos-ou-30dias` | Pagamentos vencidos ou próximos | Sim |
| POST | `/api/pagamentos` | Criar novo pagamento | Sim |
| PUT | `/api/pagamentos/:id` | Atualizar pagamento | Sim |
| POST | `/api/pagamentos/:id/quitar` | Marcar pagamento como quitado | Sim |
| DELETE | `/api/pagamentos/:id` | Excluir pagamento | Sim |

---

### FATURAMENTO

| Método | Endpoint | Descrição | Autenticado |
|--------|----------|-----------|-------------|
| GET | `/api/faturamentos` | Listar todos os faturamentos | Sim |
| GET | `/api/faturamentos/:id` | Obter faturamento por ID | Sim |
| GET | `/api/faturamentos/processo/:id` | Obter faturamentos do processo | Sim |
| POST | `/api/faturamentos` | Criar novo faturamento | Sim |
| PUT | `/api/faturamentos/:id` | Atualizar faturamento | Sim |
| POST | `/api/faturamentos/:id/pagar-parcela` | Registrar pagamento de parcela | Sim |

---

### FINANCEIRO (DASHBOARD)

| Método | Endpoint | Descrição | Autenticado |
|--------|----------|-----------|-------------|
| GET | `/api/financeiro/kpis` | KPIs financeiros principais | Sim |
| GET | `/api/financeiro/distribuicao-especies` | Distribuição por espécie | Sim |
| GET | `/api/financeiro/eficiencia-especialidade` | Eficiência por especialidade | Sim |
| GET | `/api/financeiro/metricas-comparativas` | Métricas comparativas | Sim |
| GET | `/api/financeiro/analise-custo-beneficio` | Análise custo-benefício | Sim |
| GET | `/api/financeiro/projecao-anual` | Projeção anual de receitas | Sim |

**Exemplo de resposta `/api/financeiro/kpis`:**
```json
{
  "valor_total": 47350.00,
  "total_recebido": 15009.99,
  "total_pendente": 32340.01,
  "total_atrasado": 766.66,
  "receita_mensal": 4729.17,
  "ticket_medio": 11837.50,
  "taxa_inadimplencia": 1.62
}
```

---

### DASHBOARD

| Método | Endpoint | Descrição | Autenticado |
|--------|----------|-----------|-------------|
| GET | `/api/dashboard/estatisticas` | Estatísticas gerais do sistema | Sim |

**Exemplo de resposta:**
```json
{
  "clientes": {
    "total": 4,
    "pf": 3,
    "pj": 1
  },
  "processos": {
    "total": 15,
    "ativos": 12,
    "concluidos": 3
  },
  "financeiro": {
    "valor_total": 47350.00,
    "total_pago": 15009.99,
    "pendente": 32340.01,
    "atrasado": 766.66
  },
  "tarefas": {
    "total": 8,
    "pendentes": 5,
    "concluidas": 3
  }
}
```

---

### TAREFAS

| Método | Endpoint | Descrição | Autenticado |
|--------|----------|-----------|-------------|
| GET | `/api/tarefas` | Listar todas as tarefas | Sim |
| GET | `/api/tarefas/:id` | Obter tarefa por ID | Sim |
| GET | `/api/tarefas/usuario/:id` | Listar tarefas do usuário | Sim |
| POST | `/api/tarefas` | Criar nova tarefa | Sim |
| PUT | `/api/tarefas/:id` | Atualizar tarefa | Sim |
| DELETE | `/api/tarefas/:id` | Excluir tarefa | Sim |
| POST | `/api/tarefas/:id/finalizar` | Marcar tarefa como finalizada | Sim |
| POST | `/api/tarefas/:id/reabrir` | Reabrir tarefa finalizada | Sim |

**Exemplo de body POST `/api/tarefas`:**
```json
{
  "titulo": "Revisar contrato",
  "tipo_tarefa": "individual",
  "status": "urgente",
  "processo_id": 5,
  "data_inicio": "2025-01-20",
  "data_limite": "2025-01-25",
  "observacoes": "Revisar cláusulas 3 e 7",
  "descricoes": [
    { "descricao": "Analisar cláusula 3" },
    { "descricao": "Verificar cláusula 7" }
  ],
  "atribuicoes": [
    { "usuario_id": 2 }
  ]
}
```

---

### AGENDA/COMPROMISSOS

| Método | Endpoint | Descrição | Autenticado |
|--------|----------|-----------|-------------|
| GET | `/api/agenda/compromissos` | Listar todos os compromissos | Sim |
| GET | `/api/agenda/compromissos/:id` | Obter compromisso por ID | Sim |
| GET | `/api/agenda/compromissos/dia/:data` | Compromissos de um dia específico | Sim |
| GET | `/api/agenda/compromissos/periodo` | Compromissos em período | Sim |
| POST | `/api/agenda/compromissos` | Criar novo compromisso | Sim |
| PUT | `/api/agenda/compromissos/:id` | Atualizar compromisso | Sim |
| DELETE | `/api/agenda/compromissos/:id` | Excluir compromisso | Sim |
| POST | `/api/agenda/compromissos/:id/confirmar` | Confirmar compromisso | Sim |
| POST | `/api/agenda/compromissos/:id/cancelar` | Cancelar compromisso | Sim |
| GET | `/api/agenda/compromissos/:id/compartilhar` | Gerar links de compartilhamento | Sim |

**Query Parameters para `/api/agenda/compromissos/periodo`:**
- `dataInicio`: Data inicial (YYYY-MM-DD)
- `dataFim`: Data final (YYYY-MM-DD)

---

### ASSISTENTE IA

| Método | Endpoint | Descrição | Autenticado |
|--------|----------|-----------|-------------|
| POST | `/api/assistente-ia/chat` | Enviar mensagem para IA | Não |
| POST | `/api/assistente-ia/feedback` | Registrar feedback da resposta | Não |
| GET | `/api/assistente-ia/conversas` | Listar conversas do usuário | Sim |
| GET | `/api/assistente-ia/areas-populares` | Áreas do direito mais consultadas | Sim |
| GET | `/api/assistente-ia/tags-populares` | Tags mais utilizadas | Sim |

**Exemplo de body POST `/api/assistente-ia/chat`:**
```json
{
  "message": "Quais são os requisitos para aposentadoria por tempo de contribuição?",
  "firstMessage": false
}
```

**Exemplo de resposta:**
```json
{
  "message": "Para a aposentadoria por tempo de contribuição...",
  "conversaId": 53
}
```

**Exemplo de body POST `/api/assistente-ia/feedback`:**
```json
{
  "conversaId": 53,
  "feedback": 1
}
```
- `feedback`: 1 (positivo), 0 (neutro), -1 (negativo)

---

### NOTIFICAÇÕES

| Método | Endpoint | Descrição | Autenticado |
|--------|----------|-----------|-------------|
| GET | `/api/notificacoes` | Listar notificações (limitadas) | Sim |
| GET | `/api/notificacoes/todas` | Listar todas as notificações | Sim |
| GET | `/api/notificacoes/nao-lidas` | Listar notificações não lidas | Sim |
| POST | `/api/notificacoes/:id/lida` | Marcar como lida | Sim |
| POST | `/api/notificacoes/:id/nao-lida` | Marcar como não lida | Sim |
| POST | `/api/notificacoes/marcar-multiplas-lidas` | Marcar múltiplas como lidas | Sim |
| POST | `/api/notificacoes/marcar-todas-lidas` | Marcar todas como lidas | Sim |
| DELETE | `/api/notificacoes/:id` | Excluir notificação | Sim |
| POST | `/api/notificacoes/excluir-multiplas` | Excluir múltiplas notificações | Sim |

---

### COMUNICAÇÃO INTERNA

| Método | Endpoint | Descrição | Autenticado |
|--------|----------|-----------|-------------|
| GET | `/api/comunicacao/canais` | Listar canais de comunicação | Sim |
| GET | `/api/comunicacao/canais/:id` | Obter canal por ID | Sim |
| POST | `/api/comunicacao/canais` | Criar novo canal | Sim |
| GET | `/api/comunicacao/canais/:id/mensagens` | Listar mensagens do canal | Sim |
| POST | `/api/comunicacao/canais/:id/mensagens` | Enviar mensagem no canal | Sim |
| PUT | `/api/comunicacao/mensagens/:id` | Editar mensagem | Sim |
| DELETE | `/api/comunicacao/mensagens/:id` | Excluir mensagem | Sim |
| POST | `/api/comunicacao/canais/:id/membros` | Adicionar membro ao canal | Sim |
| DELETE | `/api/comunicacao/canais/:id/membros/:userId` | Remover membro do canal | Sim |
| GET | `/api/comunicacao/canais/:id/usuarios-disponiveis` | Listar usuários disponíveis | Sim |

---

### RECURSOS LEGAIS

| Método | Endpoint | Descrição | Autenticado |
|--------|----------|-----------|-------------|
| GET | `/api/recursos-legais` | Listar recursos legais | Sim |
| GET | `/api/recursos-legais/:id` | Obter recurso por ID | Sim |
| POST | `/api/recursos-legais` | Criar novo recurso | Sim |
| PUT | `/api/recursos-legais/:id` | Atualizar recurso | Sim |
| DELETE | `/api/recursos-legais/:id` | Excluir recurso | Sim |
| GET | `/api/recursos-legais/buscar` | Buscar recursos | Sim |
| GET | `/api/recursos-legais/recomendados` | Obter recomendações | Sim |

---

### LOOKUPS (TABELAS AUXILIARES)

| Método | Endpoint | Descrição | Autenticado |
|--------|----------|-----------|-------------|
| GET | `/api/lookups/estado-civil` | Listar estados civis | Sim |
| GET | `/api/lookups/sexo` | Listar opções de sexo | Sim |
| GET | `/api/lookups/origem-cliente` | Listar origens de cliente | Sim |
| GET | `/api/lookups/parceiros` | Listar parceiros | Sim |
| GET | `/api/lookups/grupo-acao` | Listar grupos de ação | Sim |
| GET | `/api/lookups/especies` | Listar espécies | Sim |
| GET | `/api/lookups/especies-detalhadas` | Listar espécies detalhadas | Sim |
| GET | `/api/lookups/escritorios` | Listar escritórios | Sim |
| GET | `/api/lookups/destinos` | Listar destinos | Sim |
| GET | `/api/lookups/tipos-acao` | Listar tipos de ação | Sim |
| GET | `/api/lookups/fases` | Listar fases | Sim |
| GET | `/api/lookups/etapas` | Listar etapas | Sim |
| GET | `/api/lookups/tipos-andamento` | Listar tipos de andamento | Sim |
| GET | `/api/lookups/formas-pagamento` | Listar formas de pagamento | Sim |
| GET | `/api/lookups/numero-parcelas` | Listar números de parcelas | Sim |
| GET | `/api/lookups/advogados` | Listar advogados (usuários) | Sim |

---

## 🔄 INTEGRAÇÕES FRONTEND-BACKEND <a name="integracoes"></a>

### Arquitetura de Comunicação

O frontend se comunica com o backend através de **TanStack React Query**, que gerencia o estado do servidor, cache e sincronização automática.

### Configuração do React Query

**Arquivo: `client/src/lib/queryClient.ts`**

```typescript
import { QueryClient } from '@tanstack/react-query';
import axios from 'axios';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: async ({ queryKey }) => {
        const { data } = await axios.get(queryKey[0] as string);
        return data;
      },
      staleTime: 5 * 60 * 1000, // 5 minutos
      cacheTime: 10 * 60 * 1000, // 10 minutos
    },
  },
});

// Função auxiliar para requisições POST/PUT/DELETE
export async function apiRequest(url: string, method: string, data?: any) {
  const response = await axios({ url, method, data });
  return response.data;
}
```

### Padrão de Uso no Frontend

#### 1. Buscar Dados (GET)

```typescript
// Exemplo: Listar clientes PF
import { useQuery } from '@tanstack/react-query';

function ClientesList() {
  const { data: clientes, isLoading } = useQuery({
    queryKey: ['/api/clientes/pf'],
  });

  if (isLoading) return <div>Carregando...</div>;

  return (
    <div>
      {clientes.map(cliente => (
        <div key={cliente.id}>{cliente.nome_completo}</div>
      ))}
    </div>
  );
}
```

#### 2. Criar/Atualizar Dados (POST/PUT)

```typescript
// Exemplo: Criar novo cliente PF
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { queryClient } from '@/lib/queryClient';

function NovoCliente() {
  const mutation = useMutation({
    mutationFn: (data) => apiRequest('/api/clientes/pf', 'POST', data),
    onSuccess: () => {
      // Invalidar cache para recarregar lista
      queryClient.invalidateQueries({ queryKey: ['/api/clientes/pf'] });
    },
  });

  const handleSubmit = (formData) => {
    mutation.mutate(formData);
  };

  return <form onSubmit={handleSubmit}>...</form>;
}
```

#### 3. Queries Hierárquicas

```typescript
// Exemplo: Processos de um cliente
const { data: processos } = useQuery({
  queryKey: ['/api/processos/cliente', tipoCliente, clienteId],
  enabled: !!clienteId, // Só executa se clienteId existir
});

// Para invalidar cache:
queryClient.invalidateQueries({ 
  queryKey: ['/api/processos/cliente', tipoCliente] 
});
```

### WebSocket (Comunicação Real-time)

O sistema utiliza WebSocket para comunicação em tempo real, especialmente para:
- Notificações em tempo real
- Mensagens instantâneas
- Atualizações de status

**Conexão WebSocket:**
```typescript
const ws = new WebSocket('ws://localhost:5000/ws');

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  
  if (data.type === 'message') {
    // Processar mensagem
  }
};

ws.send(JSON.stringify({
  type: 'chat',
  content: 'Mensagem'
}));
```

---

## 🧠 LÓGICAS DE NEGÓCIO <a name="logicas-negocio"></a>

### 1. Autenticação e Sessões

**Hash de Senha:**
- Algoritmo: **bcrypt** com scrypt
- Salt: 16 bytes aleatórios
- Formato armazenado: `{hash}.{salt}`

**Sessões:**
- Armazenadas no PostgreSQL via `connect-pg-simple`
- Duração: 24 horas (86400000 ms)
- Cookie HTTPOnly, Secure em produção

**Controle de Acesso:**
- Middleware `ensureAuthenticated` valida sessão
- Papel do usuário: admin, usuario, guest
- Permissões granulares por recurso

### 2. Gestão de Clientes

**Validações:**
- CPF: 11 dígitos, único, sem formatação
- CNPJ: 14 dígitos, único, sem formatação
- Email: formato válido, único
- Telefone: mínimo 8 dígitos

**Arquivamento:**
- Clientes podem ser arquivados (soft delete)
- Arquivados não aparecem por padrão nas listagens
- Podem ser restaurados a qualquer momento

### 3. Processos Judiciais

**Tipos de Processo:**
- **Processo:** Honorários fixos
- **Processo Êxito:** Percentual sobre ganho
- **Processo Híbrido:** Fixo + percentual

**Número CNJ:**
- Formato: NNNNNNN-DD.AAAA.J.TR.OOOO
- Único no sistema
- Validado no backend

**Cálculo de Valores:**
```typescript
// Processo Êxito
valor_honorarios = valor_causa * (percentual_exito / 100);

// Processo Híbrido
valor_total = valor_honorarios + (valor_causa * percentual_exito / 100);
```

### 4. Sistema de Pagamentos

**Cálculo de Situação:**

```typescript
function calcularSituacao(vencimento: Date, pago: boolean): string {
  if (pago) return 'Quitada';
  
  const hoje = new Date();
  const diff = (vencimento.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24);
  
  if (diff > 30) return 'Em dia';
  if (diff >= 8 && diff <= 30) return 'Próxima do Pagamento';
  if (diff >= 0 && diff < 8) return 'Vence Hoje';
  if (diff < 0 && diff >= -30) return 'Em atraso';
  return 'Super Atrasada';
}
```

**Geração de Parcelas:**
- Ao criar processo, gera parcelas automaticamente
- Intervalo entre parcelas: 30 dias
- Primeira parcela: data definida pelo usuário

### 5. Dashboard Financeiro

**KPIs Calculados:**

```typescript
// Valor Total de Causas
SELECT SUM(valor_total_causa) FROM processos;

// Total Pago
SELECT SUM(valor_parcela) FROM pagamentos WHERE situacao = 'Quitada';

// Total Pendente
SELECT SUM(valor_parcela) FROM pagamentos WHERE situacao != 'Quitada';

// Total Atrasado
SELECT SUM(valor_parcela) FROM pagamentos 
WHERE situacao IN ('Em atraso', 'Super Atrasada');

// Receita Mensal Média
total_pago / meses_de_operacao;

// Ticket Médio
valor_total_causas / numero_processos;

// Taxa de Inadimplência
(total_atrasado / valor_total_causas) * 100;
```

### 6. Assistente IA (Novus Jus IA)

**Fluxo de Processamento:**

1. **Recepção da Mensagem:**
   - Usuário envia mensagem via `/api/assistente-ia/chat`
   - Sistema verifica sessão e histórico

2. **Preparação do Contexto:**
   - Carrega últimas 20 mensagens da sessão
   - Adiciona prompt do sistema
   - Busca conversas similares no histórico

3. **Chamada à API Perplexity:**
   ```typescript
   POST https://api.perplexity.ai/chat/completions
   {
     "model": "sonar",
     "messages": [
       { "role": "system", "content": SYSTEM_PROMPT },
       ...historico,
       { "role": "user", "content": mensagem }
     ],
     "temperature": 0.7,
     "max_tokens": 2000
   }
   ```

4. **Detecção de Área do Direito:**
   - Analisa palavras-chave na pergunta
   - Categorias: Civil, Trabalhista, Previdenciário, Criminal, etc.

5. **Extração de Tags:**
   - N-gramas de 2-5 palavras
   - Remove stopwords
   - Seleciona top 5 mais relevantes

6. **Salvamento no Banco:**
   - Armazena pergunta, resposta, área, tags
   - Vincula ao usuário (se autenticado)
   - Permite feedback posterior

7. **Sistema de Aprendizado:**
   - Feedback positivo: aumenta relevância
   - Busca semântica: encontra conversas similares
   - Recomendações: sugere recursos legais relacionados

**Fallback de APIs:**
```typescript
// Ordem de tentativa:
1. Perplexity API (sonar)
2. OpenAI API (gpt-5)
3. Anthropic Claude
4. Resposta de erro amigável
```

### 7. Sistema de Notificações

**Tipos de Eventos:**
- `NOVO_PROCESSO`: Novo processo cadastrado
- `ANDAMENTO_ADICIONADO`: Novo andamento
- `PAGAMENTO_VENCENDO`: Pagamento próximo do vencimento
- `PAGAMENTO_ATRASADO`: Pagamento em atraso
- `TAREFA_ATRIBUIDA`: Tarefa atribuída ao usuário
- `COMPROMISSO_PROXIMO`: Compromisso nas próximas 24h

**Criação Automática:**
```typescript
// Exemplo: Novo andamento
await criarNotificacaoEvento('ANDAMENTO_ADICIONADO', {
  processo_id: andamento.processo_id,
  usuario_id: processo.advogado_responsavel_id,
  dados_adicionais: {
    numero_cnj: processo.numero_cnj,
    descricao: andamento.descricao
  }
});
```

### 8. Tarefas e Atribuições

**Tipos de Tarefa:**
- **Individual:** Atribuída a um usuário
- **Equipe:** Atribuída a múltiplos usuários

**Status de Tarefa:**
- `super_urgente`: Prioridade máxima
- `urgente`: Alta prioridade
- `moderado`: Prioridade média
- `leve`: Baixa prioridade
- `tarefa_finalizada`: Concluída

**Lógica de Finalização:**
- Tarefa individual: usuário marca como finalizada
- Tarefa equipe: todos os atribuídos devem finalizar
- Ao finalizar: registra `data_finalizacao`
- Notifica criador da tarefa

### 9. Compromissos e Agenda

**Tipos de Compromisso:**
- `audiencia`: Audiência judicial
- `prazo`: Prazo processual
- `reuniao`: Reunião com cliente/equipe
- `evento`: Evento jurídico

**Lembretes Automáticos:**
- Sistema verifica compromissos próximos
- Envia notificação X horas antes
- X = `lembrete_antecedencia` (em horas)

**Status do Compromisso:**
- `agendado`: Criado
- `confirmado`: Confirmado
- `realizado`: Concluído
- `cancelado`: Cancelado

---

## 🔀 FLUXO DE DADOS <a name="fluxo-dados"></a>

### 1. Fluxo de Cadastro de Cliente

```
[Frontend] Formulário de Cliente
    ↓
[Validação] React Hook Form + Zod
    ↓
[POST] /api/clientes/pf
    ↓
[Backend] Validação no servidor
    ↓
[Verificação] CPF único?
    ↓ (Sim)
[Inserção] Banco de dados
    ↓
[Resposta] Cliente criado
    ↓
[Frontend] Invalidação de cache
    ↓
[Atualização] Lista de clientes
```

### 2. Fluxo de Criação de Processo

```
[Frontend] Formulário de Processo
    ↓
[Seleção] Cliente (PF ou PJ)
    ↓
[Preenchimento] Dados do processo
    ↓
[Cálculo] Valores e parcelas
    ↓
[POST] /api/processos
    ↓
[Backend] Validação
    ↓
[Inserção] Tabela processos
    ↓
[Geração] Parcelas de pagamento
    ↓
[Notificação] Advogado responsável
    ↓
[Resposta] Processo criado
```

### 3. Fluxo de Chat com IA

```
[Frontend] Input de mensagem
    ↓
[POST] /api/assistente-ia/chat
    ↓
[Backend] Carrega histórico da sessão
    ↓
[Análise] Detecção de área do direito
    ↓
[Busca] Conversas similares
    ↓
[API] Perplexity (sonar)
    ↓ (Erro?)
[Fallback] OpenAI ou Claude
    ↓
[Processamento] Resposta da IA
    ↓
[Extração] Tags relevantes
    ↓
[Salvamento] Banco de dados
    ↓
[Recomendação] Recursos legais
    ↓
[Resposta] Mensagem da IA
    ↓
[Frontend] Exibição da resposta
```

### 4. Fluxo de Atualização de Pagamento

```
[Frontend] Marcar como pago
    ↓
[POST] /api/pagamentos/:id/quitar
    ↓
[Backend] Atualiza situacao = 'Quitada'
    ↓
[Registro] data_pagamento = hoje
    ↓
[Verificação] Todas as parcelas pagas?
    ↓ (Sim)
[Atualização] Faturamento status = 'paga'
    ↓
[Notificação] Pagamento recebido
    ↓
[Resposta] Pagamento atualizado
    ↓
[Frontend] Invalidação de cache
    ↓
[Atualização] Dashboard financeiro
```

### 5. Fluxo de Notificações

```
[Evento] Ação no sistema
    ↓
[Detector] Tipo de evento
    ↓
[Identificação] Usuários a notificar
    ↓
[Criação] Registro em notificacoes
    ↓
[WebSocket] Envio em tempo real
    ↓
[Frontend] Recepção via WS
    ↓
[Exibição] Badge de notificação
    ↓
[Clique] Usuário visualiza
    ↓
[POST] /api/notificacoes/:id/lida
    ↓
[Atualização] lida = true
```

---

## 🤖 SISTEMA DE IA - DETALHAMENTO <a name="sistema-ia"></a>

### Arquitetura da IA

**Arquivo: `server/assistente-ia.ts`**

### 1. Configuração da API Perplexity

```typescript
const PERPLEXITY_API_URL = 'https://api.perplexity.ai/chat/completions';
const PERPLEXITY_MODEL = 'sonar'; // Modelo com acesso à internet
```

**Modelo "sonar":**
- Acesso à internet em tempo real
- Busca informações atualizadas
- Ideal para consultas jurídicas recentes
- Filtra fontes confiáveis

### 2. Prompt do Sistema

O prompt do sistema define o comportamento do assistente:

```typescript
const SYSTEM_PROMPT = `
# PROMPT PARA ASSISTENTE JURÍDICO "NOVUS JUS IA"

## CONTEXTO
Você é "Novus Jus IA", um assistente jurídico virtual projetado para 
fornecer suporte jurídico abrangente e atualizado até abril de 2025.

## PERSONALIDADE
- Profissional e Formal
- Empático
- Meticuloso
- Educado
- Confiável
- Objetivo
- Pedagógico
- Proativo

## BASE DE CONHECIMENTOS
- Direito Civil
- Direito do Consumidor
- Direito Empresarial
- Direito Trabalhista
- Direito Previdenciário
- Direito Criminal
- ... (todas as áreas do direito brasileiro)

## RESPONSABILIDADE
1. Verificação constante de informações
2. Transparência sobre limitações
3. Não criar interpretações sem fundamento
4. Reconhecer quando não souber resposta
5. Sempre reforçar: informações gerais, não substituem consultoria
...
`;
```

### 3. Detecção de Área do Direito

**Algoritmo:**

```typescript
function detectarAreaDireito(texto: string): string {
  const areas = {
    'Direito Civil': ['código civil', 'responsabilidade civil', 'obrigações', 
                      'contratos', 'propriedade'],
    'Direito Trabalhista': ['clt', 'trabalhista', 'emprego', 'salário', 
                            'demissão', 'justa causa'],
    'Direito Previdenciário': ['inss', 'aposentadoria', 'benefício', 
                               'previdência', 'pensão'],
    'Direito Criminal': ['penal', 'crime', 'pena', 'prisão', 'homicídio'],
    'Direito Tributário': ['imposto', 'tributo', 'icms', 'iss', 'irpf'],
    // ... outras áreas
  };

  const textoLower = texto.toLowerCase();
  
  for (const [area, palavrasChave] of Object.entries(areas)) {
    if (palavrasChave.some(palavra => textoLower.includes(palavra))) {
      return area;
    }
  }
  
  return 'Não identificada';
}
```

### 4. Extração de Tags

**Algoritmo N-Gramas:**

```typescript
function extrairTags(texto: string, n: number = 5): string[] {
  const palavras = texto
    .toLowerCase()
    .split(/\s+/)
    .filter(p => p.length > 3); // Remove palavras curtas
  
  const ngramas: string[] = [];
  
  // N-gramas de tamanho 2 a 5
  for (let size = 2; size <= 5; size++) {
    for (let i = 0; i <= palavras.length - size; i++) {
      const ngrama = palavras.slice(i, i + size).join(' ');
      ngramas.push(ngrama);
    }
  }
  
  // Remove stopwords e retorna top 5
  return ngramas
    .filter(ng => !contemStopword(ng))
    .slice(0, n);
}
```

### 5. Busca Semântica

**Busca por Conversas Similares:**

```sql
SELECT id, pergunta, resposta, feedback
FROM conversas_ia
WHERE area_direito = $1
  AND feedback > 0
  AND tags && $2::text[] -- Interseção de arrays
ORDER BY feedback DESC, timestamp DESC
LIMIT 3;
```

**Injeção no Contexto:**
- Conversas anteriores bem avaliadas
- Mesma área do direito
- Tags similares
- Usadas como referência para resposta

### 6. Sistema de Feedback

**Fluxo:**

1. Usuário avalia resposta (👍 ou 👎)
2. POST `/api/assistente-ia/feedback`
3. Atualiza campo `feedback` na conversa
4. Feedback influencia:
   - Busca semântica futura
   - Relevância de recursos recomendados
   - Métricas de qualidade

**Tipos de Feedback:**
- `1`: Positivo (👍)
- `0`: Neutro
- `-1`: Negativo (👎)

### 7. Contexto de Conversa

**Gestão de Histórico:**

```typescript
interface ConversationHistory {
  mensagens: Array<{
    role: "user" | "assistant";
    content: string;
  }>;
  ultimaInteracao: Date;
}

// Armazenado na sessão
req.session.conversationHistory = {
  mensagens: [
    { role: "assistant", content: WELCOME_MESSAGE },
    { role: "user", content: "..." },
    { role: "assistant", content: "..." }
  ],
  ultimaInteracao: new Date()
};
```

**Limitações:**
- Máximo 20 mensagens no histórico
- Mensagens mais antigas são removidas
- Histórico resetado após inatividade

### 8. Recomendação de Recursos

**Algoritmo:**

1. Identifica área do direito da consulta
2. Busca recursos legais com:
   - Mesma área do direito
   - Tags similares
   - Alta relevância
3. Cria registro em `recursos_recomendados`
4. Retorna junto com resposta da IA

**Query SQL:**

```sql
SELECT r.*, c.nome as categoria_nome
FROM recursos_legais r
JOIN categorias_recursos_legais c ON r.categoria_id = c.id
WHERE $1 = ANY(r.areas_direito)
  AND r.publicado = true
  AND (r.tags && $2::text[] OR r.termo_busca ILIKE $3)
ORDER BY r.relevancia DESC, r.visualizacoes DESC
LIMIT 5;
```

### 9. Integração com Discord (Opcional)

**Bot Discord:**
- Recebe notificações de eventos
- Envia mensagens para canais mapeados
- Sincroniza mensagens do Discord com sistema

**Desabilitado por preferência do usuário**

---

## 📈 MÉTRICAS E ANÁLISES

### KPIs Disponíveis

1. **Financeiros:**
   - Valor total de causas
   - Total recebido
   - Total pendente
   - Total atrasado
   - Receita mensal média
   - Ticket médio
   - Taxa de inadimplência

2. **Operacionais:**
   - Total de clientes (PF e PJ)
   - Total de processos (ativos e concluídos)
   - Total de tarefas (pendentes e concluídas)
   - Compromissos agendados

3. **IA:**
   - Total de conversas
   - Áreas mais consultadas
   - Tags mais populares
   - Taxa de feedback positivo

### Relatórios Gerados

1. **Distribuição por Espécie:**
   - Quantidade de processos por espécie
   - Valor total por espécie
   - Percentual de cada espécie

2. **Eficiência por Especialidade:**
   - Receita por área do direito
   - Ticket médio por área
   - Taxa de sucesso

3. **Análise Custo-Benefício:**
   - Custo médio por processo
   - Receita média por processo
   - Margem de lucro

4. **Projeção Anual:**
   - Receita prevista por mês
   - Receita realizada
   - Desvio da projeção

---

## 🔐 SEGURANÇA

### Práticas Implementadas

1. **Autenticação:**
   - Senhas hasheadas com bcrypt
   - Sessões HTTPOnly cookies
   - CSRF protection

2. **Autorização:**
   - Middleware de autenticação
   - Controle de acesso por papel
   - Permissões granulares

3. **Validação:**
   - Validação no frontend (Zod)
   - Validação no backend (Zod)
   - Sanitização de inputs

4. **Banco de Dados:**
   - Prepared statements (Drizzle ORM)
   - Foreign keys com cascade
   - Constraints de unicidade

5. **APIs:**
   - Rate limiting (futuro)
   - API keys em variáveis de ambiente
   - Timeout de requisições

---

## 🚀 PERFORMANCE

### Otimizações Implementadas

1. **Frontend:**
   - React Query com cache inteligente
   - Lazy loading de componentes
   - Debounce em inputs de busca
   - Skeleton states

2. **Backend:**
   - Índices no banco de dados
   - Queries otimizadas
   - Paginação de resultados
   - Connection pooling

3. **Banco de Dados:**
   - Índices em foreign keys
   - Índices em campos únicos
   - Índices compostos quando necessário

---

## 📝 CONSIDERAÇÕES FINAIS

Este documento técnico cobre a arquitetura completa do **ADVSMART IA**, incluindo:

- ✅ 40+ tabelas do banco de dados
- ✅ 159 endpoints da API
- ✅ Integrações frontend-backend
- ✅ Lógicas de negócio detalhadas
- ✅ Sistema de IA com Perplexity
- ✅ Fluxos de dados
- ✅ Métricas e análises

**Versão:** 1.0  
**Data:** Janeiro 2025  
**Sistema:** ADVSMART IA - Sistema de Gestão Jurídica
