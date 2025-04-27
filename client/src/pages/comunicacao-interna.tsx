import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import {
  MessageSquare,
  Users,
  Send,
  Plus,
  Edit,
  Trash2,
  BellRing,
  UserPlus,
  ChevronRight,
  MoreVertical,
  MessageCircleWarning,
  Paperclip,
  Pencil,
  X,
  CheckCircle,
  Loader2,
  LogOut,
  Sparkles,
  BotMessageSquare,
  Check
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { format, formatDistance } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SiDiscord } from 'react-icons/si';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Sidebar } from '@/components/ui/sidebar';
import { Textarea } from '@/components/ui/textarea';

// Definir tipos
interface Canal {
  id: number;
  nome: string;
  descricao: string | null;
  tipo: string;
  criado_por: number;
  criado_em: string;
  ativo: boolean;
  discord_channel_id: string | null;
  ultimaMensagem?: Mensagem;
  naoLidas?: number;
  discordConectado?: boolean;
  papel?: string;
  membros: CanalMembro[];
  criadoPor: User;
}

interface CanalMembro {
  id: number;
  canal_id: number;
  usuario_id: number;
  papel: string;
  notificacoes_ativas: boolean;
  adicionado_em: string;
  usuario?: User;
}

interface Mensagem {
  id: number;
  canal_id: number;
  usuario_id: number;
  conteudo: string;
  enviada_em: string;
  editada_em: string | null;
  respondendo_a: number | null;
  discord_message_id: string | null;
  lida_por: number[];
  anexos: string | null;
  mentions: string | null;
  usuario?: User;
}

interface User {
  id: number;
  username: string;
  nome_completo: string;
  email: string;
  papel: string;
  foto?: string | null;
}

// Formulário para criar novo canal
const canalFormSchema = z.object({
  nome: z.string().min(3, {
    message: 'O nome do canal deve ter pelo menos 3 caracteres',
  }),
  descricao: z.string().optional(),
  tipo: z.enum(['geral', 'privado', 'projeto']),
  membros: z.array(z.number()).optional(),
  integrarDiscord: z.boolean().default(false),
});

// Componente de formulário para criar canal
function NovoCanal({ onClose }: { onClose: () => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isMembersOpen, setIsMembersOpen] = useState(false);
  const { user } = useAuth();

  // Lista de membros disponíveis para adicionar a um canal
  const { data: usuariosDisponiveis } = useQuery({
    queryKey: ['/api/usuarios'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/usuarios');
      return await response.json();
    }
  });

  const criarCanalMutation = useMutation({
    mutationFn: async (data: z.infer<typeof canalFormSchema>) => {
      const response = await apiRequest('POST', '/api/comunicacao/canais', data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/comunicacao/canais'] });
      toast({
        title: 'Canal criado com sucesso',
        description: 'O novo canal de comunicação foi criado e está disponível.',
      });
      onClose();
    },
    onError: (error) => {
      toast({
        title: 'Erro ao criar canal',
        description: `Ocorreu um erro ao criar o canal: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  const form = useForm<z.infer<typeof canalFormSchema>>({
    resolver: zodResolver(canalFormSchema),
    defaultValues: {
      nome: '',
      descricao: '',
      tipo: 'geral',
      membros: [],
      integrarDiscord: false,
    },
  });

  function onSubmit(values: z.infer<typeof canalFormSchema>) {
    criarCanalMutation.mutate(values);
  }

  const selectedMembers = form.watch('membros') || [];
  const isMutating = criarCanalMutation.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="nome"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome do Canal</FormLabel>
              <FormControl>
                <Input placeholder="Nome do canal" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="descricao"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descrição</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Descreva o propósito deste canal" 
                  {...field} 
                  value={field.value || ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="tipo"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo de Canal</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo de canal" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="geral">Geral (Todos podem acessar)</SelectItem>
                  <SelectItem value="privado">Privado (Apenas membros convidados)</SelectItem>
                  <SelectItem value="projeto">Projeto (Relacionado a um caso/projeto)</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {form.watch('tipo') !== 'geral' && (
          <FormField
            control={form.control}
            name="membros"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Membros</FormLabel>
                <FormControl>
                  <div className="space-y-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsMembersOpen(!isMembersOpen)}
                      className="w-full flex justify-between"
                    >
                      <span>
                        {selectedMembers.length
                          ? `${selectedMembers.length} membros selecionados`
                          : 'Selecionar membros'}
                      </span>
                      <ChevronRight className={`h-4 w-4 transition-transform ${isMembersOpen ? 'rotate-90' : ''}`} />
                    </Button>
                    
                    {isMembersOpen && (
                      <Card className="mt-2">
                        <CardContent className="p-2">
                          <ScrollArea className="h-40">
                            <div className="space-y-1">
                              {usuariosDisponiveis?.filter((u: User) => u.id !== user?.id).map((usuario: User) => (
                                <div 
                                  key={usuario.id} 
                                  className="flex items-center space-x-2 p-2 hover:bg-muted rounded-md cursor-pointer"
                                  onClick={() => {
                                    const current = selectedMembers;
                                    const isSelected = current.includes(usuario.id);
                                    const newSelection = isSelected
                                      ? current.filter(id => id !== usuario.id)
                                      : [...current, usuario.id];
                                    
                                    form.setValue('membros', newSelection);
                                  }}
                                >
                                  <div className="flex-shrink-0">
                                    <Avatar className="h-7 w-7">
                                      <AvatarFallback>{usuario.nome_completo.substring(0, 2).toUpperCase()}</AvatarFallback>
                                    </Avatar>
                                  </div>
                                  <div className="flex-grow">
                                    <div className="text-sm font-medium">{usuario.nome_completo}</div>
                                    <div className="text-xs text-muted-foreground">{usuario.papel}</div>
                                  </div>
                                  <div className="flex-shrink-0">
                                    {selectedMembers.includes(usuario.id) && <CheckCircle className="h-4 w-4 text-primary" />}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </ScrollArea>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <FormField
          control={form.control}
          name="integrarDiscord"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
              <div className="space-y-0.5">
                <FormLabel>Integrar com Discord</FormLabel>
                <div className="text-sm text-muted-foreground">
                  Criar um canal no Discord e sincronizar mensagens
                </div>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <div className="flex justify-end space-x-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={isMutating}>
            {isMutating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Criar Canal
          </Button>
        </div>
      </form>
    </Form>
  );
}

// Componente para exibir um canal na lista
function CanalItem({ 
  canal, 
  isActive, 
  onClick 
}: { 
  canal: Canal; 
  isActive: boolean; 
  onClick: () => void 
}) {
  const lastMessage = canal.ultimaMensagem;
  const hasUnread = canal.naoLidas && canal.naoLidas > 0;

  return (
    <div 
      className={`flex items-center space-x-3 p-3 rounded-md cursor-pointer hover:bg-muted transition-colors ${isActive ? 'bg-muted' : ''}`}
      onClick={onClick}
    >
      <div className="flex-shrink-0 relative">
        <Avatar>
          <AvatarFallback>{canal.nome.substring(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
        {canal.discord_channel_id && (
          <div className="absolute -bottom-1 -right-1 bg-background rounded-full p-[2px]">
            <SiDiscord className={`h-3.5 w-3.5 ${canal.discordConectado ? 'text-blue-500' : 'text-gray-400'}`} />
          </div>
        )}
      </div>
      <div className="flex-grow min-w-0">
        <div className="flex items-center justify-between">
          <div className="font-medium truncate">{canal.nome}</div>
          <div className="flex-shrink-0">
            {hasUnread && (
              <Badge variant="default" className="text-xs">
                {canal.naoLidas}
              </Badge>
            )}
          </div>
        </div>
        <div className="text-xs text-muted-foreground truncate">
          {lastMessage ? (
            <>
              <span className="font-medium">{lastMessage.usuario?.nome_completo?.split(' ')[0]}</span>: {lastMessage.conteudo}
            </>
          ) : (
            canal.descricao || "Nenhuma mensagem"
          )}
        </div>
      </div>
    </div>
  );
}

// Componente que mostra as mensagens de um canal
function MensagensCanal({ canalId }: { canalId: number }) {
  const { user } = useAuth();
  const [mensagem, setMensagem] = useState('');
  const [respondendoA, setRespondendoA] = useState<Mensagem | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Buscar informações do canal
  const { data: canal, isLoading: isLoadingCanal } = useQuery({
    queryKey: [`/api/comunicacao/canais/${canalId}`],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/comunicacao/canais/${canalId}`);
      return await response.json();
    }
  });
  
  // Buscar mensagens do canal
  const { data: mensagens, isLoading: isLoadingMensagens } = useQuery({
    queryKey: [`/api/comunicacao/canais/${canalId}/mensagens`],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/comunicacao/canais/${canalId}/mensagens`);
      return await response.json();
    },
    refetchInterval: 5000 // Atualizar a cada 5 segundos
  });
  
  // Enviar nova mensagem
  const enviarMensagemMutation = useMutation({
    mutationFn: async (data: { conteudo: string; respondendo_a?: number | null }) => {
      const response = await apiRequest('POST', `/api/comunicacao/canais/${canalId}/mensagens`, data);
      return await response.json();
    },
    onSuccess: () => {
      setMensagem('');
      setRespondendoA(null);
      queryClient.invalidateQueries({ queryKey: [`/api/comunicacao/canais/${canalId}/mensagens`] });
      queryClient.invalidateQueries({ queryKey: ['/api/comunicacao/canais'] });
    },
    onError: (error) => {
      toast({
        title: 'Erro ao enviar mensagem',
        description: `Ocorreu um erro: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  // Editar mensagem
  const editarMensagemMutation = useMutation({
    mutationFn: async ({ mensagemId, conteudo }: { mensagemId: number; conteudo: string }) => {
      const response = await apiRequest('PUT', `/api/comunicacao/mensagens/${mensagemId}`, { conteudo });
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/comunicacao/canais/${canalId}/mensagens`] });
    },
    onError: (error) => {
      toast({
        title: 'Erro ao editar mensagem',
        description: `Ocorreu um erro: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  // Excluir mensagem
  const excluirMensagemMutation = useMutation({
    mutationFn: async (mensagemId: number) => {
      const response = await apiRequest('DELETE', `/api/comunicacao/mensagens/${mensagemId}`);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/comunicacao/canais/${canalId}/mensagens`] });
    },
    onError: (error) => {
      toast({
        title: 'Erro ao excluir mensagem',
        description: `Ocorreu um erro: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  // Rolar para o final da lista de mensagens quando novas mensagens chegarem
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [mensagens]);

  // Formatar anexos das mensagens
  const formatarAnexos = (anexosJson: string | null) => {
    if (!anexosJson) return null;
    try {
      return JSON.parse(anexosJson);
    } catch (e) {
      return null;
    }
  };

  const handleEnviarMensagem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mensagem.trim()) return;
    
    enviarMensagemMutation.mutate({
      conteudo: mensagem,
      respondendo_a: respondendoA?.id || null,
    });
  };

  const [editandoMensagem, setEditandoMensagem] = useState<{ id: number; conteudo: string } | null>(null);

  const handleEditarMensagem = (mensagem: Mensagem) => {
    setEditandoMensagem({
      id: mensagem.id,
      conteudo: mensagem.conteudo,
    });
  };

  const handleSalvarEdicao = () => {
    if (editandoMensagem) {
      editarMensagemMutation.mutate({
        mensagemId: editandoMensagem.id,
        conteudo: editandoMensagem.conteudo,
      });
      setEditandoMensagem(null);
    }
  };

  const handleExcluirMensagem = (mensagemId: number) => {
    if (window.confirm('Tem certeza que deseja excluir esta mensagem?')) {
      excluirMensagemMutation.mutate(mensagemId);
    }
  };

  if (isLoadingCanal || isLoadingMensagens) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!canal) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-6">
        <MessageCircleWarning className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium">Canal não encontrado</h3>
        <p className="text-muted-foreground mt-2">
          O canal solicitado não existe ou você não tem permissão para acessá-lo.
        </p>
      </div>
    );
  }

  // Verificar se há mensagens respondidas
  const encontrarMensagemOriginal = (mensagemId: number) => {
    return mensagens?.find((m: Mensagem) => m.id === mensagemId);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Cabeçalho do canal */}
      <div className="flex items-center justify-between p-3 border-b">
        <div className="flex items-center space-x-3">
          <Avatar>
            <AvatarFallback>{canal.nome.substring(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium flex items-center">
              {canal.nome}
              {canal.discord_channel_id && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="ml-2">
                        <SiDiscord className={`h-4 w-4 ${canal.discordConectado ? 'text-blue-500' : 'text-gray-400'}`} />
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      {canal.discordConectado 
                        ? 'Conectado ao Discord' 
                        : 'Integração com Discord desativada'}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
            <div className="text-xs text-muted-foreground">
              {canal.descricao || `Criado por ${canal.criadoPor?.nome_completo || 'Administrador'}`}
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Users className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Ver membros</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreVertical className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Ações do Canal</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <BellRing className="h-4 w-4 mr-2" />
                Silenciar notificações
              </DropdownMenuItem>
              {canal.papel === 'admin' && (
                <DropdownMenuItem>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Adicionar membros
                </DropdownMenuItem>
              )}
              <DropdownMenuItem className="text-destructive">
                <LogOut className="h-4 w-4 mr-2" />
                Sair do canal
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Lista de mensagens */}
      <ScrollArea className="flex-grow p-4">
        {mensagens?.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6">
            <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">Nenhuma mensagem</h3>
            <p className="text-muted-foreground mt-2">
              Seja o primeiro a enviar uma mensagem neste canal.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {mensagens?.map((mensagem: Mensagem) => {
              const isMine = mensagem.usuario_id === user?.id;
              const anexos = formatarAnexos(mensagem.anexos);
              const isEditing = editandoMensagem?.id === mensagem.id;
              const isFromDiscord = mensagem.discord_message_id && mensagem.conteudo.startsWith('[Discord]');
              
              // Verificar se é uma resposta
              const mensagemOriginal = mensagem.respondendo_a 
                ? encontrarMensagemOriginal(mensagem.respondendo_a) 
                : null;
              
              return (
                <div key={mensagem.id} className="group">
                  {/* Mensagem respondida */}
                  {mensagemOriginal && (
                    <div className="ml-12 mb-1 pl-2 border-l-2 border-muted-foreground/30 text-xs text-muted-foreground">
                      <div className="font-medium">{mensagemOriginal.usuario?.nome_completo}</div>
                      <div className="truncate">{mensagemOriginal.conteudo}</div>
                    </div>
                  )}
                  
                  <div className={`flex items-start space-x-3 ${isMine ? 'justify-end' : ''}`}>
                    {!isMine && (
                      <div className="flex-shrink-0">
                        <Avatar className="h-8 w-8">
                          {isFromDiscord ? (
                            <SiDiscord className="h-5 w-5 text-blue-500" />
                          ) : (
                            <AvatarFallback>
                              {mensagem.usuario?.nome_completo?.substring(0, 2).toUpperCase() || 'UN'}
                            </AvatarFallback>
                          )}
                        </Avatar>
                      </div>
                    )}
                    
                    <div className={`max-w-[70%] ${isMine ? 'order-first mr-3' : ''}`}>
                      {/* Cabeçalho da mensagem */}
                      <div className="flex items-center mb-1">
                        {isMine ? (
                          <>
                            <div className="text-xs text-muted-foreground">
                              {format(new Date(mensagem.enviada_em), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
                            </div>
                            <div className="mx-2 font-medium">
                              {mensagem.usuario?.nome_completo || 'Você'}
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="font-medium">
                              {mensagem.usuario?.nome_completo || 'Desconhecido'}
                            </div>
                            <div className="mx-2 text-xs text-muted-foreground">
                              {format(new Date(mensagem.enviada_em), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
                            </div>
                          </>
                        )}
                        
                        {!isFromDiscord && (
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-6 w-6"
                              onClick={() => setRespondendoA(mensagem)}
                            >
                              <MessageSquare className="h-3.5 w-3.5" />
                            </Button>
                            
                            {isMine && (
                              <>
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="h-6 w-6"
                                  onClick={() => handleEditarMensagem(mensagem)}
                                >
                                  <Edit className="h-3.5 w-3.5" />
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="h-6 w-6"
                                  onClick={() => handleExcluirMensagem(mensagem.id)}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                      
                      {/* Conteúdo da mensagem */}
                      <div className={`p-3 rounded-lg ${
                        isFromDiscord 
                          ? 'bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800' 
                          : isMine 
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                      }`}>
                        {isEditing ? (
                          <div className="flex items-center space-x-2">
                            <Input
                              value={editandoMensagem.conteudo}
                              onChange={(e) => setEditandoMensagem({ ...editandoMensagem, conteudo: e.target.value })}
                              className="flex-grow"
                            />
                            <Button size="sm" onClick={handleSalvarEdicao}>
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => setEditandoMensagem(null)}>
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ) : (
                          <div className="whitespace-pre-wrap break-words">
                            {mensagem.conteudo}
                          </div>
                        )}
                        
                        {/* Anexos */}
                        {anexos && anexos.length > 0 && (
                          <div className="mt-2 space-y-1">
                            {anexos.map((anexo: any, index: number) => (
                              <div key={index} className="flex items-center space-x-2 text-sm">
                                <Paperclip className="h-4 w-4" />
                                <a 
                                  href={anexo.url} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="underline text-blue-500 dark:text-blue-400"
                                >
                                  {anexo.name} ({Math.round(anexo.size / 1024)}KB)
                                </a>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      
                      {/* Indicador de editado */}
                      {mensagem.editada_em && (
                        <div className="text-xs text-muted-foreground mt-1">
                          (editado)
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </ScrollArea>
      
      {/* Área de resposta */}
      {respondendoA && (
        <div className="px-4 pt-2 pb-0 flex items-start space-x-2 border-t">
          <div className="flex-grow pl-2 border-l-2 border-primary text-sm text-muted-foreground">
            <div className="flex justify-between">
              <span className="font-medium">Respondendo a {respondendoA.usuario?.nome_completo}</span>
              <Button variant="ghost" size="sm" onClick={() => setRespondendoA(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="truncate">{respondendoA.conteudo}</div>
          </div>
        </div>
      )}

      {/* Formulário de envio de mensagem */}
      <form onSubmit={handleEnviarMensagem} className="p-3 border-t flex items-center space-x-2">
        <Button type="button" variant="ghost" size="icon" className="flex-shrink-0">
          <Paperclip className="h-5 w-5" />
        </Button>
        <Input
          value={mensagem}
          onChange={(e) => setMensagem(e.target.value)}
          placeholder="Digite sua mensagem..."
          className="flex-grow"
        />
        <Button 
          type="submit" 
          size="icon" 
          disabled={!mensagem.trim() || enviarMensagemMutation.isPending} 
          className="flex-shrink-0"
        >
          {enviarMensagemMutation.isPending ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Send className="h-5 w-5" />
          )}
        </Button>
      </form>
    </div>
  );
}

// Componente principal
export default function ComunicacaoInterna() {
  const { user } = useAuth();
  const params = useParams();
  const canalIdParam = params.id ? parseInt(params.id) : null;
  const [canalAtivo, setCanalAtivo] = useState<number | null>(canalIdParam);
  const [novoCanal, setNovoCanal] = useState(false);
  
  // Buscar canais
  const { data: canais, isLoading } = useQuery({
    queryKey: ['/api/comunicacao/canais'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/comunicacao/canais');
      return await response.json();
    },
    refetchInterval: 10000 // Atualizar a cada 10 segundos
  });

  // Estabelecer conexão WebSocket
  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    const socket = new WebSocket(wsUrl);
    
    socket.onopen = () => {
      console.log('Conexão WebSocket estabelecida');
    };
    
    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'message' && data.data.canal_id === canalAtivo) {
        // Atualizar mensagens quando receber novas
        queryClient.invalidateQueries({ queryKey: [`/api/comunicacao/canais/${canalAtivo}/mensagens`] });
      }
    };
    
    socket.onclose = () => {
      console.log('Conexão WebSocket fechada');
    };
    
    return () => {
      socket.close();
    };
  }, [canalAtivo]);

  // Se não houver canal selecionado e houver canais disponíveis, selecionar o primeiro
  useEffect(() => {
    if (!canalAtivo && canais && canais.length > 0 && !isLoading) {
      setCanalAtivo(canais[0].id);
    }
  }, [canais, canalAtivo, isLoading]);

  if (!user) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <h2 className="text-xl font-semibold">Carregando...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background text-foreground">
      <Sidebar />
      
      <div className="flex-1 flex h-full">
        {/* Lista de canais */}
        <div className="w-80 border-r flex flex-col h-full">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="text-xl font-semibold">Comunicação</h2>
            <Dialog open={novoCanal} onOpenChange={setNovoCanal}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  Novo Canal
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Criar Novo Canal</DialogTitle>
                </DialogHeader>
                <NovoCanal onClose={() => setNovoCanal(false)} />
              </DialogContent>
            </Dialog>
          </div>
          
          <Tabs defaultValue="todos" className="flex-grow flex flex-col">
            <div className="px-2 pt-2">
              <TabsList className="w-full">
                <TabsTrigger value="todos" className="flex-1">Todos</TabsTrigger>
                <TabsTrigger value="discord" className="flex-1">Discord</TabsTrigger>
                <TabsTrigger value="privados" className="flex-1">Privados</TabsTrigger>
              </TabsList>
            </div>
            
            <TabsContent value="todos" className="flex-grow overflow-hidden flex flex-col">
              {isLoading ? (
                <div className="flex-grow flex items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : canais && canais.length > 0 ? (
                <ScrollArea className="flex-grow">
                  <div className="p-2 space-y-1">
                    {canais.map((canal: Canal) => (
                      <CanalItem 
                        key={canal.id}
                        canal={canal}
                        isActive={canalAtivo === canal.id}
                        onClick={() => setCanalAtivo(canal.id)}
                      />
                    ))}
                  </div>
                </ScrollArea>
              ) : (
                <div className="flex-grow flex flex-col items-center justify-center p-4 text-center">
                  <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium">Nenhum canal disponível</h3>
                  <p className="text-muted-foreground mt-2 mb-4">
                    Crie um novo canal para começar a comunicação interna.
                  </p>
                  <Button onClick={() => setNovoCanal(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Criar Canal
                  </Button>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="discord" className="flex-grow overflow-hidden flex flex-col">
              {isLoading ? (
                <div className="flex-grow flex items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : canais && canais.filter((c: Canal) => c.discord_channel_id).length > 0 ? (
                <ScrollArea className="flex-grow">
                  <div className="p-2 space-y-1">
                    {canais
                      .filter((c: Canal) => c.discord_channel_id)
                      .map((canal: Canal) => (
                        <CanalItem 
                          key={canal.id}
                          canal={canal}
                          isActive={canalAtivo === canal.id}
                          onClick={() => setCanalAtivo(canal.id)}
                        />
                      ))}
                  </div>
                </ScrollArea>
              ) : (
                <div className="flex-grow flex flex-col items-center justify-center p-4 text-center">
                  <SiDiscord className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium">Nenhum canal Discord</h3>
                  <p className="text-muted-foreground mt-2 mb-4">
                    Crie um novo canal com integração Discord.
                  </p>
                  <Button onClick={() => setNovoCanal(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Criar Canal Discord
                  </Button>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="privados" className="flex-grow overflow-hidden flex flex-col">
              {isLoading ? (
                <div className="flex-grow flex items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : canais && canais.filter((c: Canal) => c.tipo === 'privado').length > 0 ? (
                <ScrollArea className="flex-grow">
                  <div className="p-2 space-y-1">
                    {canais
                      .filter((c: Canal) => c.tipo === 'privado')
                      .map((canal: Canal) => (
                        <CanalItem 
                          key={canal.id}
                          canal={canal}
                          isActive={canalAtivo === canal.id}
                          onClick={() => setCanalAtivo(canal.id)}
                        />
                      ))}
                  </div>
                </ScrollArea>
              ) : (
                <div className="flex-grow flex flex-col items-center justify-center p-4 text-center">
                  <Users className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium">Nenhum canal privado</h3>
                  <p className="text-muted-foreground mt-2 mb-4">
                    Crie um canal privado para comunicações reservadas.
                  </p>
                  <Button onClick={() => setNovoCanal(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Criar Canal Privado
                  </Button>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
        
        {/* Área principal - mensagens do canal */}
        <div className="flex-grow h-full">
          {canalAtivo ? (
            <MensagensCanal canalId={canalAtivo} />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
              <MessageSquare className="h-16 w-16 text-muted-foreground mb-4" />
              <h2 className="text-2xl font-semibold mb-2">Bem-vindo à Comunicação Interna</h2>
              <p className="text-muted-foreground max-w-md mb-6">
                Selecione um canal à esquerda para visualizar as mensagens ou crie um novo canal 
                para iniciar uma conversa.
              </p>
              <Button onClick={() => setNovoCanal(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Criar Novo Canal
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}