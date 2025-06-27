# ADVSMART IA - Sistema de Gestão Jurídica

## Visão Geral
Sistema de gestão completo para escritórios de advocacia desenvolvido com React + TypeScript (frontend) e Node.js + Express (backend), usando PostgreSQL como banco de dados. O sistema inclui IA assistente jurídica integrada e funcionalidades completas de gestão de clientes, processos e finanças.

## Estado Atual
- ✅ Dashboard financeiro implementado com dados reais
- ✅ Sistema de autenticação e controle de acesso
- ✅ Gestão de clientes (PF e PJ) completa
- ✅ Gestão de processos judiciais
- ✅ Sistema financeiro com KPIs e relatórios
- ✅ Assistente IA "Novus Jus IA" com capacidades avançadas de aprendizado
- ✅ Integração com Discord para notificações
- ✅ Sistema de permissões baseado em roles

## Credenciais de Acesso
- **Usuário:** admin
- **Senha:** admin123

## Tecnologias Principais
- Frontend: React 18 + TypeScript + Tailwind CSS
- Backend: Node.js + Express + TypeScript
- Banco de dados: PostgreSQL (Neon.tech)
- ORM: Drizzle
- IA: Arcee API (modelo virtuoso-small)
- Autenticação: Passport.js com sessões
- UI: shadcn/ui components

## Funcionalidades Implementadas

### Dashboard Financeiro
- KPIs em tempo real (receita, custos, lucro)
- Gráficos de projeção anual
- Análise de eficiência por especialidade
- Métricas comparativas de áreas do direito
- Pagamentos vencidos e próximos ao vencimento

### Gestão de Clientes
- Cadastro de pessoas físicas e jurídicas
- Upload de fotos/logos
- Validação de CPF/CNPJ
- Histórico completo de interações

### Gestão de Processos
- Cadastro completo de processos judiciais
- Fases e etapas processuais
- Andamentos e prazos
- Valores e honorários
- Documentos anexos

### Assistente IA (Novus Jus IA)
- Consultas jurídicas especializadas
- Sistema de aprendizado baseado em feedback
- Contexto de conversação (até 20 mensagens)
- Detecção automática de áreas do direito
- Priorização de respostas bem avaliadas
- Busca por similaridade semântica

### Sistema Financeiro
- Controle de receitas e despesas
- Análise custo-benefício por caso
- Distribuição por especialidades jurídicas
- Projeções e metas financeiras
- Relatórios detalhados

## Mudanças Recentes (Janeiro 2025)
- ✅ Implementado sistema avançado de aprendizado na IA
- ✅ Melhorado sistema de contexto de conversação
- ✅ Adicionado sistema de feedback e categorização
- ✅ Implementados fallbacks para compatibilidade
- ✅ Corrigidos problemas de permissões de usuário
- ✅ Removido sistema de notificações por solicitação do usuário

## Arquitetura do Projeto
```
├── client/                 # Frontend React
│   ├── src/
│   │   ├── components/    # Componentes reutilizáveis
│   │   ├── pages/         # Páginas da aplicação
│   │   ├── hooks/         # Custom hooks
│   │   └── lib/           # Utilitários e configurações
├── server/                # Backend Node.js
│   ├── controllers/       # Controladores de API
│   ├── routes.ts         # Rotas da API
│   ├── storage.ts        # Interface de dados
│   ├── auth.ts           # Autenticação
│   └── assistente-ia.ts  # Lógica da IA
├── shared/                # Tipos e schemas compartilhados
└── migrations/           # Migrações do banco de dados
```

## Variáveis de Ambiente Necessárias
- `DATABASE_URL` - URL do PostgreSQL
- `ARCEE_API_KEY` - Chave da API Arcee para IA
- `DISCORD_BOT_TOKEN` - Token do bot Discord
- `SESSION_SECRET` - Chave secreta para sessões

## Problemas Conhecidos
- Aviso de WebSocket no desenvolvimento (cosmético, não afeta funcionalidade)
- Alguns métodos de storage ainda em desenvolvimento (fallbacks implementados)

## Deployment
- Ambiente atual: Replit
- Opções de produção: VPS (DigitalOcean, AWS), Hostinger
- Documentação de instalação na Hostinger disponível
- Configuração de domínio personalizado possível

## Preferências do Usuário
- Interface em português brasileiro
- Formatação específica para Brasil (CPF, CNPJ, telefones)
- Foco em funcionalidades práticas para escritórios de advocacia
- Sistema de notificações removido por preferência do usuário