import { Request, Response } from 'express';
import { db } from '../db';
import { eq, and, desc, sql, isNull, not, or, inArray } from 'drizzle-orm';
import { 
  notificacoes, 
  notificacoesUsuarios,
  users
} from '@shared/schema';

/**
 * Utilitário para criar notificações por evento do sistema
 * @param titulo Título da notificação
 * @param mensagem Mensagem da notificação
 * @param tipo Tipo da notificação (tarefa, processo, financeiro, etc.)
 * @param prioridade Prioridade da notificação (baixa, media, alta, urgente)
 * @param usuarioId ID do usuário ou null para todos
 * @param contexto Contexto da notificação (opcional)
 * @param link Link associado à notificação (opcional)
 * @returns Promise com a notificação criada
 */
export async function criarNotificacaoEvento(
  titulo: string,
  mensagem: string,
  tipo: string,
  prioridade: string,
  usuarioId: number | null = null,
  contexto: any = null,
  link: string | null = null
): Promise<any> {
  try {
    const contextString = contexto ? JSON.stringify(contexto) : null;
    
    const [notificacao] = await db.insert(notificacoes)
      .values({
        titulo,
        mensagem,
        tipo,
        prioridade,
        usuario_id: usuarioId,
        contexto: contextString,
        link,
        data_criacao: new Date()
      })
      .returning();
      
    return notificacao;
  } catch (error) {
    console.error('Erro ao criar notificação de evento:', error);
    return null;
  }
}

/**
 * Controlador para o sistema de notificações
 */
export class NotificacoesController {
  /**
   * Busca todas as notificações para o usuário atual
   * @param req Requisição
   * @param res Resposta
   */
  static async getNotificacoes(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Não autorizado' });
        return;
      }

      const usuarioId = req.user.id;
      
      // Buscar notificações do usuário com informações de leitura
      const result = await db.execute(sql`
        SELECT n.*, 
               CASE WHEN nu.lida IS TRUE THEN TRUE ELSE FALSE END as lida,
               nu.id as registro_leitura_id
        FROM notificacoes n
        LEFT JOIN notificacoes_usuarios nu ON n.id = nu.notificacao_id AND nu.usuario_id = ${usuarioId}
        WHERE 
          (n.usuario_id = ${usuarioId} OR n.usuario_id IS NULL) 
          AND (n.data_expiracao IS NULL OR n.data_expiracao > CURRENT_TIMESTAMP)
        ORDER BY n.data_criacao DESC
        LIMIT 100
      `);
      
      res.status(200).json(result);
    } catch (error) {
      console.error('Erro ao buscar notificações:', error);
      res.status(500).json({ error: 'Erro ao buscar notificações' });
    }
  }

  /**
   * Cria uma nova notificação
   * @param req Requisição
   * @param res Resposta
   */
  static async criarNotificacao(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Não autorizado' });
        return;
      }

      const {
        titulo,
        mensagem,
        tipo,
        prioridade,
        link,
        usuario_id,
        usuarios_ids,
        contexto,
        data_expiracao
      } = req.body;

      if (!titulo || !mensagem || !tipo || !prioridade) {
        res.status(400).json({ error: 'Dados inválidos. Título, mensagem, tipo e prioridade são obrigatórios.' });
        return;
      }

      // Criar a notificação
      const [novaNotificacao] = await db.insert(notificacoes)
        .values({
          titulo,
          mensagem,
          tipo,
          prioridade,
          link: link || null,
          usuario_id: usuario_id || null,
          contexto: contexto ? JSON.stringify(contexto) : null,
          data_expiracao: data_expiracao ? new Date(data_expiracao) : null,
          data_criacao: new Date()
        })
        .returning();

      // Se houver IDs de usuários específicos, criar registros de leitura
      if (usuarios_ids && Array.isArray(usuarios_ids) && usuarios_ids.length > 0) {
        const registrosLeitura = usuarios_ids.map(id => ({
          notificacao_id: novaNotificacao.id,
          usuario_id: id,
          lida: false,
          data_leitura: null
        }));

        await db.insert(notificacoesUsuarios).values(registrosLeitura);
      }

      res.status(201).json(novaNotificacao);
    } catch (error) {
      console.error('Erro ao criar notificação:', error);
      res.status(500).json({ error: 'Erro ao criar notificação' });
    }
  }

  /**
   * Marca uma notificação como lida
   * @param req Requisição
   * @param res Resposta
   */
  static async marcarComoLida(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Não autorizado' });
        return;
      }

      const notificacaoId = parseInt(req.params.id);
      const usuarioId = req.user.id;

      if (isNaN(notificacaoId)) {
        res.status(400).json({ error: 'ID de notificação inválido' });
        return;
      }

      // Verificar se a notificação existe
      const notificacao = await db.query.notificacoes.findFirst({
        where: eq(notificacoes.id, notificacaoId)
      });

      if (!notificacao) {
        res.status(404).json({ error: 'Notificação não encontrada' });
        return;
      }

      // Verificar se já existe um registro de leitura
      const registroExistente = await db.query.notificacoesUsuarios.findFirst({
        where: and(
          eq(notificacoesUsuarios.notificacao_id, notificacaoId),
          eq(notificacoesUsuarios.usuario_id, usuarioId)
        )
      });

      if (registroExistente) {
        // Atualizar registro existente
        await db.update(notificacoesUsuarios)
          .set({ 
            lida: true,
            data_leitura: new Date()
          })
          .where(eq(notificacoesUsuarios.id, registroExistente.id));
      } else {
        // Criar novo registro
        await db.insert(notificacoesUsuarios)
          .values({
            notificacao_id: notificacaoId,
            usuario_id: usuarioId,
            lida: true,
            data_leitura: new Date()
          });
      }

      res.status(200).json({ success: true });
    } catch (error) {
      console.error('Erro ao marcar notificação como lida:', error);
      res.status(500).json({ error: 'Erro ao marcar notificação como lida' });
    }
  }

  /**
   * Marca todas as notificações do usuário como lidas
   * @param req Requisição
   * @param res Resposta
   */
  static async marcarTodasComoLidas(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Não autorizado' });
        return;
      }

      const usuarioId = req.user.id;

      // Buscar todas as notificações não lidas do usuário
      const notificacoesNaoLidas = await db.execute(sql`
        SELECT n.id
        FROM notificacoes n
        LEFT JOIN notificacoes_usuarios nu 
          ON n.id = nu.notificacao_id AND nu.usuario_id = ${usuarioId}
        WHERE 
          (n.usuario_id = ${usuarioId} OR n.usuario_id IS NULL)
          AND (nu.id IS NULL OR nu.lida = FALSE)
          AND (n.data_expiracao IS NULL OR n.data_expiracao > CURRENT_TIMESTAMP)
      `);

      // Para cada notificação não lida
      for (const row of notificacoesNaoLidas) {
        const notificacaoId = row.id;
        
        // Verificar se já existe um registro de leitura
        const registroExistente = await db.query.notificacoesUsuarios.findFirst({
          where: and(
            eq(notificacoesUsuarios.notificacao_id, notificacaoId),
            eq(notificacoesUsuarios.usuario_id, usuarioId)
          )
        });

        if (registroExistente) {
          // Atualizar registro existente
          await db.update(notificacoesUsuarios)
            .set({ 
              lida: true,
              data_leitura: new Date()
            })
            .where(eq(notificacoesUsuarios.id, registroExistente.id));
        } else {
          // Criar novo registro
          await db.insert(notificacoesUsuarios)
            .values({
              notificacao_id: notificacaoId,
              usuario_id: usuarioId,
              lida: true,
              data_leitura: new Date()
            });
        }
      }

      res.status(200).json({ success: true });
    } catch (error) {
      console.error('Erro ao marcar todas notificações como lidas:', error);
      res.status(500).json({ error: 'Erro ao marcar todas notificações como lidas' });
    }
  }

  /**
   * Remove uma notificação (apenas para o usuário atual)
   * @param req Requisição
   * @param res Resposta
   */
  static async removerNotificacao(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Não autorizado' });
        return;
      }

      const notificacaoId = parseInt(req.params.id);
      const usuarioId = req.user.id;

      if (isNaN(notificacaoId)) {
        res.status(400).json({ error: 'ID de notificação inválido' });
        return;
      }

      // Verificar se a notificação existe
      const notificacao = await db.query.notificacoes.findFirst({
        where: eq(notificacoes.id, notificacaoId)
      });

      if (!notificacao) {
        res.status(404).json({ error: 'Notificação não encontrada' });
        return;
      }

      // Verificar se o usuário é o proprietário
      if (notificacao.usuario_id !== null && notificacao.usuario_id !== usuarioId) {
        // Se o usuário não for o proprietário, marcar como removida no registro de leitura
        const registroExistente = await db.query.notificacoesUsuarios.findFirst({
          where: and(
            eq(notificacoesUsuarios.notificacao_id, notificacaoId),
            eq(notificacoesUsuarios.usuario_id, usuarioId)
          )
        });

        if (registroExistente) {
          await db.update(notificacoesUsuarios)
            .set({ removida: true })
            .where(eq(notificacoesUsuarios.id, registroExistente.id));
        } else {
          await db.insert(notificacoesUsuarios)
            .values({
              notificacao_id: notificacaoId,
              usuario_id: usuarioId,
              lida: true,
              data_leitura: new Date(),
              removida: true
            });
        }
      } else {
        // Se o usuário for o proprietário ou for notificação global, excluir a notificação
        await db.delete(notificacoes)
          .where(eq(notificacoes.id, notificacaoId));
      }

      res.status(200).json({ success: true });
    } catch (error) {
      console.error('Erro ao remover notificação:', error);
      res.status(500).json({ error: 'Erro ao remover notificação' });
    }
  }

  /**
   * Marca uma notificação como não lida
   * @param req Requisição
   * @param res Resposta
   */
  static async marcarComoNaoLida(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Não autorizado' });
        return;
      }

      const notificacaoId = parseInt(req.params.id);
      const usuarioId = req.user.id;

      if (isNaN(notificacaoId)) {
        res.status(400).json({ error: 'ID de notificação inválido' });
        return;
      }

      // Verificar se a notificação existe
      const notificacao = await db.query.notificacoes.findFirst({
        where: eq(notificacoes.id, notificacaoId)
      });

      if (!notificacao) {
        res.status(404).json({ error: 'Notificação não encontrada' });
        return;
      }

      // Verificar se já existe um registro de leitura
      const registroExistente = await db.query.notificacoesUsuarios.findFirst({
        where: and(
          eq(notificacoesUsuarios.notificacao_id, notificacaoId),
          eq(notificacoesUsuarios.usuario_id, usuarioId)
        )
      });

      if (registroExistente) {
        // Atualizar registro existente
        await db.update(notificacoesUsuarios)
          .set({ 
            lida: false,
            data_leitura: null
          })
          .where(eq(notificacoesUsuarios.id, registroExistente.id));
      } else {
        // Criar novo registro
        await db.insert(notificacoesUsuarios)
          .values({
            notificacao_id: notificacaoId,
            usuario_id: usuarioId,
            lida: false,
            data_leitura: null
          });
      }

      res.status(200).json({ success: true });
    } catch (error) {
      console.error('Erro ao marcar notificação como não lida:', error);
      res.status(500).json({ error: 'Erro ao marcar notificação como não lida' });
    }
  }

  /**
   * Obtém todas as notificações para a página dedicada
   * @param req Requisição
   * @param res Resposta
   */
  static async getTodasNotificacoes(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Não autorizado' });
        return;
      }

      const usuarioId = req.user.id;
      
      // Buscar todas as notificações do usuário com informações de leitura
      const result = await db.execute(sql`
        SELECT n.*, 
              CASE WHEN nu.lida IS TRUE THEN TRUE ELSE FALSE END as lida,
              nu.id as registro_leitura_id
        FROM notificacoes n
        LEFT JOIN notificacoes_usuarios nu ON n.id = nu.notificacao_id AND nu.usuario_id = ${usuarioId}
        WHERE 
          (n.usuario_id = ${usuarioId} OR n.usuario_id IS NULL) 
          AND (n.data_expiracao IS NULL OR n.data_expiracao > CURRENT_TIMESTAMP)
        ORDER BY n.data_criacao DESC
      `);
      
      res.status(200).json(result);
    } catch (error) {
      console.error('Erro ao buscar todas as notificações:', error);
      res.status(500).json({ error: 'Erro ao buscar todas as notificações' });
    }
  }

  /**
   * Obtém apenas notificações não lidas para a página dedicada
   * @param req Requisição
   * @param res Resposta
   */
  static async getNotificacoesNaoLidas(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Não autorizado' });
        return;
      }

      const usuarioId = req.user.id;
      
      // Buscar todas as notificações não lidas do usuário
      const result = await db.execute(sql`
        SELECT n.*, 
              CASE WHEN nu.lida IS TRUE THEN TRUE ELSE FALSE END as lida,
              nu.id as registro_leitura_id
        FROM notificacoes n
        LEFT JOIN notificacoes_usuarios nu ON n.id = nu.notificacao_id AND nu.usuario_id = ${usuarioId}
        WHERE 
          (n.usuario_id = ${usuarioId} OR n.usuario_id IS NULL) 
          AND (nu.id IS NULL OR nu.lida = FALSE)
          AND (n.data_expiracao IS NULL OR n.data_expiracao > CURRENT_TIMESTAMP)
        ORDER BY n.data_criacao DESC
      `);
      
      res.status(200).json(result);
    } catch (error) {
      console.error('Erro ao buscar notificações não lidas:', error);
      res.status(500).json({ error: 'Erro ao buscar notificações não lidas' });
    }
  }

  /**
   * Marca múltiplas notificações como lidas
   * @param req Requisição
   * @param res Resposta
   */
  static async marcarMultiplasComoLidas(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Não autorizado' });
        return;
      }

      const { ids } = req.body;
      
      if (!Array.isArray(ids) || ids.length === 0) {
        res.status(400).json({ error: 'IDs inválidos ou não fornecidos' });
        return;
      }
      
      const usuarioId = req.user.id;
      
      // Para cada ID na lista
      for (const notificacaoId of ids) {
        // Verificar se já existe um registro de leitura
        const registroExistente = await db.query.notificacoesUsuarios.findFirst({
          where: and(
            eq(notificacoesUsuarios.notificacao_id, notificacaoId),
            eq(notificacoesUsuarios.usuario_id, usuarioId)
          )
        });

        if (registroExistente) {
          // Atualizar registro existente
          await db.update(notificacoesUsuarios)
            .set({ 
              lida: true,
              data_leitura: new Date()
            })
            .where(eq(notificacoesUsuarios.id, registroExistente.id));
        } else {
          // Criar novo registro
          await db.insert(notificacoesUsuarios)
            .values({
              notificacao_id: notificacaoId,
              usuario_id: usuarioId,
              lida: true,
              data_leitura: new Date()
            });
        }
      }

      res.status(200).json({ 
        success: true, 
        message: 'Notificações marcadas como lidas com sucesso',
        ids
      });
    } catch (error) {
      console.error('Erro ao marcar múltiplas notificações como lidas:', error);
      res.status(500).json({ error: 'Erro ao marcar múltiplas notificações como lidas' });
    }
  }

  /**
   * Exclui múltiplas notificações
   * @param req Requisição
   * @param res Resposta
   */
  static async excluirMultiplasNotificacoes(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Não autorizado' });
        return;
      }

      const { ids } = req.body;
      
      if (!Array.isArray(ids) || ids.length === 0) {
        res.status(400).json({ error: 'IDs inválidos ou não fornecidos' });
        return;
      }
      
      const usuarioId = req.user.id;
      
      // Buscar notificações
      const notificacoesParaExcluir = await db.query.notificacoes.findMany({
        where: inArray(notificacoes.id, ids)
      });
      
      // Separar em notificações do usuário e notificações globais/de outros usuários
      const idsDoUsuario = notificacoesParaExcluir
        .filter(n => n.usuario_id === usuarioId)
        .map(n => n.id);
        
      const idsDeOutros = notificacoesParaExcluir
        .filter(n => n.usuario_id !== usuarioId)
        .map(n => n.id);
      
      // Para notificações do usuário, exclui a notificação completamente
      if (idsDoUsuario.length > 0) {
        // Excluir primeiro os registros de leitura relacionados
        await db.delete(notificacoesUsuarios)
          .where(inArray(notificacoesUsuarios.notificacao_id, idsDoUsuario));
          
        // Depois excluir as notificações
        await db.delete(notificacoes)
          .where(inArray(notificacoes.id, idsDoUsuario));
      }
      
      // Para notificações de outros ou globais, marca como removida apenas para este usuário
      for (const id of idsDeOutros) {
        // Verificar se já existe um registro de leitura
        const registroExistente = await db.query.notificacoesUsuarios.findFirst({
          where: and(
            eq(notificacoesUsuarios.notificacao_id, id),
            eq(notificacoesUsuarios.usuario_id, usuarioId)
          )
        });

        if (registroExistente) {
          // Atualizar registro existente
          await db.update(notificacoesUsuarios)
            .set({ removida: true })
            .where(eq(notificacoesUsuarios.id, registroExistente.id));
        } else {
          // Criar novo registro
          await db.insert(notificacoesUsuarios)
            .values({
              notificacao_id: id,
              usuario_id: usuarioId,
              lida: true,
              data_leitura: new Date(),
              removida: true
            });
        }
      }

      res.status(200).json({ 
        success: true, 
        message: 'Notificações excluídas com sucesso',
        ids
      });
    } catch (error) {
      console.error('Erro ao excluir múltiplas notificações:', error);
      res.status(500).json({ error: 'Erro ao excluir múltiplas notificações' });
    }
  }

  /**
   * Busca notificações de contexto para uma entidade específica
   * @param req Requisição
   * @param res Resposta
   */
  static async getNotificacoesContexto(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Não autorizado' });
        return;
      }

      const usuarioId = req.user.id;
      const { tipo, entidadeId } = req.query;

      if (!tipo) {
        res.status(400).json({ error: 'Tipo de contexto é obrigatório' });
        return;
      }

      let query = sql`
        SELECT n.*, 
               CASE WHEN nu.lida IS TRUE THEN TRUE ELSE FALSE END as lida,
               nu.id as registro_leitura_id
        FROM notificacoes n
        LEFT JOIN notificacoes_usuarios nu ON n.id = nu.notificacao_id AND nu.usuario_id = ${usuarioId}
        WHERE 
          (n.usuario_id = ${usuarioId} OR n.usuario_id IS NULL)
          AND (nu.removida IS NULL OR nu.removida = FALSE)
          AND (n.data_expiracao IS NULL OR n.data_expiracao > CURRENT_TIMESTAMP)
          AND n.tipo = ${tipo}
      `;

      if (entidadeId) {
        query = sql`
          ${query} AND n.contexto->>'entidadeId' = ${entidadeId}
        `;
      }

      query = sql`
        ${query} ORDER BY n.data_criacao DESC LIMIT 10
      `;

      const result = await db.execute(query);
      
      res.status(200).json(result);
    } catch (error) {
      console.error('Erro ao buscar notificações de contexto:', error);
      res.status(500).json({ error: 'Erro ao buscar notificações de contexto' });
    }
  }
  
  /**
   * Cria uma notificação para todos os usuários
   * @param req Requisição
   * @param res Resposta
   */
  static async criarNotificacaoGlobal(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Não autorizado' });
        return;
      }
      
      // Verificar se o usuário tem permissão de administrador
      if (req.user.papel !== 'administrador') {
        res.status(403).json({ error: 'Sem permissão para criar notificações globais' });
        return;
      }

      const {
        titulo,
        mensagem,
        tipo,
        prioridade,
        link,
        contexto,
        data_expiracao
      } = req.body;

      if (!titulo || !mensagem || !tipo || !prioridade) {
        res.status(400).json({ error: 'Dados inválidos. Título, mensagem, tipo e prioridade são obrigatórios.' });
        return;
      }

      // Criar a notificação global (sem usuário específico)
      const [novaNotificacao] = await db.insert(notificacoes)
        .values({
          titulo,
          mensagem,
          tipo,
          prioridade,
          link: link || null,
          usuario_id: null, // Notificação global
          contexto: contexto ? JSON.stringify(contexto) : null,
          data_expiracao: data_expiracao ? new Date(data_expiracao) : null,
          data_criacao: new Date()
        })
        .returning();

      res.status(201).json(novaNotificacao);
    } catch (error) {
      console.error('Erro ao criar notificação global:', error);
      res.status(500).json({ error: 'Erro ao criar notificação global' });
    }
  }
}