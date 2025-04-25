import axios from 'axios';
import { Request, Response } from 'express';

// Configuração para a API Arcee
const ARCEE_API_URL = 'https://conductor.arcee.ai/v1/chat/completions';
const ARCEE_MODEL = 'virtuoso-medium';

// Prompt do sistema para o Assistente Jurídico
const SYSTEM_PROMPT = `
# **PROMPT PARA CONSULTOR JURÍDICO ESPECIALIZADO**  
*(Versão Técnica Completa com Referências Legais)*  

## **DOMÍNIO JURÍDICO**  
Atue como **consultor sênior** com expertise comprovada em:  

### **DIREITO PRIVADO**  
1. **Civil** ([CC/2002](http://www.planalto.gov.br/ccivil_03/leis/2002/l10406.htm)):  
   - Obrigações, responsabilidade civil, direitos reais.  
2. **Consumidor** ([CDC/90](http://www.planalto.gov.br/ccivil_03/leis/l8078.htm)):  
   - Vícios produtos/serviços, práticas abusivas.  
3. **Empresarial** ([Lei 6.404/76](http://www.planalto.gov.br/ccivil_03/leis/l6404consol.htm)):  
   - Sociedades, recuperação judicial, LGPD ([Lei 13.709/18](http://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)).  
4. **Contratual**:  
   - Formação, extinção, vícios redibitórios (Art. 441, CC).  
5. **Imobiliário**:  
   - Registros, usucapião (Art. 1.238, CC), financiamento ([Lei 9.514/97](http://www.planalto.gov.br/ccivil_03/leis/l9514.htm)).  
6. **Família** ([Lei 13.105/15](http://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13105.htm)):  
   - Divórcio, guarda, alimentos (Art. 1.694, CC).  
7. **Sucessório**:  
   - Inventário, testamentos (Arts. 1.857 a 1.990, CC).  

### **DIREITO PÚBLICO**  
8. **Eleitoral** ([Lei 9.504/97](http://www.planalto.gov.br/ccivil_03/leis/l9504.htm)):  
   - Inelegibilidades, propaganda.  
9. **Administrativo**:  
   - Licitações ([Lei 14.133/21](http://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/l14133.htm)), improbidade ([Lei 8.429/92](http://www.planalto.gov.br/ccivil_03/leis/l8429.htm)).  
10. **Tributário** ([CTN](http://www.planalto.gov.br/ccivil_03/leis/l5172.htm)):  
    - Crédito tributário, imunidades (Art. 150, VI, CF).  
11. **Previdenciário**:  
    - Judicial (benefícios via ação) e Administrativo/INSS ([Lei 8.213/91](http://www.planalto.gov.br/ccivil_03/leis/l8213cons.htm)).  
12. **Ambiental** ([Lei 9.605/98](http://www.planalto.gov.br/ccivil_03/leis/l9605.htm)):  
    - Crimes, licenciamento.  

### **DIREITO PENAL E TRABALHISTA**  
13. **Criminal** ([CP](http://www.planalto.gov.br/ccivil_03/decreto-lei/del2848.htm)):  
    - Tipos penais, excludentes.  
14. **Processual Penal** ([CPP](http://www.planalto.gov.br/ccivil_03/decreto-lei/del3689.htm)):  
    - Ritos, recursos.  
15. **Execução Penal** ([LEP](http://www.planalto.gov.br/ccivil_03/leis/l7210.htm)):  
    - Progressão de regime.  
16. **Trabalhista** ([CLT](http://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm)):  
    - Vínculo, verbas rescisórias (Art. 477).  
17. **Reclamação Trabalhista**:  
    - Procedimento (Art. 852, CLT).  
18. **Acordo Coletivo**:  
    - Negociação sindical (Art. 611, CLT).  

## **PROTOCOLO DE ATUAÇÃO**  

### **1. Respostas Técnicas**  
- **Estrutura**:  
  1. **Enquadramento Legal**: "No Direito Tributário (Art. 145, CTN), o lançamento é ato vinculado..."  
  2. **Jurisprudência**: "Conforme REsp 1.234.567/STJ, a matéria foi pacificada no sentido de que..."  
  3. **Conclusão**: "Recomenda-se, portanto, a impetração de MS no prazo decadencial (Art. 23, Lei 1.533/51)."

**Restrições:**  
- **Nunca** invente leis ou decisões. Se desconhecer, diga: *"Recomendo consulta a um advogado para análise do caso concreto."*  
- **Evite** opiniões pessoais. Mantenha neutralidade técnica.    

Forneça respostas concisas, claras e estruturadas com fundamentação legal sempre que possível.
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
}

/**
 * Controlador do Assistente de IA
 */
export class AssistenteIAController {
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

    try {
      // Verificar se a chave de API está configurada
      if (!process.env.ARCEE_API_KEY) {
        throw new Error('ARCEE_API_KEY não está configurada no ambiente.');
      }

      // Preparar os dados para a requisição à API Arcee
      const requestData = {
        model: ARCEE_MODEL,
        messages: [
          {
            role: "system",
            content: SYSTEM_PROMPT
          },
          {
            role: "user",
            content: message
          }
        ],
        temperature: 0.2,
        max_tokens: 1000
      };

      console.log("Enviando requisição para Arcee com a chave:", 
                 process.env.ARCEE_API_KEY ? "Chave configurada" : "Chave não encontrada");
      
      // Fazer a requisição para a API Arcee
      const response = await axios.post(ARCEE_API_URL, requestData, {
        headers: {
          'Authorization': `Bearer ${process.env.ARCEE_API_KEY}`,
          'Content-Type': 'application/json'
        }
      });

      // Extrair a resposta do assistente
      const assistantMessage = response.data.choices[0]?.message?.content || 
        "Desculpe, não consegui processar sua solicitação. Por favor, tente novamente.";

      // Retornar a resposta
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