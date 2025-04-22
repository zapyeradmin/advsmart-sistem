# Prompt para Desenvolvimento de Sistema Web no Replit - Fase 1: Estruturação e Configuração Inicial

## Objetivo da Fase
Estabelecer a base técnica e organizacional do sistema, definindo a arquitetura, tecnologias, estrutura do banco de dados e configurações iniciais no Replit para garantir um desenvolvimento eficiente e escalável. Esta fase foca na preparação do ambiente, definição das tabelas do banco de dados e configurações do projeto.

## Instruções Gerais
- Desenvolva um sistema web para gestão de escritório de advocacia, com integração total de informações, automação inteligente e funcionalidades jurídico-financeiras-administrativas.
- Utilize **Python (FastAPI)** para o back-end e **React.js** com **TailwindCSS** para o front-end, garantindo um design dark moderno e intuitivo.
- Configure um banco de dados **SQLite** (para MVP) com tabelas que suportem todas as funcionalidades descritas.
- Siga o design UI/UX da imagem em anexo (apenas estrutura visual, cores conforme especificado).
- Todas as informações devem ser salvas em tabelas no banco de dados, com integração dinâmica e cálculos financeiros automáticos.
- Idioma: Português Brasileiro (PT/BR). Valores em Reais Brasileiros (BRL).

## Requisitos Técnicos
### Front-end
- **Framework**: HTML5, CSS3 com TailwindCSS, JavaScript (React.js).
- **Design**:
  - Tema dark com cores primárias: `#081028` (fundo), `#0b1739` (variações), `#d0d6ea` (textos), `#0f9be2` (destaques).
  - Componentes: Sidebar fixa, cards com sombras, gráficos interativos (Chart.js), ícones SVG inline.
  - Layout moderno, responsivo, com UI/UX intuitivo e futurista.

### Back-end
- **Framework**: Python (FastAPI) para APIs RESTful.
- **Banco de Dados**: SQLite (MVP), com tabelas bem definidas e relacionamentos claros.
- **Integração**: APIs devem conectar front-end e banco de dados, com endpoints para CRUD (Create, Read, Update, Delete) e cálculos financeiros automáticos.

### Configuração no Replit
1. Crie um novo projeto no Replit com ambiente Python.
2. Instale dependências:
   - Back-end: `fastapi`, `uvicorn`, `sqlalchemy`, `pydantic`, `python-multipart` (para upload de arquivos).
   - Front-end: Configure um ambiente Node.js no Replit, instale `react`, `react-dom`, `tailwindcss`, `chart.js`, `react-router-dom`.
3. Estruture o projeto:
   - `/backend`: Contém FastAPI, modelos SQLAlchemy, endpoints.
   - `/frontend`: Contém React.js, componentes, páginas, estilos TailwindCSS.
   - `/static`: Para arquivos estáticos (imagens, documentos).
4. Configure o Replit para rodar back-end e front-end simultaneamente (use `uvicorn` para FastAPI e `npm start` para React).

## Estrutura do Banco de Dados
Crie as seguintes tabelas no SQLite, com relacionamentos e índices para otimização. Todas as tabelas devem suportar as funcionalidades descritas nas páginas do sistema.

### Tabelas Principais
1. **Clientes_PF** (Cliente Pessoa Física)
   - `id`: INTEGER (PK, auto-incremento)
   - `foto`: BLOB (armazena imagem JPG/PNG, máx. 3MB)
   - `cpf`: VARCHAR(11) (único, apenas números)
   - `nome_completo`: VARCHAR(255)
   - `origem_id`: INTEGER (FK para Origem_Cliente)
   - `parceiro_id`: INTEGER (FK para Parceiros)
   - `renda`: DECIMAL(10,2) (BRL)
   - `nome_mae`: VARCHAR(255)
   - `naturalidade`: VARCHAR(100)
   - `documentos`: BLOB (armazena JPG/PNG/PDF/Word)
   - `anotacoes`: TEXT
   - `rg`: VARCHAR(20)
   - `data_nascimento`: DATE (DD/MM/AAAA)
   - `estado_civil_id`: INTEGER (FK para Estado_Civil)
   - `profissao`: VARCHAR(100)
   - `sexo_id`: INTEGER (FK para Sexo)
   - `nacionalidade`: VARCHAR(100)
   - `telefone_whatsapp`: VARCHAR(15) (formato +55XX9XXXXYYYY)
   - `email`: VARCHAR(255)
   - `cep`: VARCHAR(9) (formato XXXXX-XXX)
   - `pais`: VARCHAR(100)
   - `endereco`: VARCHAR(255)
   - `cidade`: VARCHAR(100)
   - `estado`: VARCHAR(2) (UF)
   - Índices: `cpf` (único), `telefone_whatsapp`

2. **Clientes_PJ** (Cliente Pessoa Jurídica)
   - `id`: INTEGER (PK, auto-incremento)
   - `foto`: BLOB (JPG/PNG, máx. 3MB)
   - `cnpj`: VARCHAR(14) (único, apenas números)
   - `razao_social`: VARCHAR(255)
   - `nome_fantasia`: VARCHAR(255)
   - `nome_empresario`: VARCHAR(255)
   - `cpf_empresario`: VARCHAR(11) (único)
   - `ramo_atividade`: VARCHAR(100)
   - `origem_id`: INTEGER (FK para Origem_Cliente)
   - `parceiro_id`: INTEGER (FK para Parceiros)
   - `faturamento`: DECIMAL(10,2) (BRL)
   - `data_constituicao`: DATE (DD/MM/AAAA)
   - `documentos`: BLOB (JPG/PNG/PDF/Word)
   - `anotacoes`: TEXT
   - `telefone_whatsapp`: VARCHAR(15) (formato +55XX9XXXXYYYY)
   - `email`: VARCHAR(255)
   - `cep`: VARCHAR(9) (formato XXXXX-XXX)
   - `pais`: VARCHAR(100)
   - `endereco`: VARCHAR(255)
   - `cidade`: VARCHAR(100)
   - `estado`: VARCHAR(2) (UF)
   - Índices: `cnpj` (único), `cpf_empresario`, `telefone_whatsapp`

3. **Processos** (Processos, Processo no Êxito, Processo Híbrido)
   - `id`: INTEGER (PK, auto-incremento)
   - `tipo_processo`: ENUM('Processo', 'Processo_Êxito', 'Processo_Híbrido')
   - `cliente_id`: INTEGER (FK para Clientes_PF ou Clientes_PJ)
   - `partes_envolvidas`: TEXT
   - `anotacoes`: TEXT
   - `grupo_acao_id`: INTEGER (FK para Grupo_Acao)
   - `especie_id`: INTEGER (FK para Especie)
   - `escritorio_id`: INTEGER (FK para Escritorio)
   - `destino_id`: INTEGER (FK para Destino)
   - `tipo_acao_id`: INTEGER (FK para Tipo_Acao)
   - `fase_id`: INTEGER (FK para Fase)
   - `etapa_id`: INTEGER (FK para Etapa)
   - `numero_cnj`: VARCHAR(25) (único)
   - `numero_protocolo`: VARCHAR(50)
   - `processo_originario`: VARCHAR(50)
   - `data_requerimento`: DATE (DD/MM/AAAA)
   - `documentos`: BLOB (JPG/PNG/PDF/Word)
   - `valor_causa`: DECIMAL(10,2) (BRL)
   - `valor_honorarios`: DECIMAL(10,2) (BRL)
   - `percentual_exito`: DECIMAL(5,2) (%)
   - `valor_total_causa`: DECIMAL(10,2) (calculado: valor_causa + valor_honorarios + (percentual_exito * valor_causa))
   - `tipo_pagamento_id`: INTEGER (FK para Tipo_Pagamento)
   - `forma_pagamento_id`: INTEGER (FK para Forma_Pagamento)
   - `opcao_pagamento_id`: INTEGER (FK para Opcao_Pagamento)
   - `data_vencimento_parcela_1`: DATE (DD/MM/AAAA)
   - `data_pagamento_parcela_1`: DATE (DD/MM/AAAA)
   - Índices: `numero_cnj` (único), `cliente_id`

4. **Pagamentos** (Acompanhamento de Parcelas)
   - `id`: INTEGER (PK, auto-incremento)
   - `processo_id`: INTEGER (FK para Processos)
   - `numero_parcela`: INTEGER
   - `valor_parcela`: DECIMAL(10,2) (BRL)
   - `data_vencimento`: DATE (DD/MM/AAAA)
   - `data_pagamento`: DATE (DD/MM/AAAA, nullable)
   - `situacao`: ENUM('Em dia', 'Próxima do Pagamento', 'Vence Hoje', 'Em atraso', 'Super Atrasada', 'Quitada')
   - `forma_pagamento_id`: INTEGER (FK para Forma_Pagamento, nullable)
   - `destino_id`: INTEGER (FK para Destino, nullable)
   - `opcao_bancaria_recebimento_id`: INTEGER (FK para Opcao_Bancaria_Recebimento, nullable)
   - `comprovante`: BLOB (JPG/PNG/PDF, máx. 3MB, nullable)
   - `anotacoes`: TEXT (nullable)
   - Índices: `processo_id`, `data_vencimento`

### Tabelas Complementares
5. **Estado_Civil** (Opções: solteiro, casado, separado, divorciado, viúvo, união estável)
   - `id`: INTEGER (PK, auto-incremento)
   - `nome`: VARCHAR(50)

6. **Sexo** (Opções: mulher, homem, mulher trans, travesti, homem trans, não binário, outros)
   - `id`: INTEGER (PK, auto-incremento)
   - `nome`: VARCHAR(50)

7. **Origem_Cliente** (Opções: Parceiro Advogado, Captador, LTV, Redes Sociais, Anúncio, Outras)
   - `id`: INTEGER (PK, auto-incremento)
   - `nome`: VARCHAR(50)

8. **Parceiros** (Opções: Valtemberg, Alda, Arnor, etc.)
   - `id`: INTEGER (PK, auto-incremento)
   - `nome`: VARCHAR(100)

9. **Destino** (Opções: Conta bancária Pessoa Física, Conta bancária Pessoa Jurídica)
   - `id`: INTEGER (PK, auto-incremento)
   - `nome`: VARCHAR(50)

10. **Grupo_Acao** (Opções: Espécie Direito Privado, Espécie Direito Previdenciário)
    - `id`: INTEGER (PK, auto-incremento)
    - `nome`: VARCHAR(50)

11. **Especie** (Opções dependem de Grupo_Acao)
    - `id`: INTEGER (PK, auto-incremento)
    - `nome`: VARCHAR(100)
    - `grupo_acao_id`: INTEGER (FK para Grupo_Acao)

12. **Escritorio** (Opções: Escritório Matriz, Escritório Filial)
    - `id`: INTEGER (PK, auto-incremento)
    - `nome`: VARCHAR(50)

13. **Tipo_Acao**, **Fase**, **Etapa**, **Andamento_Processo**, **Tipo_Pagamento**, **Forma_Pagamento**, **Opcao_Pagamento**, **Opcao_Bancaria_Recebimento**, **Opcao_Bancaria_Pagamento** (estruturas similares, com `id` e `nome`).

### Regras de Negócio no Banco
- **Cálculo Automático de `valor_total_causa`**: Trigger no SQLite para atualizar `valor_total_causa` em Processos após inserção ou atualização de `valor_causa`, `valor_honorarios` ou `percentual_exito`.
- **Validação de CPF/CNPJ**: Função no back-end para verificar formato e unicidade.
- **Situação de Pagamentos**: Trigger para atualizar `situacao` em Pagamentos com base em `data_vencimento` e `data_pagamento` (ex.: "Em dia" se > 5 dias, "Vence Hoje" se = hoje, etc.).
- **Upload de Arquivos**: Limite de 3MB, validação de formatos (JPG, PNG, PDF, Word).

## Tarefas da Fase
1. Configure o ambiente no Replit com as dependências listadas.
2. Crie o esquema do banco de dados SQLite com todas as tabelas, relacionamentos, índices e triggers.
3. Inicialize o projeto FastAPI com endpoints básicos (`/health`, `/setup`).
4. Configure o React.js com TailwindCSS, criando um esboço da sidebar fixa e tema dark.
5. Teste a conexão entre front-end, back-end e banco de dados.

## Critérios de Sucesso
- Ambiente Replit configurado e funcionando.
- Banco de dados SQLite criado com todas as tabelas e relacionamentos.
- Endpoints iniciais do FastAPI operacionais.
- Estrutura inicial do front-end com tema dark aplicada.
- Testes iniciais de integração bem-sucedidos.