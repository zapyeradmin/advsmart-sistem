import { Client, Message, GatewayIntentBits, Events, TextChannel, ChannelType } from 'discord.js';
import { mensagens, users } from '@shared/schema';
import { db } from './db';
import { eq, sql } from 'drizzle-orm';

// Criar uma instância do cliente Discord
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    // NOTA: MessageContent é um intent privilegiado que deve ser ativado no portal do desenvolvedor do Discord
    // Em "Bot" -> "Privileged Gateway Intents" -> "Message Content Intent"
    GatewayIntentBits.MessageContent,
  ],
});

// Armazenar canais mapeados (canal interno -> canal Discord)
const channelMapping: Record<number, string> = {};

// Inicializa a conexão com o Discord
export async function initializeDiscord() {
  // Verificar se temos o token de bot
  if (!process.env.DISCORD_BOT_TOKEN) {
    console.warn('DISCORD_BOT_TOKEN não encontrado. Integração com Discord desativada.');
    return;
  }

  // Inicializar cliente Discord
  try {
    client.once(Events.ClientReady, () => {
      console.log(`Bot Discord conectado como ${client.user?.tag}`);
      loadChannelMapping();
    });

    // Lidar com mensagens recebidas do Discord
    client.on(Events.MessageCreate, async (message) => {
      // Ignorar mensagens do próprio bot
      if (message.author.bot) return;
      
      // Processar mensagens de canais mapeados
      await handleDiscordMessage(message);
    });

    // Login no Discord com o token do bot
    await client.login(process.env.DISCORD_BOT_TOKEN);
  } catch (error) {
    console.error('Erro ao conectar com o Discord:', error);
  }
}

// Carrega o mapeamento de canais do banco de dados
async function loadChannelMapping() {
  try {
    const canais = await db.query.canaisComunicacao.findMany({
      where: (canal) => sql`${canal.discord_channel_id} IS NOT NULL`,
    });
    
    for (const canal of canais) {
      if (canal.discord_channel_id) {
        channelMapping[canal.id] = canal.discord_channel_id;
      }
    }
    
    console.log(`Mapeamento de canais carregado (${Object.keys(channelMapping).length} canais mapeados)`);
  } catch (error) {
    console.error('Erro ao carregar mapeamento de canais:', error);
  }
}

// Manipula mensagens recebidas do Discord
async function handleDiscordMessage(message: Message) {
  try {
    // Encontrar o canal interno correspondente ao canal do Discord
    const internalChannelId = Object.entries(channelMapping)
      .find(([_, discordId]) => discordId === message.channelId)?.[0];
    
    if (!internalChannelId) return;
    
    // Buscar o usuário associado (por enquanto, usar um usuário padrão do sistema)
    const adminUsers = await db.select().from(users).where(eq(users.papel, 'admin')).limit(1);
    const adminUser = adminUsers[0];
    
    if (!adminUser) {
      console.error('Nenhum usuário admin encontrado para associar à mensagem do Discord');
      return;
    }
    
    // Converter anexos (attachments) para formato adequado
    const attachmentsList = Array.from(message.attachments.values()).map(a => ({ 
      url: a.url, 
      name: a.name || 'anexo', 
      size: a.size 
    }));
    
    // Salvar a mensagem no banco de dados
    const result = await db.insert(mensagens).values({
      canal_id: parseInt(internalChannelId),
      usuario_id: adminUser.id,
      conteudo: `[Discord] ${message.author.username}: ${message.content}`,
      discord_message_id: message.id,
      anexos: message.attachments.size > 0 
        ? JSON.stringify(attachmentsList) 
        : null,
    }).returning();
    
    const novaMensagem = result[0];
    
    console.log(`Mensagem do Discord salva: ID=${novaMensagem.id}`);
  } catch (error) {
    console.error('Erro ao processar mensagem do Discord:', error);
  }
}

// Envia uma mensagem para o Discord
export async function sendMessageToDiscord(
  internalChannelId: number, 
  content: string, 
  discordMessageId?: string,
): Promise<string | null> {
  try {
    const discordChannelId = channelMapping[internalChannelId];
    if (!discordChannelId) {
      console.log(`Canal ${internalChannelId} não tem mapeamento para Discord`);
      return null;
    }
    
    // Buscar o canal no Discord
    const channel = await client.channels.fetch(discordChannelId);
    
    if (!channel || channel.type !== ChannelType.GuildText) {
      console.error(`Canal Discord inválido: ${discordChannelId}`);
      return null;
    }
    
    const textChannel = channel as TextChannel;
    
    // Enviar a mensagem
    const sentMessage = await textChannel.send({
      content,
      reply: discordMessageId ? { messageReference: discordMessageId } : undefined,
    });
    
    return sentMessage.id;
  } catch (error) {
    console.error('Erro ao enviar mensagem para o Discord:', error);
    return null;
  }
}

// Cria um novo canal no Discord
export async function createDiscordChannel(
  name: string, 
  topic?: string
): Promise<string | null> {
  try {
    if (!client.isReady()) {
      console.error('Cliente Discord não está pronto');
      return null;
    }
    
    // Pegar o primeiro servidor disponível (guild)
    const guild = client.guilds.cache.first();
    if (!guild) {
      console.error('Nenhum servidor (guild) disponível');
      return null;
    }
    
    // Criar o canal
    const channel = await guild.channels.create({
      name: name.toLowerCase().replace(/\s+/g, '-'),
      type: ChannelType.GuildText,
      topic: topic || `Canal de comunicação interna - ${name}`,
    });
    
    console.log(`Canal Discord criado: ${channel.name} (${channel.id})`);
    return channel.id;
  } catch (error) {
    console.error('Erro ao criar canal Discord:', error);
    return null;
  }
}

// Verifica o estado da conexão com o Discord
export function isDiscordConnected(): boolean {
  return client.isReady();
}