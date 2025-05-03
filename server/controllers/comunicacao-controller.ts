import { Request, Response } from 'express';
import { db } from '../db';
import { eq, and, desc, sql, asc } from 'drizzle-orm';
import { canaisComunicacao, canaisComunicacaoMembros, mensagens, users } from '@shared/schema';
import { isDiscordConnected, sendMessageToDiscord, createDiscordChannel } from '../discord';

/**
 * Controlador para o sistema de comunicação interna
 */
export class ComunicacaoController {
  /**
   * Obtém todos os canais de comunicação disponíveis para o usuário atual
   * @param req Requisição
   * @param res Resposta
   */
  static async getCanais(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Não autorizado' });
        return;
      }

      // Buscar canais onde o usuário é membro ou os canais gerais
      const result = await db.select()
        .from(canaisComunicacao)
        .leftJoin(
          canaisComunicacaoMembros,
          and(
            eq(canaisComunicacaoMembros.canal_id, canaisComunicacao.id),
            eq(canaisComunicacaoMembros.usuario_id, req.user.id)
          )
        )
        .leftJoin(
          users,
          eq(canaisComunicacao.criado_por, users.id)
        )
        .where(
          and(
            eq(canaisComunicacao.ativo, true),
            sql`(
              ${canaisComunicacao.tipo} = 'geral' OR
              ${canaisComunicacaoMembros.usuario_id} = ${req.user.id}
            )`
          )
        )
        .orderBy(asc(canaisComunicacao.nome));

      // Consolidar os resultados do join em objetos de canal único
      const canaisMap = new Map();
      
      for (const row of result) {
        // Extrair o canal do resultado do join
        // Considerando a estrutura do join que retorna objetos aninhados
        const canal = {
          id: row.canais_comunicacao?.id,
          nome: row.canais_comunicacao?.nome,
          descricao: row.canais_comunicacao?.descricao,
          tipo: row.canais_comunicacao?.tipo,
          criado_por: row.canais_comunicacao?.criado_por,
          criado_em: row.canais_comunicacao?.criado_em,
          atualizado_em: row.canais_comunicacao?.atualizado_em,
          discord_channel_id: row.canais_comunicacao?.discord_channel_id,
          ativo: row.canais_comunicacao?.ativo,
          criadoPor: row.users || null,
          membros: []
        };
        
        // Adicionar membro se existir no join
        if (row.canais_comunicacao_membros) {
          canal.membros = [row.canais_comunicacao_membros];
        }
        
        if (!canaisMap.has(canal.id)) {
          canaisMap.set(canal.id, canal);
        }
      }
      
      // Converter para array
      const canais = Array.from(canaisMap.values());
      
      // Adicionar informações adicionais para cada canal
      const canaisComInfo = await Promise.all(
        canais.map(async (canal) => {
          // Buscar última mensagem
          const [ultimaMensagem] = await db
            .select()
            .from(mensagens)
            .where(eq(mensagens.canal_id, canal.id))
            .orderBy(desc(mensagens.enviada_em))
            .limit(1);

          // Contar mensagens não lidas
          const naoLidas = await db
            .select({ count: sql<number>`count(*)` })
            .from(mensagens)
            .where(
              and(
                eq(mensagens.canal_id, canal.id),
                // Verificar se o campo lido_por contém o ID do usuário sem usar placeholder
                sql`(${mensagens.lida_por} IS NULL OR NOT (${mensagens.lida_por}::jsonb ? ${req.user.id}))`
              )
            );

          return {
            ...canal,
            ultimaMensagem: ultimaMensagem || null,
            naoLidas: naoLidas[0]?.count || 0,
            discordConectado: canal.discord_channel_id ? isDiscordConnected() : false,
            papel: canal.membros[0]?.papel || 'membro',
          };
        })
      );

      res.json(canaisComInfo);
    } catch (error) {
      console.error('Erro ao obter canais de comunicação:', error);
      res.status(500).json({ error: 'Erro ao buscar canais de comunicação' });
    }
  }

  /**
   * Obtém detalhes de um canal específico
   * @param req Requisição
   * @param res Resposta
   */
  static async getCanal(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Não autorizado' });
        return;
      }

      const canalId = parseInt(req.params.id);
      
      const canal = await db.query.canaisComunicacao.findFirst({
        where: eq(canaisComunicacao.id, canalId),
        with: {
          membros: {
            with: {
              usuario: true,
            },
          },
          criadoPor: true,
        },
      });

      if (!canal) {
        res.status(404).json({ error: 'Canal não encontrado' });
        return;
      }

      // Verificar se o usuário tem acesso ao canal (se não for geral)
      if (canal.tipo !== 'geral') {
        const membro = canal.membros.find(m => m.usuario_id === req.user.id);
        if (!membro) {
          res.status(403).json({ error: 'Acesso negado a este canal' });
          return;
        }
      }

      // Informações extras
      const canalInfo = {
        ...canal,
        discordConectado: canal.discord_channel_id ? isDiscordConnected() : false,
        papel: canal.membros.find(m => m.usuario_id === req.user.id)?.papel || 'membro',
      };

      res.json(canalInfo);
    } catch (error) {
      console.error('Erro ao obter canal:', error);
      res.status(500).json({ error: 'Erro ao buscar detalhes do canal' });
    }
  }

  /**
   * Cria um novo canal de comunicação
   * @param req Requisição
   * @param res Resposta
   */
  static async criarCanal(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Não autorizado' });
        return;
      }

      const { nome, descricao, tipo, membros, integrarDiscord } = req.body;

      // Verificar dados
      if (!nome || !tipo) {
        res.status(400).json({ error: 'Nome e tipo são obrigatórios' });
        return;
      }

      // Se integração com Discord foi solicitada
      let discordChannelId = null;
      if (integrarDiscord) {
        discordChannelId = await createDiscordChannel(nome, descricao);
        if (!discordChannelId && integrarDiscord) {
          // Avisar, mas continuar
          console.warn(`Não foi possível criar canal Discord para '${nome}'`);
        }
      }

      // Inserir o canal
      const [novoCanal] = await db.insert(canaisComunicacao).values({
        nome,
        descricao,
        tipo,
        criado_por: req.user.id,
        discord_channel_id: discordChannelId,
      }).returning();

      // Adicionar o criador como admin
      await db.insert(canaisComunicacaoMembros).values({
        canal_id: novoCanal.id,
        usuario_id: req.user.id,
        papel: "admin" as const,
      });

      // Adicionar outros membros se especificados
      if (membros && Array.isArray(membros) && membros.length > 0) {
        const membroValues = membros.map(usuarioId => ({
          canal_id: novoCanal.id,
          usuario_id: usuarioId,
          papel: 'membro',
        }));

        await db.insert(canaisComunicacaoMembros).values(membroValues);
      }

      // Buscar o canal completo com seus membros
      const canalCompleto = await db.query.canaisComunicacao.findFirst({
        where: eq(canaisComunicacao.id, novoCanal.id),
        with: {
          membros: {
            with: {
              usuario: true,
            },
          },
          criadoPor: true,
        },
      });

      res.status(201).json(canalCompleto);
    } catch (error) {
      console.error('Erro ao criar canal:', error);
      res.status(500).json({ error: 'Erro ao criar canal de comunicação' });
    }
  }

  /**
   * Obtém as mensagens de um canal específico
   * @param req Requisição
   * @param res Resposta
   */
  static async getMensagens(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Não autorizado' });
        return;
      }

      const canalId = parseInt(req.params.id);
      const limite = parseInt(req.query.limite as string) || 50;
      const antes = req.query.antes ? new Date(req.query.antes as string) : null;
      
      // Verificar acesso ao canal
      const canal = await db.query.canaisComunicacao.findFirst({
        where: eq(canaisComunicacao.id, canalId),
        with: {
          membros: {
            where: eq(canaisComunicacaoMembros.usuario_id, req.user.id),
          },
        },
      });

      if (!canal) {
        res.status(404).json({ error: 'Canal não encontrado' });
        return;
      }

      // Verificar permissão (se não for canal geral)
      if (canal.tipo !== 'geral' && canal.membros.length === 0) {
        res.status(403).json({ error: 'Acesso negado a este canal' });
        return;
      }

      // Buscar mensagens e usuários em uma consulta só com SQL
      let sqlQuery = `
        SELECT m.*, u.id as u_id, u.username, u.nome_completo, u.email, u.papel
        FROM mensagens m
        JOIN users u ON m.usuario_id = u.id
        WHERE m.canal_id = ${canalId}
        ORDER BY m.enviada_em DESC
        LIMIT ${limite}
      `;
      
      // Adicionar filtro por data se especificado
      if (antes) {
        sqlQuery = `
          SELECT m.*, u.id as u_id, u.username, u.nome_completo, u.email, u.papel
          FROM mensagens m
          JOIN users u ON m.usuario_id = u.id
          WHERE m.canal_id = ${canalId} AND m.enviada_em < '${antes.toISOString()}'
          ORDER BY m.enviada_em DESC
          LIMIT ${limite}
        `;
      }

      const mensagensResult = await db.execute(sqlQuery);

      // Verificar se mensagensResult tem a propriedade rows
      const rows = Array.isArray(mensagensResult) ? mensagensResult : mensagensResult.rows || [];
      
      console.log('Número de mensagens encontradas:', rows.length);
      
      // Formatar as mensagens para incluir o objeto do usuário
      const mensagensCompletas = rows.map((row: any) => {
        const usuario = {
          id: row.u_id,
          username: row.username,
          nome_completo: row.nome_completo,
          email: row.email,
          papel: row.papel
        };
        
        // Remover as propriedades do usuário do objeto principal
        const { u_id, username, nome_completo, email, papel, ...mensagem } = row;
        
        return {
          ...mensagem,
          usuario
        };
      }).reverse(); // Reverter para ordem cronológica

      // Atualizar mensagens como lidas com sql direto
      try {
        await db.execute(`
          UPDATE mensagens 
          SET lida_por = CASE
            WHEN lida_por IS NULL THEN '[${req.user.id}]'::json
            WHEN NOT (lida_por::jsonb ? '${req.user.id}') THEN (lida_por::jsonb || '[${req.user.id}]'::jsonb)::json
            ELSE lida_por
          END
          WHERE canal_id = ${canalId} 
          AND (lida_por IS NULL OR NOT (lida_por::jsonb ? '${req.user.id}'))
        `);
      } catch (updateError) {
        console.error('Erro ao atualizar mensagens como lidas:', updateError);
        // Não falhar a operação principal por causa disso
      }

      res.json(mensagensCompletas);
    } catch (error) {
      console.error('Erro ao obter mensagens:', error);
      res.status(500).json({ error: 'Erro ao buscar mensagens do canal' });
    }
  }

  /**
   * Envia uma nova mensagem para um canal
   * @param req Requisição
   * @param res Resposta
   */
  static async enviarMensagem(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Não autorizado' });
        return;
      }

      const canalId = parseInt(req.params.id);
      const { conteudo, respondendo_a, anexos, mentions } = req.body;

      if (!conteudo || conteudo.trim() === '') {
        res.status(400).json({ error: 'Conteúdo da mensagem não pode ser vazio' });
        return;
      }

      // Verificar acesso ao canal
      const canal = await db.query.canaisComunicacao.findFirst({
        where: eq(canaisComunicacao.id, canalId),
        with: {
          membros: {
            where: eq(canaisComunicacaoMembros.usuario_id, req.user.id),
          },
        },
      });

      if (!canal) {
        res.status(404).json({ error: 'Canal não encontrado' });
        return;
      }

      // Verificar permissão (se não for canal geral)
      if (canal.tipo !== 'geral' && canal.membros.length === 0) {
        res.status(403).json({ error: 'Acesso negado a este canal' });
        return;
      }

      // Se estiver respondendo, verificar se a mensagem existe
      if (respondendo_a) {
        const mensagemOriginal = await db.query.mensagens.findFirst({
          where: and(
            eq(mensagens.id, respondendo_a),
            eq(mensagens.canal_id, canalId)
          ),
        });

        if (!mensagemOriginal) {
          res.status(404).json({ error: 'Mensagem original não encontrada' });
          return;
        }
      }

      // Preparar dados da mensagem
      const novaMensagemData = {
        canal_id: canalId,
        usuario_id: req.user.id,
        conteudo,
        respondendo_a: respondendo_a || null,
        anexos: anexos ? JSON.stringify(anexos) : null,
        mentions: mentions ? JSON.stringify(mentions) : null,
        lida_por: `[${req.user.id}]`, // Já marca como lida pelo remetente
      };

      // Salvar a mensagem
      const [novaMensagem] = await db.insert(mensagens)
        .values(novaMensagemData)
        .returning();

      // Se o canal tiver integração com Discord, enviar a mensagem
      let discordMessageId = null;
      if (canal.discord_channel_id) {
        // Se estiver respondendo, buscar o ID da mensagem no Discord
        let discordReplyMessageId = null;
        if (respondendo_a) {
          const mensagemOriginal = await db.query.mensagens.findFirst({
            where: eq(mensagens.id, respondendo_a),
          });
          discordReplyMessageId = mensagemOriginal?.discord_message_id || null;
        }

        // Formatar a mensagem para o Discord
        const discordContent = `**${req.user.nome_completo}**: ${conteudo}`;
        
        // Enviar a mensagem para o Discord
        discordMessageId = await sendMessageToDiscord(
          canalId, 
          discordContent, 
          discordReplyMessageId
        );

        // Se enviou com sucesso, atualizar o ID da mensagem Discord
        if (discordMessageId) {
          await db.update(mensagens)
            .set({ discord_message_id: discordMessageId })
            .where(eq(mensagens.id, novaMensagem.id));
          
          // Atualizar o objeto para retornar
          novaMensagem.discord_message_id = discordMessageId;
        }
      }

      // Buscar o usuário para incluir na resposta
      const usuario = await db.query.users.findFirst({
        where: eq(users.id, req.user.id),
      });

      // Responder com a mensagem completa
      res.status(201).json({
        ...novaMensagem,
        usuario,
      });
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      res.status(500).json({ error: 'Erro ao enviar mensagem' });
    }
  }

  /**
   * Adiciona um novo membro a um canal
   * @param req Requisição
   * @param res Resposta
   */
  static async adicionarMembro(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Não autorizado' });
        return;
      }

      const canalId = parseInt(req.params.id);
      const { usuario_id, papel } = req.body;

      if (!usuario_id) {
        res.status(400).json({ error: 'ID do usuário é obrigatório' });
        return;
      }

      // Verificar se o canal existe e se o usuário atual é admin
      const canal = await db.query.canaisComunicacao.findFirst({
        where: eq(canaisComunicacao.id, canalId),
        with: {
          membros: {
            where: eq(canaisComunicacaoMembros.usuario_id, req.user.id),
          },
        },
      });

      if (!canal) {
        res.status(404).json({ error: 'Canal não encontrado' });
        return;
      }

      // Verificar permissão (precisa ser admin)
      if (canal.membros.length === 0 || canal.membros[0].papel !== 'admin') {
        res.status(403).json({ error: 'Apenas administradores podem adicionar membros' });
        return;
      }

      // Verificar se o usuário a ser adicionado já é membro
      const membroExistente = await db.query.canaisComunicacaoMembros.findFirst({
        where: and(
          eq(canaisComunicacaoMembros.canal_id, canalId),
          eq(canaisComunicacaoMembros.usuario_id, usuario_id)
        ),
      });

      if (membroExistente) {
        // Atualizar papel se for diferente
        if (membroExistente.papel !== papel && papel) {
          await db.update(canaisComunicacaoMembros)
            .set({ papel })
            .where(eq(canaisComunicacaoMembros.id, membroExistente.id));
        }
        
        res.status(200).json({ ...membroExistente, papel: papel || membroExistente.papel });
        return;
      }

      // Adicionar o novo membro
      const [novoMembro] = await db.insert(canaisComunicacaoMembros)
        .values({
          canal_id: canalId,
          usuario_id,
          papel: (papel || "membro") as "admin" | "membro",
        })
        .returning();

      // Buscar informações do usuário
      const usuario = await db.query.users.findFirst({
        where: eq(users.id, usuario_id),
      });

      res.status(201).json({
        ...novoMembro,
        usuario,
      });
    } catch (error) {
      console.error('Erro ao adicionar membro:', error);
      res.status(500).json({ error: 'Erro ao adicionar membro ao canal' });
    }
  }

  /**
   * Remove um membro de um canal
   * @param req Requisição
   * @param res Resposta
   */
  static async removerMembro(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Não autorizado' });
        return;
      }

      const canalId = parseInt(req.params.id);
      const usuarioId = parseInt(req.params.usuarioId);

      // Verificar se o canal existe e se o usuário atual é admin
      const canal = await db.query.canaisComunicacao.findFirst({
        where: eq(canaisComunicacao.id, canalId),
        with: {
          membros: {
            where: eq(canaisComunicacaoMembros.usuario_id, req.user.id),
          },
        },
      });

      if (!canal) {
        res.status(404).json({ error: 'Canal não encontrado' });
        return;
      }

      // Verificar permissão (precisa ser admin ou o próprio usuário saindo)
      const isAdmin = canal.membros.length > 0 && canal.membros[0].papel === 'admin';
      const isSelf = usuarioId === req.user.id;

      if (!isAdmin && !isSelf) {
        res.status(403).json({ error: 'Permissão negada para remover este membro' });
        return;
      }

      // Não permitir que o último admin seja removido
      if (isAdmin && usuarioId === req.user.id) {
        // Contar quantos admins existem
        const admins = await db.select({ count: sql<number>`count(*)` })
          .from(canaisComunicacaoMembros)
          .where(
            and(
              eq(canaisComunicacaoMembros.canal_id, canalId),
              eq(canaisComunicacaoMembros.papel, 'admin')
            )
          );
        
        if (admins[0].count <= 1) {
          res.status(400).json({ 
            error: 'Não é possível sair do canal - você é o único administrador' 
          });
          return;
        }
      }

      // Remover o membro
      const resultado = await db.delete(canaisComunicacaoMembros)
        .where(
          and(
            eq(canaisComunicacaoMembros.canal_id, canalId),
            eq(canaisComunicacaoMembros.usuario_id, usuarioId)
          )
        );

      res.status(200).json({ success: true });
    } catch (error) {
      console.error('Erro ao remover membro:', error);
      res.status(500).json({ error: 'Erro ao remover membro do canal' });
    }
  }

  /**
   * Edita uma mensagem enviada pelo usuário
   * @param req Requisição
   * @param res Resposta
   */
  static async editarMensagem(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Não autorizado' });
        return;
      }

      const mensagemId = parseInt(req.params.mensagemId);
      const { conteudo } = req.body;

      if (!conteudo || conteudo.trim() === '') {
        res.status(400).json({ error: 'Conteúdo da mensagem não pode ser vazio' });
        return;
      }

      // Verificar se a mensagem existe e pertence ao usuário
      const mensagem = await db.query.mensagens.findFirst({
        where: eq(mensagens.id, mensagemId),
      });

      if (!mensagem) {
        res.status(404).json({ error: 'Mensagem não encontrada' });
        return;
      }

      if (mensagem.usuario_id !== req.user.id) {
        res.status(403).json({ error: 'Você só pode editar suas próprias mensagens' });
        return;
      }

      // Atualizar a mensagem
      const [mensagemAtualizada] = await db.update(mensagens)
        .set({
          conteudo,
          editada_em: new Date(),
        })
        .where(eq(mensagens.id, mensagemId))
        .returning();

      // Se a mensagem tem ID do Discord, atualizar lá também
      if (mensagem.discord_message_id) {
        const canal = await db.query.canaisComunicacao.findFirst({
          where: eq(canaisComunicacao.id, mensagem.canal_id),
        });

        if (canal?.discord_channel_id) {
          // Aqui você implementaria a edição no Discord, mas isso exigiria 
          // funcionalidade adicional no módulo discord.ts
          console.log(`Mensagem Discord ID ${mensagem.discord_message_id} precisaria ser atualizada`);
        }
      }

      // Buscar usuário para incluir na resposta
      const usuario = await db.query.users.findFirst({
        where: eq(users.id, mensagem.usuario_id),
      });

      res.json({
        ...mensagemAtualizada,
        usuario,
      });
    } catch (error) {
      console.error('Erro ao editar mensagem:', error);
      res.status(500).json({ error: 'Erro ao editar mensagem' });
    }
  }

  /**
   * Exclui uma mensagem enviada pelo usuário
   * @param req Requisição
   * @param res Resposta
   */
  static async excluirMensagem(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Não autorizado' });
        return;
      }

      const mensagemId = parseInt(req.params.mensagemId);

      // Verificar se a mensagem existe
      const mensagem = await db.query.mensagens.findFirst({
        where: eq(mensagens.id, mensagemId),
      });

      if (!mensagem) {
        res.status(404).json({ error: 'Mensagem não encontrada' });
        return;
      }

      // Verificar permissão (próprio usuário ou admin do canal)
      const isOwner = mensagem.usuario_id === req.user.id;
      
      if (!isOwner) {
        // Verificar se é admin do canal
        const membroAdmin = await db.query.canaisComunicacaoMembros.findFirst({
          where: and(
            eq(canaisComunicacaoMembros.canal_id, mensagem.canal_id),
            eq(canaisComunicacaoMembros.usuario_id, req.user.id),
            eq(canaisComunicacaoMembros.papel, 'admin')
          ),
        });

        if (!membroAdmin) {
          res.status(403).json({ 
            error: 'Você só pode excluir suas próprias mensagens ou ser admin do canal' 
          });
          return;
        }
      }

      // Excluir a mensagem
      await db.delete(mensagens)
        .where(eq(mensagens.id, mensagemId));

      res.json({ success: true });
    } catch (error) {
      console.error('Erro ao excluir mensagem:', error);
      res.status(500).json({ error: 'Erro ao excluir mensagem' });
    }
  }

  /**
   * Obtém todos os usuários que podem ser adicionados ao canal
   * @param req Requisição
   * @param res Resposta
   */
  static async getUsuariosDisponiveis(req: Request, res: Response): Promise<void> {
    try {
      if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Não autorizado' });
        return;
      }

      const canalId = parseInt(req.params.id);

      // Buscar usuários que não são membros do canal
      const usuariosDisponiveis = await db.select({
        id: users.id,
        username: users.username,
        nome_completo: users.nome_completo,
        email: users.email,
        papel: users.papel,
      })
      .from(users)
      .where(
        and(
          eq(users.ativo, true),
          sql`NOT EXISTS (
            SELECT 1 FROM ${canaisComunicacaoMembros}
            WHERE ${canaisComunicacaoMembros.canal_id} = ${canalId}
            AND ${canaisComunicacaoMembros.usuario_id} = ${users.id}
          )`
        )
      )
      .orderBy(asc(users.nome_completo));

      res.json(usuariosDisponiveis);
    } catch (error) {
      console.error('Erro ao buscar usuários disponíveis:', error);
      res.status(500).json({ error: 'Erro ao buscar usuários disponíveis' });
    }
  }
}