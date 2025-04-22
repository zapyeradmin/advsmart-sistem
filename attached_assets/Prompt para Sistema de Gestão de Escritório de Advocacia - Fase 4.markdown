# Prompt para Desenvolvimento de Sistema Web no Replit - Fase 4: Integração, Testes e Otimização

## Objetivo da Fase
Finalizar o sistema integrando front-end e back-end, realizar testes completos (unitários, integração, UX) e otimizar o desempenho no Replit. Garantir que todas as funcionalidades estejam funcionando conforme especificado, com cálculos financeiros automáticos e design fiel ao solicitado.

## Instruções Gerais
- Integre completamente o front-end (React.js) com o back-end (FastAPI) no Replit.
- Realize testes para validar funcionalidades, cálculos e usabilidade.
- Otimize o sistema para desempenho e escalabilidade no ambiente Replit.
- Valide o design UI/UX contra a imagem em anexo e as cores especificadas.

## Tarefas de Integração
1. **Conexão Front-end/Back-end**:
   - Configure chamadas às APIs FastAPI a partir do React.js (usar `axios` ou `fetch`).
   - Teste todas as rotas (CRUD, métricas, relatórios) em um ambiente integrado.
2. **Cálculos Financeiros**:
   - Valide cálculos automáticos (valor_total_causa, inadimplência, lucro líquido, ticket médio).
   - Teste triggers do SQLite para situações de pagamento e atualizações.
3. **Upload de Arquivos**:
   - Garanta que uploads (fotos, documentos, comprovantes) funcionem corretamente.
   - Valide limite de 3MB e formatos permitidos.
4. **WhatsApp**:
   - Teste links `http://wa.me/{telefone}` em todas as páginas relevantes.

## Testes
1. **Unitários**:
   - Back-end: Teste endpoints com `pytest` (valide respostas, erros, validações).
   - Front-end: Teste componentes React com `jest` e `react-testing-library`.
2. **Integração**:
   - Teste fluxos completos (ex.: cadastrar cliente → criar processo → confirmar pagamento).
   - Valide integração com banco de dados (inserções, atualizações, consultas).
3. **UX**:
   - Teste usabilidade em diferentes dispositivos (desktop, tablet, mobile).
   - Valide navegação, formulários e feedback visual.
4. **Desempenho**:
   - Teste tempo de resposta das APIs e carregamento das páginas.
   - Otimize consultas SQL e chamadas de API (ex.: use índices, cache).

## Otimizações
1. **Back-end**:
   - Implemente cache para consultas frequentes (ex.: métricas do Dashboard).
   - Otimize queries SQL com índices e joins eficientes.
2. **Front-end**:
   - Use lazy loading para componentes pesados (ex.: gráficos).
   - Minifique CSS/JS com ferramentas do Replit.
3. **Replit**:
   - Configure `replit.nix` para gerenciar dependências.
   - Ajuste configurações de memória/CPU no Replit para melhor desempenho.

## Validação do Design
- Compare o front-end com a imagem em anexo (estrutura visual).
- Confirme uso das cores `#081028`, `#0b1739`, `#d0d6ea`, `#0f9be2`.
- Valide sidebar fixa, cards com sombras, gráficos interativos e ícones SVG.

## Critérios de Sucesso
- Sistema totalmente integrado e funcional no Replit.
- Todos os testes (unitários, integração, UX) concluídos com sucesso.
- Cálculos financeiros automáticos validados.
- Design UI/UX fiel à especificação e responsivo.
- Sistema otimizado para desempenho no Replit.
- Documentação básica (README) com instruções para rodar o projeto.