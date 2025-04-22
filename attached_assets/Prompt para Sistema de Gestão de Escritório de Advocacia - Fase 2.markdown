# Prompt para Desenvolvimento de Sistema Web no Replit - Fase 2: Desenvolvimento do Back-end e APIs

## Objetivo da Fase
Implementar o back-end completo com FastAPI, incluindo todos os endpoints necessários para suportar as funcionalidades das páginas (Dashboard, Clientes, Processos, Acompanhamento, Ticket Médio, Financeiro, Relatórios, Dados Complementares). Garantir integração com o banco de dados SQLite e cálculos financeiros automáticos.

## Instruções Gerais
- Implemente endpoints RESTful com FastAPI, utilizando SQLAlchemy para interação com o banco de dados SQLite.
- As APIs devem suportar CRUD para todas as entidades (Clientes, Processos, Pagamentos, etc.) e realizar cálculos financeiros automáticos.
- Valide entradas (ex.: formato de CPF, CNPJ, telefone) e implemente tratamento de erros robusto.
- Garanta que os endpoints sejam otimizados para integração com o front-end React.js.

## Endpoints Principais
### Gerais
- `GET /health`: Verifica status do servidor.
- `POST /setup`: Inicializa o banco com dados complementares (Estado_Civil, Sexo, etc.).

### Clientes
- `POST /clientes/pf`: Cria novo Cliente Pessoa Física.
- `POST /clientes/pj`: Cria novo Cliente Pessoa Jurídica.
- `GET /clientes`: Lista todos os clientes (PF e PJ) com filtros (ex.: CPF, CNPJ, nome).
- `GET /clientes/{id}`: Retorna detalhes de um cliente.
- `PUT /clientes/{id}`: Atualiza dados de um cliente.
- `DELETE /clientes/{id}`: Remove um cliente (se não houver processos associados).
- `GET /clientes/{id}/whatsapp`: Retorna link WhatsApp (`http://wa.me/{telefone_whatsapp}`).

### Processos
- `POST /processos`: Cria novo processo (Processo, Processo no Êxito, Processo Híbrido).
- `GET /processos`: Lista processos com filtros (ex.: tipo, cliente, número CNJ).
- `GET /processos/{id}`: Retorna detalhes de um processo.
- `PUT /processos/{id}`: Atualiza dados de um processo.
- `GET /processos/{id}/whatsapp`: Retorna link WhatsApp do cliente associado.
- `GET /processos/metricas`: Retorna métricas (valores a receber por tipo, comparativos).

### Pagamentos
- `POST /pagamentos`: Cria novo pagamento (confirmação de parcela).
- `GET /pagamentos`: Lista pagamentos com filtros (ex.: processo, situação).
- `PUT /pagamentos/{id}`: Atualiza pagamento (ex.: data, comprovante).
- `GET /pagamentos/metricas`: Retorna gráficos e alertas (Vence Hoje, Em atraso, etc.).
- **Lógica de Situação**:
  - Calcula `situacao` com base em `data_vencimento` e `data_pagamento`:
    - "Em dia" (> 5 dias do vencimento).
    - "Próxima do Pagamento" (≤ 5 dias).
    - "Vence Hoje" (data atual = vencimento).
    - "Em atraso" (1 dia após vencimento).
    - "Super Atrasada" (> 30 dias após vencimento).
    - "Quitada" (todas as parcelas pagas).

### Financeiro
- `POST /financeiro/receitas`: Cria novo lançamento de receita.
- `POST /financeiro/despesas`: Cria novo lançamento de despesa.
- `POST /financeiro/despesas_variaveis`: Cria novo lançamento de despesa variável.
- `GET /financeiro`: Retorna resumo financeiro (Receitas, Despesas, Saldo, Inadimplência, Lucro Líquido).
- `GET /financeiro/fluxo_caixa`: Retorna fluxo de caixa com base em entradas e saídas.

### Relatórios
- `GET /relatorios/saldo_contas`: Retorna saldo por conta bancária.
- `GET /relatorios/recebimentos`: Retorna recebimentos por destino (PF/PJ).
- `GET /relatorios/saidas`: Retorna saídas por conta bancária e destino.
- `GET /relatorios/inadimplencia`: Retorna valor total de inadimplência.
- `GET /relatorios/dre`: Calcula DRE (Receitas - Despesas).
- `GET /relatorios/cac`: Calcula Custo de Aquisição de Clientes.
- `GET /relatorios/ranking_parceiros`: Retorna ranking de parceiros por indicações.

### Ticket Médio
- `GET /ticket_medio`: Retorna métricas e gráficos de Ticket Médio (Direito Privado e Previdenciário).
- `POST /ticket_medio`: Registra novo dado para cálculo de ticket médio.

### Dados Complementares
- `GET /dados_complementares/{tipo}`: Lista opções (ex.: Estado_Civil, Sexo, etc.).
- `POST /dados_complementares/{tipo}`: Adiciona nova opção (se aplicável).

## Regras de Negócio
- **Cálculos Financeiros**:
  - `valor_total_causa` = `valor_causa` + `valor_honorarios` + (`percentual_exito` * `valor_causa`).
  - Inadimplência: Soma de parcelas em "Em atraso" e "Super Atrasada".
  - Lucro Líquido: Receitas Totais - Despesas Totais.
  - Ticket Médio: Média de honorários por Espécie (Direito Privado/Previdenciário).
- **Validações**:
  - CPF: 11 dígitos, apenas números, único.
  - CNPJ: 14 dígitos, apenas números, único.
  - Telefone/WhatsApp: Formato `+55XX9XXXXYYYY`.
  - Uploads: Máx. 3MB, formatos JPG, PNG, PDF, Word.
- **Condições de Espécie**:
  - Se `grupo_acao` = "Direito Privado", `especie` inclui: Cível, Criminal, etc.
  - Se `grupo_acao` = "Direito Previdenciário", `especie` inclui: Aposentadoria Rural, Urbana, etc.

## Tarefas da Fase
1. Implemente todos os endpoints listados com FastAPI e SQLAlchemy.
2. Crie modelos Pydantic para validação de dados de entrada/saída.
3. Implemente triggers no SQLite para cálculos automáticos (ex.: `valor_total_causa`, `situacao` de pagamentos).
4. Teste cada endpoint com ferramentas como Postman ou Swagger (integrado ao FastAPI).
5. Garanta que os endpoints suportem filtros, paginação e ordenação para listas.

## Critérios de Sucesso
- Todos os endpoints implementados e testados.
- Cálculos financeiros automáticos funcionando corretamente.
- Validações de entrada robustas.
- Integração com banco de dados SQLite sem erros.
- Documentação Swagger gerada automaticamente pelo FastAPI.