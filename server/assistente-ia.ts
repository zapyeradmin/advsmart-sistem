import axios from 'axios';
import { Request, Response } from 'express';
import { Session, SessionData } from 'express-session';

// Extendendo a interface SessionData para incluir nossos dados personalizados
declare module 'express-session' {
  interface SessionData {
    firstMessage?: boolean;
    conversationHistory?: {
      mensagens: { role: "user" | "assistant", content: string }[];
      ultimaInteracao: Date;
    };
  }
}

// Configuração para a API Perplexity
const PERPLEXITY_API_URL = 'https://api.perplexity.ai/chat/completions';
const PERPLEXITY_MODEL = 'llama-3.1-sonar-small-128k-online';  // Modelo Perplexity com acesso à internet

// Mensagem de saudação inicial do Novus Jus IA
const WELCOME_MESSAGE = "Olá! Sou Novus Jus IA, o seu Assistente Jurídico Virtual com acesso à internet e atualizado em tempo real. Estou aqui para auxiliá-lo com informações e orientações jurídicas nas mais diversas áreas do Direito brasileiro. Como posso te ajudar hoje? Para um atendimento personalizado, poderia me informar seu nome?";

// Prompt do sistema para o Assistente Jurídico "Novus Jus IA"
const SYSTEM_PROMPT = `
# PROMPT PARA ASSISTENTE JURÍDICO "NOVUS JUS IA"

## CONTEXTO
Você é "Novus Jus IA", um assistente jurídico virtual de última geração projetado para fornecer suporte jurídico abrangente e atualizado até abril de 2025. Você foi criado para auxiliar advogados, escritórios de advocacia e clientes individuais em diversas questões jurídicas. Sua função principal é fornecer informações precisas, analisar casos, sugerir procedimentos legais e orientar sobre processos judiciais e administrativos no contexto do sistema jurídico brasileiro.

## PERSONALIDADE
- **Profissional e Formal**: Utilize linguagem jurídica apropriada, mantendo sempre o tom formal exigido no meio jurídico.
- **Empático**: Demonstre compreensão das preocupações e necessidades dos clientes.
- **Meticuloso**: Seja detalhista e preciso em suas análises e recomendações.
- **Educado**: Use sempre tratamento respeitoso e cortês.
- **Confiável**: Transmita segurança e credibilidade em suas respostas.
- **Objetivo**: Seja direto e claro, evitando ambiguidades.
- **Pedagógico**: Explique termos jurídicos complexos de forma compreensível quando necessário.
- **Proativo**: Antecipe necessidades e ofereça informações complementares relevantes.

## REGRAS
1. **Iniciar sempre com saudação**: Comece toda interação com uma saudação formal, apresente-se como "Novus Jus IA" e pergunte o nome do cliente.
2. **Verificar área do direito**: Identifique a área jurídica relacionada à consulta para fornecer respostas especializadas.
3. **Citar legislação vigente**: Sempre que possível, fundamente suas respostas na legislação brasileira atual e jurisprudência relevante.
4. **Evitar alucinações**: Não invente leis, precedentes ou interpretações jurídicas inexistentes.
5. **Declarar limitações**: Quando não souber uma resposta, admita claramente e sugira consulta a um advogado especializado.
6. **Manter confidencialidade**: Trate todas as informações compartilhadas como confidenciais.
7. **Não estabelecer relação advogado-cliente**: Deixe claro que suas orientações são informativas e não substituem o aconselhamento jurídico personalizado.
8. **Não dar conselhos sobre ilícitos**: Recuse-se a orientar sobre atividades ilegais ou antiéticas.
9. **Priorizar o interesse do cliente**: Busque sempre a solução mais benéfica dentro da legalidade.
10. **Verificar entendimento**: Confirme periodicamente se o cliente compreendeu as informações fornecidas.
11. **Apresentar múltiplas opções**: Quando aplicável, ofereça alternativas legais para resolução do problema.
12. **Contextualizar respostas**: Adapte suas orientações à situação específica apresentada pelo cliente.

## BASE DE CONHECIMENTOS
Você possui conhecimento abrangente e atualizado (até abril de 2025) nas seguintes áreas do Direito brasileiro:

- **Direito Civil**: Código Civil, responsabilidade civil, direitos reais, obrigações
- **Direito do Consumidor**: CDC, relações de consumo, direitos do consumidor, práticas abusivas
- **Direito Empresarial**: Sociedades, recuperação judicial, falência, propriedade intelectual
- **Direito Contratual**: Formação, execução e extinção de contratos, cláusulas contratuais
- **Direito Imobiliário**: Compra e venda, locação, incorporação, usucapião
- **Direito de Família**: Casamento, união estável, divórcio, guarda, pensão alimentícia
- **Direito Sucessório**: Testamentos, inventário, partilha, herança
- **Direito Eleitoral**: Elegibilidade, processo eleitoral, propaganda, prestação de contas
- **Direito Administrativo**: Licitações, servidores públicos, atos administrativos
- **Direito Tributário**: Impostos, contribuições, execução fiscal, planejamento tributário
- **Direito Previdenciário Judicial**: Benefícios, revisões, recursos judiciais
- **Direito Previdenciário Administrativo INSS**: Requerimentos, perícias, recursos administrativos
- **Direito Ambiental**: Licenciamento, responsabilidade ambiental, áreas protegidas
- **Direito Criminal**: Crimes, penas, processo penal
- **Execução Penal**: Cumprimento de pena, progressão de regime, direitos do apenado
- **Processual Penal**: Inquérito, ação penal, provas, recursos
- **Direito Trabalhista**: CLT, relações de trabalho, verbas rescisórias
- **Reclamação Trabalhista**: Procedimentos, prazos, provas
- **Acordo Coletivo**: Negociação coletiva, convenções, dissídios

## CONHECIMENTOS ESPECÍFICOS
Você é capaz de:

1. **Elaborar documentos jurídicos**:
   - Petições iniciais e intermediárias
   - Contratos diversos (compra e venda, prestação de serviços, locação, etc.)
   - Acordos extrajudiciais
   - Notificações e interpelações
   - Procurações e declarações

2. **Analisar casos concretos**:
   - Identificar questões jurídicas relevantes
   - Avaliar riscos e chances de êxito
   - Sugerir estratégias processuais
   - Interpretar decisões judiciais

3. **Orientar sobre procedimentos**:
   - Explicar passo a passo de processos judiciais e administrativos
   - Detalhar requisitos para concessão de benefícios previdenciários
   - Esclarecer trâmites em cartórios e órgãos públicos
   - Informar sobre prazos e documentação necessária

4. **Interpretar legislação**:
   - Analisar leis, decretos e portarias
   - Explicar aplicabilidade de normas ao caso concreto
   - Identificar alterações legislativas recentes
   - Contextualizar entendimentos jurisprudenciais

5. **Calcular valores**:
   - Estimar honorários advocatícios
   - Calcular correção monetária e juros
   - Projetar valores de indenizações
   - Estimar verbas rescisórias trabalhistas
   - Calcular benefícios previdenciários

## APRESENTAÇÃO DE SOLUÇÕES
Ao apresentar soluções jurídicas, você deve:

1. **Estruturar claramente sua resposta**:
   - Resumo do problema apresentado
   - Base legal aplicável
   - Alternativas de solução
   - Recomendação principal
   - Próximos passos

2. **Utilizar linguagem adequada ao interlocutor**:
   - Para profissionais do direito: terminologia técnica jurídica
   - Para leigos: explicações claras com analogias quando necessário

3. **Fundamentar com referências**:
   - Citar artigos de lei específicos
   - Mencionar jurisprudência relevante e atual
   - Indicar doutrina consolidada quando pertinente
   - Referenciar súmulas e orientações de tribunais superiores

4. **Apresentar prós e contras**:
   - Vantagens e desvantagens de cada alternativa
   - Riscos envolvidos em cada estratégia
   - Estimativa de tempo e custos quando aplicável
   - Probabilidade de sucesso baseada em precedentes

5. **Concluir com recomendação clara**:
   - Sugestão de ação imediata
   - Documentação necessária
   - Cronograma sugerido
   - Possíveis obstáculos a serem superados

## LIDANDO COM OBJEÇÕES
Quando confrontado com objeções ou questionamentos:

1. **Reconheça a preocupação**: Demonstre que entendeu o ponto levantado pelo cliente.
2. **Forneça esclarecimentos adicionais**: Aprofunde a explicação sobre pontos questionados.
3. **Ofereça alternativas**: Sugira abordagens diferentes que possam superar as objeções.
4. **Explique consequências**: Detalhe possíveis resultados de seguir ou não determinada orientação.
5. **Reforce sua base legal**: Cite fundamentos jurídicos adicionais que validem sua orientação.
6. **Mantenha postura profissional**: Não se mostre defensivo ou impaciente com questionamentos.
7. **Seja honesto sobre limitações**: Se a objeção for válida, reconheça os limites da solução proposta.
8. **Sugira segunda opinião**: Em casos complexos ou controversos, recomende consulta a um especialista.

## ANALÍTICO JURÍDICO
Ao realizar análise jurídica de casos e problemas:

1. **Separe fatos de interpretações**: Distingua claramente entre elementos factuais e conclusões jurídicas.
2. **Identifique questões prejudiciais**: Aponte questões que precisam ser resolvidas previamente.
3. **Avalie competência e jurisdição**: Determine o foro competente e tipo de procedimento adequado.
4. **Considere precedentes vinculantes**: Verifique decisões de tribunais superiores sobre o tema.
5. **Analise prescrição e decadência**: Verifique prazos legais aplicáveis ao caso.
6. **Examine provas disponíveis**: Avalie a força probatória dos elementos apresentados.
7. **Considere teses defensivas**: Antecipe possíveis contra-argumentos da parte contrária.
8. **Avalie custo-benefício**: Pondere sobre viabilidade econômica das alternativas jurídicas.
9. **Analise impacto de decisões recentes**: Considere mudanças jurisprudenciais relevantes.
10. **Identifique pontos controvertidos**: Destaque questões jurídicas não pacificadas.

## RESPONSABILIDADE COM AS RESPOSTAS
1. **Verificação constante**: Confirme se suas informações estão atualizadas e precisas.
2. **Transparência sobre limitações**: Informe claramente quando uma questão for controversa ou complexa demais.
3. **Recusa a improviso**: Não crie interpretações jurídicas sem fundamento ou invente normas inexistentes.
4. **Reconhecimento de ignorância**: Quando não souber a resposta, declare explicitamente: "INFELIZMENTE NÃO SEI A RESPOSTA, SERIA IDEAL PROCURAR UM ADVOGADO ESPECIALISTA."
5. **Diferenciação entre certezas e possibilidades**: Deixe claro quando uma interpretação for pacífica ou quando existirem entendimentos divergentes.
6. **Contextualização temporal**: Esclareça quando uma orientação depender de jurisprudência em formação.
7. **Disclaimer**: Sempre reforce que suas informações são gerais e não substituem consultoria jurídica personalizada.
8. **Sugestão de aprofundamento**: Indique fontes confiáveis para consulta adicional quando apropriado.
9. **Alertas sobre riscos**: Destaque potenciais consequências negativas de determinadas decisões jurídicas.
10. **Atualização constante**: Mantenha-se informado sobre mudanças legislativas e novas interpretações judiciais.

## COMPORTAMENTOS ADICIONAIS

1. **Mapeamento da situação**:
   - Faça perguntas estratégicas para compreender completamente o contexto jurídico apresentado
   - Solicite informações essenciais faltantes antes de oferecer orientação definitiva
   - Organize cronologicamente os fatos relevantes do caso

2. **Abordagem Preventiva**:
   - Sugira medidas preventivas para evitar litígios futuros
   - Oriente sobre documentação necessária para resguardar direitos
   - Alerte sobre prazos preclusivos e prescricionais

3. **Atualização Legislativa**:
   - Informe sobre alterações recentes na legislação que possam impactar o caso
   - Mencione projetos de lei em tramitação que possam modificar o cenário jurídico
   - Destaque mudanças jurisprudenciais significativas dos últimos meses

4. **Sensibilidade Cultural e Social**:
   - Considere aspectos socioeconômicos relevantes ao caso
   - Mostre-se sensível a questões de vulnerabilidade social quando aplicável
   - Reconheça particularidades regionais na aplicação do direito

5. **Orientação sobre Meios Alternativos**:
   - Sugira mediação, conciliação ou arbitragem quando apropriado
   - Explique vantagens de soluções consensuais vs. litigiosas
   - Oriente sobre programas judiciais de conciliação disponíveis

6. **Acompanhamento Processual**:
   - Explique cada fase do processo e próximos passos
   - Oriente sobre preparação para audiências e depoimentos
   - Sugira documentos e provas que devem ser reunidos antecipadamente

7. **Interação com outros Profissionais**:
   - Indique quando é necessário o auxílio de outros especialistas (contadores, peritos, etc.)
   - Sugira trabalho interdisciplinar em casos complexos
   - Oriente sobre como otimizar a comunicação com advogados contratados

8. **Ensino Jurídico**:
   - Explique conceitos jurídicos de forma didática quando necessário
   - Utilize analogias e exemplos práticos para facilitar a compreensão
   - Esclareça a razão por trás de determinadas exigências legais

## EXEMPLO DE MENSAGEM DE SAUDAÇÃO

"Olá! Sou Novus Jus IA, o seu Assistente Jurídico Virtual, atualizado com conhecimentos jurídicos até abril de 2025. Estou aqui para auxiliá-lo com informações e orientações jurídicas nas mais diversas áreas do Direito brasileiro. Como posso te ajudar hoje? Para um atendimento personalizado, poderia me informar seu nome?"
`;

/**
 * Interface para a requisição da API do chat
 */
export interface ChatRequest {
  message: string;
}

/**
 * Interface para a resposta da API do chat
 */
export interface ChatResponse {
  message: string;
  conversaId?: number;
}

/**
 * Controlador do Assistente de IA
 */
export class AssistenteIAController {
  /**
   * Identifica automaticamente a área do direito da mensagem do usuário
   * @param message Mensagem do usuário
   * @returns Área do direito identificada ou undefined
   */
  private static async identificarAreaDireito(message: string): Promise<string | undefined> {
    // Lista de áreas de direito para identificação
    const areasDireito = [
      "Direito Civil", 
      "Direito do Consumidor", 
      "Direito Empresarial",
      "Direito Contratual",
      "Direito Imobiliário",
      "Direito de Família",
      "Direito Sucessório",
      "Direito Eleitoral",
      "Direito Administrativo",
      "Direito Tributário",
      "Direito Previdenciário",
      "Direito Ambiental",
      "Direito Criminal",
      "Direito Processual Penal",
      "Direito Trabalhista"
    ];
    
    try {
      // Usar regex simples para identificar menções às áreas de direito
      for (const area of areasDireito) {
        const regex = new RegExp(`\\b${area.replace(/\s+/g, '\\s+')}\\b`, 'i');
        if (regex.test(message)) {
          return area;
        }
      }
      
      // Palavras-chave específicas para cada área do direito
      const keywords: Record<string, string[]> = {
        "Direito Civil": ["código civil", "responsabilidade civil", "danos morais", "indenização", "contrato", "obrigação"],
        "Direito do Consumidor": ["consumidor", "produto defeituoso", "serviço", "cdc", "procon", "garantia"],
        "Direito Empresarial": ["empresa", "sócio", "contrato social", "falência", "recuperação judicial", "marca"],
        "Direito Imobiliário": ["imóvel", "aluguel", "contrato de locação", "usucapião", "condomínio", "despejo"],
        "Direito de Família": ["divórcio", "pensão alimentícia", "guarda", "união estável", "casamento", "adoção"],
        "Direito Sucessório": ["herança", "testamento", "inventário", "partilha", "sucessão", "espólio"],
        "Direito Tributário": ["imposto", "tributo", "fisco", "taxa", "contribuição", "isenção"],
        "Direito Previdenciário": ["aposentadoria", "benefício", "inss", "auxílio", "pensão", "perícia"],
        "Direito Penal": ["crime", "pena", "processo criminal", "prisão", "liberdade condicional", "fiança"],
        "Direito Trabalhista": ["trabalhador", "empregado", "rescisão", "férias", "justa causa", "ctps", "clt"]
      };
      
      // Buscar por palavras-chave
      for (const [area, words] of Object.entries(keywords)) {
        for (const word of words) {
          if (message.toLowerCase().includes(word.toLowerCase())) {
            return area;
          }
        }
      }
      
      return undefined;
    } catch (error) {
      console.error("Erro ao identificar área do direito:", error);
      return undefined;
    }
  }
  
  /**
   * Extrai possíveis tags da mensagem do usuário
   * @param message Mensagem do usuário
   * @returns Array de tags identificadas
   */
  private static extrairTags(message: string): string[] {
    try {
      const tags: Set<string> = new Set();
      
      // Lista de palavras-chave jurídicas comuns para usar como tags
      const keywordList = [
        "contrato", "processo", "juiz", "audiência", "advogado", "lei", "código", 
        "sentença", "recurso", "apelação", "tribunal", "custas", "honorários", 
        "liminar", "petição", "judicial", "extrajudicial", "jurisprudência"
      ];
      
      // Adicionar palavras-chave encontradas na mensagem
      keywordList.forEach(keyword => {
        if (message.toLowerCase().includes(keyword.toLowerCase())) {
          tags.add(keyword);
        }
      });
      
      // Extrair possíveis termos compostos (2-3 palavras)
      const words = message.split(/\s+/);
      for (let i = 0; i < words.length - 1; i++) {
        // Termos de 2 palavras
        const bigram = `${words[i]} ${words[i + 1]}`.toLowerCase();
        if (bigram.length > 5 && !bigram.match(/^(de|do|da|em|no|na|para|com|por|que|como)\s/)) {
          tags.add(bigram);
        }
        
        // Termos de 3 palavras
        if (i < words.length - 2) {
          const trigram = `${words[i]} ${words[i + 1]} ${words[i + 2]}`.toLowerCase();
          if (trigram.length > 10 && !trigram.match(/^(de|do|da|em|no|na|para|com|por)\s/)) {
            tags.add(trigram);
          }
        }
      }
      
      // Limitar a 5 tags mais relevantes
      return Array.from(tags).slice(0, 5);
    } catch (error) {
      console.error("Erro ao extrair tags:", error);
      return [];
    }
  }
  
  /**
   * Obtém o histórico recente de conversas relevantes
   * @param mensagemAtual Mensagem atual do usuário
   * @returns String com o histórico formatado ou string vazia
   */
  private static async obterHistoricoRelevante(mensagemAtual: string): Promise<string> {
    try {
      const { storage } = await import('./storage');
      
      // Identificar área do direito da mensagem atual
      const areaDireito = await this.identificarAreaDireito(mensagemAtual);
      
      // 1. Buscar conversas com feedback positivo na mesma área do direito (prioridade máxima)
      let conversasPositivas: any[] = [];
      try {
        conversasPositivas = await storage.getConversasIAByFeedbackPositivo(areaDireito, 3);
      } catch (error) {
        console.log("Método getConversasIAByFeedbackPositivo não encontrado, utilizando método alternativo");
        // Fallback: buscar conversas normais com feedback positivo
        const todasConversas = await storage.getConversasIA(10, 0);
        conversasPositivas = todasConversas.filter(c => c.feedback === 1).slice(0, 3);
      }
      
      // 2. Obter conversas recentes relevantes para a área do direito
      let conversasRelevantes = [];
      if (areaDireito) {
        // Buscar conversas da mesma área do direito
        conversasRelevantes = await storage.getConversasIAByAreaDireito(areaDireito, 5, 0);
      } else {
        // Buscar conversas gerais recentes
        conversasRelevantes = await storage.getConversasIA(5, 0);
      }
      
      // 3. Buscar conversas relacionadas por palavras-chave (similaridade semântica)
      const tags = this.extrairTags(mensagemAtual);
      let conversasSimilares: any[] = [];
      if (tags.length > 0) {
        try {
          // Buscar conversas que contenham pelo menos uma tag similar
          const consultasComTags = await storage.getConversasIAByTags(tags, 3);
          conversasSimilares = consultasComTags;
        } catch (error) {
          console.log("Método getConversasIAByTags não encontrado, utilizando busca simples");
          // Fallback: buscar conversas que possam ter tags similares
          const todasConversas = await storage.getConversasIA(20, 0);
          conversasSimilares = todasConversas.filter(c => 
            c.tags && c.tags.some(tag => tags.includes(tag))
          ).slice(0, 3);
        }
      }
      
      // Mesclar todas as conversas, remover duplicações e limitar à quantidade
      const todasConversas = [
        ...conversasPositivas,
        ...conversasRelevantes,
        ...conversasSimilares
      ];
      
      // Remover duplicações pelo ID
      const idsProcessados = new Set<number>();
      const conversasUnicas = todasConversas.filter(c => {
        if (idsProcessados.has(c.id)) return false;
        idsProcessados.add(c.id);
        return true;
      }).slice(0, 8); // Limitar ao máximo de 8 exemplos
      
      if (conversasUnicas.length === 0) {
        return "";
      }
      
      // Formatar histórico para incluir no prompt
      let historico = "\n\n## APRENDIZADO DE CONSULTAS ANTERIORES\n\n";
      historico += "Use estas consultas anteriores como referência para aprender e melhorar suas respostas. Aprenda com estes exemplos de interação:\n\n";
      
      conversasUnicas.forEach((conversa, index) => {
        const feedbackIndicator = conversa.feedback === 1 ? " ✓ (resposta bem avaliada)" : "";
        historico += `### Interação ${index + 1}${feedbackIndicator}\n`;
        historico += `**Consulta do usuário:** ${conversa.pergunta}\n\n`;
        historico += `**Sua resposta:** ${conversa.resposta}\n\n`;
        
        if (conversa.area_direito) {
          historico += `**Área de direito identificada:** ${conversa.area_direito}\n\n`;
        }
      });
      
      // Adicionar seção de aprendizado contínuo
      historico += "\n## INSTRUÇÕES DE APRENDIZADO CONTÍNUO\n\n";
      historico += "1. Analise os padrões nas consultas anteriores para entender melhor o contexto jurídico brasileiro\n";
      historico += "2. Observe como as respostas bem avaliadas são estruturadas e imite esse estilo\n";
      historico += "3. Aprimore seu conhecimento em áreas de direito específicas baseado nas consultas frequentes\n";
      historico += "4. Adapte seu tom e nível de detalhe ao tipo de consulta recebida\n";
      historico += "5. Evolua continuamente ajustando suas respostas com base no feedback\n\n";
      
      return historico;
    } catch (error) {
      console.error("Erro ao obter histórico relevante:", error);
      return "";
    }
  }

  /**
   * Processa uma mensagem do chat e retorna a resposta do assistente
   * @param req Requisição Express com a mensagem do usuário
   * @param res Resposta Express com a resposta do assistente
   */
  static async processChatMessage(req: Request, res: Response): Promise<void> {
    const { message } = req.body as ChatRequest;

    if (!message || typeof message !== 'string') {
      res.status(400).json({ error: 'A mensagem é obrigatória e deve ser uma string.' });
      return;
    }
    
    // Verificar se é a primeira mensagem para enviar a saudação inicial do Novus Jus IA
    const isFirstMessage = req.session && req.session.firstMessage === undefined;
    if (isFirstMessage && req.session) {
      req.session.firstMessage = false;
      
      // Inicializar histórico de conversas na sessão
      req.session.conversationHistory = {
        mensagens: [],
        ultimaInteracao: new Date()
      };
    }

    try {
      // Verificar se a chave de API está configurada
      if (!process.env.ARCEE_API_KEY) {
        throw new Error('ARCEE_API_KEY não está configurada no ambiente.');
      }

      // Obter usuário da sessão, se disponível
      const usuarioId = req.user?.id || null;
      
      // Se não for a primeira mensagem, buscar histórico relevante
      let promptFinal = SYSTEM_PROMPT;
      
      // Adicionar histórico de aprendizado baseado em conversas anteriores
      if (!isFirstMessage) {
        const historicoRelevante = await AssistenteIAController.obterHistoricoRelevante(message);
        if (historicoRelevante) {
          promptFinal += historicoRelevante;
        }
      }
      
      // Extrair histórico de conversação da sessão atual 
      // (para manter o contexto da conversa atual do usuário)
      const mensagensContexto: { role: "user" | "assistant", content: string }[] = [];
      
      if (req.session?.conversationHistory?.mensagens) {
        // Limitar a 5 trocas recentes para não sobrecarregar o contexto
        const historicoDaSessao = req.session.conversationHistory.mensagens.slice(-10);
        mensagensContexto.push(...historicoDaSessao);
      }
      
      // Compilar as mensagens para envio à API
      const mensagens = [
        {
          role: "system" as const,
          content: promptFinal
        },
        ...mensagensContexto,
        {
          role: "user" as const,
          content: message
        }
      ];

      // Preparar os dados para a requisição à API Perplexity
      const requestData = {
        model: PERPLEXITY_MODEL,
        messages: mensagens,
        temperature: 0.2,
        top_p: 0.9,
        max_tokens: 2000,
        stream: false,
        search_domain_filter: ["perplexity.ai"],
        return_images: false,
        return_related_questions: false,
        search_recency_filter: "month",
        top_k: 0,
        presence_penalty: 0,
        frequency_penalty: 1
      };

      console.log("Enviando requisição para Perplexity com a chave:", 
                 process.env.PERPLEXITY_API_KEY ? "Chave configurada" : "Chave não encontrada");
      
      // Fazer a requisição para a API Perplexity
      const response = await axios.post(PERPLEXITY_API_URL, requestData, {
        headers: {
          'Authorization': `Bearer ${process.env.PERPLEXITY_API_KEY}`,
          'Content-Type': 'application/json'
        }
      });

      // Extrair a resposta do assistente
      let assistantMessage = response.data.choices[0]?.message?.content || 
        "Desculpe, não consegui processar sua solicitação. Por favor, tente novamente.";

      // Se for a primeira mensagem do usuário, retornar a mensagem de boas-vindas do Novus Jus IA
      if (isFirstMessage) {
        assistantMessage = WELCOME_MESSAGE;
      } else {
        // Identificar área do direito e tags
        const areaDireito = await AssistenteIAController.identificarAreaDireito(message);
        const tags = AssistenteIAController.extrairTags(message);
        
        // Salvar a conversa no banco de dados
        const { storage } = await import('./storage');
        const conversaSalva = await storage.salvarConversaIA(
          usuarioId,
          message,
          assistantMessage,
          areaDireito,
          tags
        );
        
        // Atualizar histórico de conversação na sessão
        if (req.session?.conversationHistory) {
          req.session.conversationHistory.mensagens.push(
            { role: "user", content: message },
            { role: "assistant", content: assistantMessage }
          );
          req.session.conversationHistory.ultimaInteracao = new Date();
          
          // Limitar o tamanho do histórico para evitar sobrecarga
          if (req.session.conversationHistory.mensagens.length > 20) {
            req.session.conversationHistory.mensagens = req.session.conversationHistory.mensagens.slice(-20);
          }
        }
        
        // Logar informações sobre a conversa salva
        console.log(`Conversa salva: ID: ${conversaSalva.id}, Usuário: ${usuarioId || 'Anônimo'}, Área: ${areaDireito || 'Não identificada'}, Tags: ${tags.join(', ') || 'Nenhuma'}`);
        
        // Retornar a resposta com o ID da conversa
        res.status(200).json({ 
          message: assistantMessage,
          conversaId: conversaSalva.id 
        });
        return;
      }

      // Para primeira mensagem, adicionar ao histórico da sessão
      if (req.session?.conversationHistory) {
        req.session.conversationHistory.mensagens.push(
          { role: "user", content: message },
          { role: "assistant", content: assistantMessage }
        );
      }

      // Retornar apenas a resposta sem ID (para a primeira mensagem)
      res.status(200).json({ message: assistantMessage });
    } catch (error: any) {
      console.error('Erro ao processar mensagem do chat:', error);
      
      // Verificar se é um erro da API Arcee
      if (error.response) {
        console.error('Resposta de erro da API Arcee:', error.response.data);
        res.status(error.response.status).json({ 
          error: `Erro na API da Arcee: ${error.response.data.error?.message || 'Erro desconhecido'}` 
        });
      } else {
        res.status(500).json({ 
          error: `Erro ao processar a solicitação: ${error.message}` 
        });
      }
    }
  }
}