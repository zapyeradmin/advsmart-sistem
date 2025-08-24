# ADVSMART IA - Sistema de Gestão Jurídica

## Overview
ADVSMART IA is a comprehensive management system for law firms, designed with a modern full-stack architecture. It aims to streamline operations by offering complete management of clients, legal processes, and finances. A key feature is the integrated AI assistant, "Novus Jus IA," which leverages advanced learning capabilities to provide legal insights. The system's business vision is to enhance efficiency and decision-making for legal professionals, offering a competitive edge in the legal tech market.

## User Preferences
- Interface exclusivamente em português brasileiro
- Formatações brasileiras (CPF, CNPJ, telefones, moeda)
- Foco em funcionalidades práticas jurídicas
- Sistema de notificações Discord removido por preferência
- Documentação técnica completa em português
- Prioridade em estabilidade sobre novos recursos
- Deploy recomendado em VPS própria (Hostinger)
- Backup automático e segurança reforçada

## System Architecture
ADVSMART IA employs a full-stack architecture. The frontend is built with **React 18.2.0 + TypeScript 5.x**, utilizing **Vite** for bundling, **Tailwind CSS** for styling, and **shadcn/ui** for UI components. **Wouter** handles routing, **TanStack React Query** manages server state, and **React Hook Form + Zod** are used for form validation.

The backend is developed with **Node.js 20.x + Express.js** in TypeScript. **Passport.js** provides secure authentication and session management. Data interaction is handled by **Drizzle ORM**, with **Zod** used for schema validation.

The system features robust modules for:
-   **Authentication:** Secure user login with bcrypt password hashing, persistent sessions, role-based access control (admin, usuario, guest), and protected routes.
-   **Client Management:** Full CRUD operations for individuals and legal entities, including CPF/CNPJ validation, photo uploads, and advanced search filters.
-   **Legal Process Management:** Comprehensive system for judicial processes with features like automatic deadline calculation, customizable alerts, visual timelines, and document uploads.
-   **Financial Dashboard:** Provides dynamic KPIs such as total revenue, operational costs, net profit, average ticket, and detailed financial reports visualized through charts (bar, line, pie) and dynamic tables.
-   **AI Assistant ("Novus Jus IA"):** Features include automatic legal area detection, context management (up to 20 messages), feedback-based learning, semantic search, and multi-API fallback (Perplexity, OpenAI, Claude). The AI stores conversations for future learning and categorizes queries by complexity.
-   **Notifications:** Although Discord notifications are removed based on user preference, the system has the capability for various notification types for critical alerts and events.

The directory structure organizes the codebase into `client` (frontend), `server` (backend), `shared` (common types and schemas), `migrations` (database migrations), `docs` (documentation), and `scripts` (automation). The system is designed for a recommended production environment on a VPS (e.g., Hostinger) using PM2 for process management, Nginx as a reverse proxy, and Let's Encrypt for SSL.

## External Dependencies
-   **Database:** PostgreSQL 14+ (currently using Neon.tech for development)
-   **AI APIs:**
    -   Perplexity API (sonar) - primary with real-time internet access
    -   OpenAI API (gpt-5) - alternative/fallback
    -   Anthropic Claude (optional/fallback)
-   **Authentication:** Passport.js
-   **Styling:** Tailwind CSS, shadcn/ui
-   **UI Components:** Recharts (for charts)

## Mudanças Recentes (Janeiro 2025)
- ✅ **Migração IA para Perplexity:** Sistema migrado de Arcee para Perplexity API com acesso à internet em tempo real
- ✅ **Modelo corrigido:** Alterado de 'llama-3.1-sonar-small-128k-online' (inválido) para 'sonar' (modelo oficial)
- ✅ **Acesso à internet:** Novus Jus IA agora consulta informações jurídicas atualizadas online
- ✅ **Busca em tempo real:** Legislação, jurisprudência e doutrina sempre atualizadas via internet
- ✅ **Documentação atualizada:** Arquivos instalacao.md, .env.example e replit.md atualizados
- ✅ **Sistema testado:** IA funcionando corretamente com Perplexity API
- ✅ **Fallbacks mantidos:** Sistema de fallback para OpenAI e Claude preservado
- ✅ **Funcionalidades preservadas:** Sistema de aprendizado, contexto e feedback mantidos