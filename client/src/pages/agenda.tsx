import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { format, addDays, isToday, isSameMonth, isAfter, isBefore } from "date-fns";
import { ptBR } from "date-fns/locale";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { Sidebar } from "@/components/ui/sidebar";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";

import {
  CalendarDays,
  CalendarIcon,
  Check,
  CheckCircle2,
  Clock,
  Filter,
  AlertCircle,
  Loader2,
  MoreHorizontal,
  Plus,
  Search,
  Share,
  Send,
  Bell,
  X,
  Users,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

// Interface para representar a estrutura de um compromisso
interface Compromisso {
  id: number;
  titulo: string;
  data: string;
  hora_inicio: string;
  hora_fim?: string;
  tipo: string;
  cliente_tipo?: string;
  cliente_id?: number;
  processo_id?: number;
  local?: string;
  prioridade: string;
  notas?: string;
  status: string;
  responsavel_id?: number;
  recorrente?: boolean;
  padrao_recorrencia?: string;
  lembrete?: number;
  link_reuniao?: string;
  participantes?: string;
}

// Componente para exibir um item de compromisso na lista
interface CompromissoItemProps {
  compromisso: Compromisso;
  clientesPF?: any[];
  clientesPJ?: any[];
  processos?: any[];
  usuarios?: any[];
}

function CompromissoItem({ compromisso, clientesPF = [], clientesPJ = [], processos = [], usuarios = [] }: CompromissoItemProps) {
  const { toast } = useToast();
  const [showDetalhes, setShowDetalhes] = useState(false);
  const [showCancelarDialog, setShowCancelarDialog] = useState(false);
  const [showReagendarDialog, setShowReagendarDialog] = useState(false);
  const [showLembreteDialog, setShowLembreteDialog] = useState(false);
  const [showCompartilharDialog, setShowCompartilharDialog] = useState(false);
  
  // Formatação de data e hora
  const data = new Date(compromisso.data);
  const dataFormatada = format(data, "dd/MM/yyyy");
  
  // Obter informações do cliente com base no tipo e ID
  const getClienteNome = () => {
    if (!compromisso.cliente_id) return "N/A";
    
    if (compromisso.cliente_tipo === "PF") {
      const cliente = clientesPF.find(c => c.id === compromisso.cliente_id);
      return cliente ? cliente.nome_completo : "Cliente não encontrado";
    } else {
      const cliente = clientesPJ.find(c => c.id === compromisso.cliente_id);
      return cliente ? cliente.razao_social : "Cliente não encontrado";
    }
  };
  
  // Obter informações do processo
  const getProcessoNumero = () => {
    if (!compromisso.processo_id) return "N/A";
    
    const processo = processos.find(p => p.id === compromisso.processo_id);
    return processo ? processo.numero_processo : "Processo não encontrado";
  };
  
  // Obter nome do responsável
  const getResponsavelNome = () => {
    if (!compromisso.responsavel_id) return "N/A";
    
    const responsavel = usuarios.find(u => u.id === compromisso.responsavel_id);
    return responsavel ? responsavel.nome_completo : "Usuário não encontrado";
  };
  
  // Determinar cor de fundo com base no tipo
  const getTipoBgColor = () => {
    switch (compromisso.tipo) {
      case "prazo": return "bg-orange-500/10 text-orange-500";
      case "audiencia": return "bg-purple-500/10 text-purple-500";
      case "reuniao": return "bg-blue-500/10 text-blue-500";
      case "evento": return "bg-emerald-500/10 text-emerald-500";
      default: return "bg-gray-500/10 text-gray-500";
    }
  };
  
  // Determinar cor de fundo com base na prioridade
  const getPrioridadeBgColor = () => {
    switch (compromisso.prioridade) {
      case "alta": return "bg-red-500/10 text-red-500";
      case "media": return "bg-amber-500/10 text-amber-500";
      case "baixa": return "bg-green-500/10 text-green-500";
      default: return "bg-gray-500/10 text-gray-500";
    }
  };
  
  // Formatar título do tipo
  const getTipoTitulo = () => {
    switch (compromisso.tipo) {
      case "prazo": return "Prazo";
      case "audiencia": return "Audiência";
      case "reuniao": return "Reunião";
      case "evento": return "Evento";
      default: return compromisso.tipo;
    }
  };
  
  // Formatar título da prioridade
  const getPrioridadeTitulo = () => {
    switch (compromisso.prioridade) {
      case "alta": return "Alta";
      case "media": return "Média";
      case "baixa": return "Baixa";
      default: return compromisso.prioridade;
    }
  };
  
  // Formulário para cancelamento
  const cancelamentoSchema = z.object({
    motivo: z.string().min(1, "Informe o motivo do cancelamento"),
  });
  
  const cancelarForm = useForm<z.infer<typeof cancelamentoSchema>>({
    resolver: zodResolver(cancelamentoSchema),
    defaultValues: {
      motivo: "",
    },
  });
  
  // Reagendar compromisso
  const reagendamentoSchema = z.object({
    data: z.string().min(1, "Informe a nova data"),
    hora_inicio: z.string().min(1, "Informe o horário de início"),
    hora_fim: z.string().optional(),
  });
  
  const reagendarForm = useForm<z.infer<typeof reagendamentoSchema>>({
    resolver: zodResolver(reagendamentoSchema),
    defaultValues: {
      data: compromisso.data,
      hora_inicio: compromisso.hora_inicio,
      hora_fim: compromisso.hora_fim || "",
    },
  });
  
  // Reagendar compromisso
  const reagendarMutation = useMutation({
    mutationFn: async (data: z.infer<typeof reagendamentoSchema>) => {
      const response = await apiRequest(
        "PATCH", 
        `/api/agenda/compromissos/${compromisso.id}/reagendar`,
        data
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Compromisso reagendado",
        description: "O compromisso foi reagendado com sucesso.",
      });
      setShowReagendarDialog(false);
      queryClient.invalidateQueries({ queryKey: ["/api/agenda/compromissos"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao reagendar",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  // Confirmar compromisso
  const confirmarMutation = useMutation({
    mutationFn: async () => {
      try {
        const response = await apiRequest(
          "PATCH", 
          `/api/agenda/compromissos/${compromisso.id}/confirmar`,
          {
            status: "concluido" // Movido para "Finalizados" ao confirmar
          }
        );
        
        // Verifica se a resposta é válida antes de fazer o parse
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          return await response.json();
        } else {
          // Se não for JSON, apenas retorna um objeto simples
          return { success: true };
        }
      } catch (error) {
        console.error("Erro ao confirmar compromisso:", error);
        throw new Error("Falha ao confirmar compromisso. Tente novamente.");
      }
    },
    onSuccess: () => {
      toast({
        title: "Compromisso confirmado",
        description: "O compromisso foi confirmado e movido para 'Finalizados'.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/agenda/compromissos"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao confirmar",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  // Cancelar compromisso
  const cancelarMutation = useMutation({
    mutationFn: async (data: z.infer<typeof cancelamentoSchema>) => {
      try {
        const response = await apiRequest(
          "PATCH", 
          `/api/agenda/compromissos/${compromisso.id}/cancelar`,
          data
        );
        
        // Verifica se a resposta é válida antes de fazer o parse
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          return await response.json();
        } else {
          // Se não for JSON, apenas retorna um objeto simples
          return { success: true };
        }
      } catch (error) {
        console.error("Erro ao cancelar compromisso:", error);
        throw new Error("Falha ao cancelar compromisso. Tente novamente.");
      }
    },
    onSuccess: () => {
      toast({
        title: "Compromisso cancelado",
        description: "O compromisso foi cancelado com sucesso.",
      });
      setShowCancelarDialog(false);
      queryClient.invalidateQueries({ queryKey: ["/api/agenda/compromissos"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao cancelar",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  // Adicionar lembrete
  const lembreteSchema = z.object({
    lembrete: z.number().min(1, "Informe o tempo do lembrete"),
    tipo_lembrete: z.string().min(1, "Selecione o tipo de lembrete"),
  });
  
  const lembreteForm = useForm<z.infer<typeof lembreteSchema>>({
    resolver: zodResolver(lembreteSchema),
    defaultValues: {
      lembrete: compromisso.lembrete || 15,
      tipo_lembrete: "minutos",
    },
  });
  
  const adicionarLembreteMutation = useMutation({
    mutationFn: async (data: z.infer<typeof lembreteSchema>) => {
      const response = await apiRequest(
        "PATCH", 
        `/api/agenda/compromissos/${compromisso.id}/lembrete`,
        data
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Lembrete adicionado",
        description: "O lembrete foi adicionado com sucesso.",
      });
      setShowLembreteDialog(false);
      queryClient.invalidateQueries({ queryKey: ["/api/agenda/compromissos"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao adicionar lembrete",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  // Compartilhar compromisso
  const compartilharSchema = z.object({
    email: z.string().email("Informe um e-mail válido"),
    mensagem: z.string().optional(),
  });
  
  const compartilharForm = useForm<z.infer<typeof compartilharSchema>>({
    resolver: zodResolver(compartilharSchema),
    defaultValues: {
      email: "",
      mensagem: "",
    },
  });
  
  const compartilharMutation = useMutation({
    mutationFn: async (data: z.infer<typeof compartilharSchema>) => {
      const response = await apiRequest(
        "POST", 
        `/api/agenda/compromissos/${compromisso.id}/compartilhar`,
        data
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Compromisso compartilhado",
        description: "O compromisso foi compartilhado com sucesso.",
      });
      setShowCompartilharDialog(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao compartilhar",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  return (
    <div className="py-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className={`h-10 w-10 rounded-full ${getTipoBgColor()} flex items-center justify-center shrink-0`}>
            {compromisso.tipo === "prazo" && <Clock className="h-5 w-5" />}
            {compromisso.tipo === "audiencia" && <Users className="h-5 w-5" />}
            {compromisso.tipo === "reuniao" && <Users className="h-5 w-5" />}
            {compromisso.tipo === "evento" && <CalendarIcon className="h-5 w-5" />}
          </div>
          
          <div>
            <div className="flex items-center gap-2">
              <p className="font-medium">{compromisso.titulo}</p>
              <Badge variant="outline" className={`text-xs ${getTipoBgColor()}`}>
                {getTipoTitulo()}
              </Badge>
              <Badge variant="outline" className={`text-xs ${getPrioridadeBgColor()}`}>
                {getPrioridadeTitulo()}
              </Badge>
            </div>
            
            <div className="text-sm text-muted-foreground mt-1">
              <div className="flex items-center gap-1">
                <CalendarIcon className="h-3.5 w-3.5" />
                <span>{dataFormatada}</span>
                <span>•</span>
                <Clock className="h-3.5 w-3.5" />
                <span>
                  {compromisso.hora_inicio}
                  {compromisso.hora_fim && ` - ${compromisso.hora_fim}`}
                </span>
              </div>
              
              {compromisso.cliente_id && (
                <div className="mt-1">
                  Cliente: {getClienteNome()}
                </div>
              )}
              
              {compromisso.processo_id && (
                <div className="mt-1">
                  Processo: {getProcessoNumero()}
                </div>
              )}
              
              {compromisso.responsavel_id && (
                <div className="mt-1">
                  Responsável: {getResponsavelNome()}
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-2 mt-2">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowDetalhes(!showDetalhes)}
              >
                {showDetalhes ? "Ocultar detalhes" : "Ver detalhes"}
              </Button>
              
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => confirmarMutation.mutate()}
                disabled={confirmarMutation.isPending}
              >
                {confirmarMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Check className="h-4 w-4 mr-1" />
                )}
                Confirmar
              </Button>
            </div>
            
            {showDetalhes && (
              <div className="mt-3 text-sm border rounded-md p-3">
                <div className="font-medium mb-1">Detalhes:</div>
                {compromisso.local && (
                  <div className="mt-1">
                    <span className="font-medium">Local:</span> {compromisso.local}
                  </div>
                )}
                
                {compromisso.link_reuniao && (
                  <div className="mt-1">
                    <span className="font-medium">Link:</span>{" "}
                    <a 
                      href={compromisso.link_reuniao} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-accent hover:underline"
                    >
                      {compromisso.link_reuniao}
                    </a>
                  </div>
                )}
                
                {compromisso.participantes && (
                  <div className="mt-1">
                    <span className="font-medium">Participantes:</span> {compromisso.participantes}
                  </div>
                )}
                
                {compromisso.notas && (
                  <div className="mt-1">
                    <span className="font-medium">Notas:</span>{" "}
                    <span className="whitespace-pre-line">{compromisso.notas}</span>
                  </div>
                )}
                
                {compromisso.lembrete && (
                  <div className="mt-1">
                    <span className="font-medium">Lembrete:</span> {compromisso.lembrete} minutos antes
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setShowReagendarDialog(true)}>
              <CalendarIcon className="h-4 w-4 mr-2" />
              <span>Reagendar</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setShowLembreteDialog(true)}>
              <Bell className="h-4 w-4 mr-2" />
              <span>Adicionar lembrete</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setShowCompartilharDialog(true)}>
              <Share className="h-4 w-4 mr-2" />
              <span>Compartilhar</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setShowCancelarDialog(true)} className="text-red-500">
              <X className="h-4 w-4 mr-2" />
              <span>Cancelar</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      
      {/* Dialog para cancelar compromisso */}
      <Dialog open={showCancelarDialog} onOpenChange={setShowCancelarDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancelar compromisso</DialogTitle>
            <DialogDescription>
              Informe o motivo para o cancelamento deste compromisso.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...cancelarForm}>
            <form onSubmit={cancelarForm.handleSubmit((data) => cancelarMutation.mutate(data))}>
              <FormField
                control={cancelarForm.control}
                name="motivo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Motivo</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Descreva o motivo do cancelamento"
                        className="min-h-[100px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter className="mt-4">
                <Button type="button" variant="outline" onClick={() => setShowCancelarDialog(false)}>
                  Cancelar
                </Button>
                <Button type="submit" variant="destructive" disabled={cancelarMutation.isPending}>
                  {cancelarMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <X className="h-4 w-4 mr-2" />
                  )}
                  Confirmar cancelamento
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Dialog para reagendar compromisso */}
      <Dialog open={showReagendarDialog} onOpenChange={setShowReagendarDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reagendar compromisso</DialogTitle>
            <DialogDescription>
              Selecione a nova data e horário para este compromisso.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...reagendarForm}>
            <form onSubmit={reagendarForm.handleSubmit((data) => reagendarMutation.mutate(data))}>
              <div className="grid gap-4">
                <FormField
                  control={reagendarForm.control}
                  name="data"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nova data</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={reagendarForm.control}
                    name="hora_inicio"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Hora de início</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={reagendarForm.control}
                    name="hora_fim"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Hora de término</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              
              <DialogFooter className="mt-4">
                <Button type="button" variant="outline" onClick={() => setShowReagendarDialog(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={reagendarMutation.isPending}>
                  {reagendarMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <CalendarIcon className="h-4 w-4 mr-2" />
                  )}
                  Confirmar reagendamento
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Dialog para adicionar lembrete */}
      <Dialog open={showLembreteDialog} onOpenChange={setShowLembreteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar lembrete</DialogTitle>
            <DialogDescription>
              Configure um lembrete para este compromisso.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...lembreteForm}>
            <form onSubmit={lembreteForm.handleSubmit((data) => adicionarLembreteMutation.mutate(data))}>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={lembreteForm.control}
                  name="lembrete"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tempo</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} onChange={(e) => field.onChange(parseInt(e.target.value))} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={lembreteForm.control}
                  name="tipo_lembrete"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Unidade</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione uma unidade" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="minutos">Minutos</SelectItem>
                          <SelectItem value="horas">Horas</SelectItem>
                          <SelectItem value="dias">Dias</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <DialogFooter className="mt-4">
                <Button type="button" variant="outline" onClick={() => setShowLembreteDialog(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={adicionarLembreteMutation.isPending}>
                  {adicionarLembreteMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Bell className="h-4 w-4 mr-2" />
                  )}
                  Salvar lembrete
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Dialog para compartilhar compromisso */}
      <Dialog open={showCompartilharDialog} onOpenChange={setShowCompartilharDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Compartilhar compromisso</DialogTitle>
            <DialogDescription>
              Compartilhe este compromisso por e-mail.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...compartilharForm}>
            <form onSubmit={compartilharForm.handleSubmit((data) => compartilharMutation.mutate(data))}>
              <div className="grid gap-4">
                <FormField
                  control={compartilharForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>E-mail</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="Informe o e-mail do destinatário" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={compartilharForm.control}
                  name="mensagem"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mensagem (opcional)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Adicione uma mensagem personalizada"
                          className="min-h-[100px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <DialogFooter className="mt-4">
                <Button type="button" variant="outline" onClick={() => setShowCompartilharDialog(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={compartilharMutation.isPending}>
                  {compartilharMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Share className="h-4 w-4 mr-2" />
                  )}
                  Compartilhar
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Schema para formulário de novo compromisso
const compromissoFormSchema = z.object({
  titulo: z.string().min(1, "Informe o título do compromisso"),
  tipo: z.string().min(1, "Selecione o tipo de compromisso"),
  data: z.string().min(1, "Informe a data do compromisso"),
  hora_inicio: z.string().min(1, "Informe o horário de início"),
  hora_fim: z.string().optional(),
  local: z.string().optional(),
  cliente_tipo: z.string().optional(),
  cliente_id: z.number().optional(),
  processo_id: z.number().optional(),
  prioridade: z.string().min(1, "Selecione a prioridade"),
  status: z.string().min(1, "Selecione o status"),
  notas: z.string().optional(),
  responsavel_id: z.number().optional(),
  recorrente: z.boolean().optional(),
  padrao_recorrencia: z.string().optional(),
  lembrete: z.number().optional(),
  link_reuniao: z.string().optional(),
  participantes: z.string().optional(),
});

type CompromissoFormValues = z.infer<typeof compromissoFormSchema>;

function CompromissoForm({ 
  onClose, 
  onSuccess,
  dataInicial, 
}: { 
  onClose: () => void;
  onSuccess?: () => void;
  dataInicial?: Date; 
}) {
  const { toast } = useToast();
  const [tipoSelecionado, setTipoSelecionado] = useState("reuniao");
  const [clienteTipo, setClienteTipo] = useState<string | undefined>(undefined);
  const [clienteSelecionado, setClienteSelecionado] = useState<number | undefined>(undefined);
  
  // Buscar dados necessários
  const { data: clientesPF } = useQuery({
    queryKey: ["/api/clientes/pf"],
  });
  
  const { data: clientesPJ } = useQuery({
    queryKey: ["/api/clientes/pj"],
  });
  
  const { data: processos } = useQuery({
    queryKey: ["/api/processos"],
  });
  
  const { data: usuarios } = useQuery({
    queryKey: ["/api/usuarios"],
  });
  
  const hoje = dataInicial || new Date();
  const dataHoje = format(hoje, "yyyy-MM-dd");
  
  const form = useForm<CompromissoFormValues>({
    resolver: zodResolver(compromissoFormSchema),
    defaultValues: {
      titulo: "",
      tipo: "reuniao",
      data: dataHoje,
      hora_inicio: "09:00",
      hora_fim: "",
      local: "",
      cliente_tipo: undefined,
      cliente_id: undefined,
      processo_id: undefined,
      prioridade: "media",
      status: "agendado",
      notas: "",
      responsavel_id: undefined,
      recorrente: false,
      padrao_recorrencia: "",
      lembrete: 15,
      link_reuniao: "",
      participantes: "",
    },
  });
  
  // Atualizar campos quando o tipo de compromisso muda
  useEffect(() => {
    setTipoSelecionado(form.getValues("tipo"));
  }, [form.watch("tipo")]);
  
  // Filtrar processos pelo cliente selecionado
  const processosFiltrados = clienteSelecionado && processos
    ? processos.filter(
        (p: any) => 
          (clienteTipo === "PF" && p.cliente_pf_id === clienteSelecionado) || 
          (clienteTipo === "PJ" && p.cliente_pj_id === clienteSelecionado)
      )
    : [];
  
  // Resetar processo quando cliente muda
  useEffect(() => {
    if (clienteSelecionado) {
      form.setValue("processo_id", undefined);
    }
  }, [clienteSelecionado, form]);
  
  // Atualizar tipo de cliente quando selecionado
  useEffect(() => {
    setClienteTipo(form.getValues("cliente_tipo"));
    form.setValue("cliente_id", undefined);
  }, [form.watch("cliente_tipo")]);
  
  // Atualizar cliente selecionado quando muda
  useEffect(() => {
    setClienteSelecionado(form.getValues("cliente_id"));
  }, [form.watch("cliente_id")]);
  
  // Mutation para criar um compromisso
  const createMutation = useMutation({
    mutationFn: async (data: CompromissoFormValues) => {
      const response = await apiRequest("POST", "/api/agenda/compromissos", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Compromisso criado",
        description: "O compromisso foi criado com sucesso.",
      });
      onClose();
      if (onSuccess) onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao criar compromisso",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  const onSubmit = (data: CompromissoFormValues) => {
    createMutation.mutate(data);
  };
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <ScrollArea className="h-[calc(100vh-300px)]">
          <div className="space-y-6 p-1">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="titulo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Título *</FormLabel>
                    <FormControl>
                      <Input placeholder="Título do compromisso" {...field} />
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
                    <FormLabel>Tipo de compromisso *</FormLabel>
                    <Select 
                      onValueChange={(value) => {
                        field.onChange(value);
                        setTipoSelecionado(value);
                      }}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o tipo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="prazo">Prazo</SelectItem>
                        <SelectItem value="audiencia">Audiência</SelectItem>
                        <SelectItem value="reuniao">Reunião</SelectItem>
                        <SelectItem value="evento">Evento Geral</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <FormField
                control={form.control}
                name="data"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data *</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="hora_inicio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hora de início *</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="hora_fim"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hora de término</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="prioridade"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Prioridade *</FormLabel>
                      <Select 
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione a prioridade" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="alta">Alta</SelectItem>
                          <SelectItem value="media">Média</SelectItem>
                          <SelectItem value="baixa">Baixa</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status *</FormLabel>
                      <Select 
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="agendado">Agendado</SelectItem>
                          <SelectItem value="confirmado">Confirmado</SelectItem>
                          <SelectItem value="pendente">Pendente</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="responsavel_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Responsável</FormLabel>
                      <Select 
                        onValueChange={(value) => field.onChange(parseInt(value))}
                        value={field.value?.toString() || ""}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione um responsável" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {usuarios?.map((usuario: any) => (
                            <SelectItem key={usuario.id} value={usuario.id.toString()}>
                              {usuario.nome_completo}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="cliente_tipo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo de cliente</FormLabel>
                      <Select 
                        onValueChange={(value) => {
                          field.onChange(value);
                          form.setValue("cliente_id", undefined);
                          form.setValue("processo_id", undefined);
                        }}
                        value={field.value || ""}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o tipo de cliente" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="PF">Pessoa Física</SelectItem>
                          <SelectItem value="PJ">Pessoa Jurídica</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="cliente_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cliente</FormLabel>
                      <Select 
                        onValueChange={(value) => {
                          field.onChange(parseInt(value));
                          setClienteSelecionado(parseInt(value));
                          form.setValue("processo_id", undefined);
                        }}
                        value={field.value?.toString() || ""}
                        disabled={!form.getValues("cliente_tipo")}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={form.getValues("cliente_tipo") ? "Selecione um cliente" : "Primeiro selecione o tipo de cliente"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {form.getValues("cliente_tipo") === "PF" && clientesPF?.map((cliente: any) => (
                            <SelectItem key={cliente.id} value={cliente.id.toString()}>
                              {cliente.nome_completo}
                            </SelectItem>
                          ))}
                          
                          {form.getValues("cliente_tipo") === "PJ" && clientesPJ?.map((cliente: any) => (
                            <SelectItem key={cliente.id} value={cliente.id.toString()}>
                              {cliente.razao_social}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="processo_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Processo</FormLabel>
                      <Select 
                        onValueChange={(value) => field.onChange(parseInt(value))}
                        value={field.value?.toString() || ""}
                        disabled={!clienteSelecionado}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={clienteSelecionado ? "Selecione um processo" : "Primeiro selecione um cliente"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {processosFiltrados?.map((processo: any) => (
                            <SelectItem key={processo.id} value={processo.id.toString()}>
                              {processo.numero_processo}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              {/* Campos específicos para cada tipo de compromisso */}
              {tipoSelecionado === "audiencia" && (
                <div className="space-y-6">
                  <FormField
                    control={form.control}
                    name="local"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Local da audiência</FormLabel>
                        <FormControl>
                          <Input placeholder="Informe o local da audiência" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}
              
              {tipoSelecionado === "reuniao" && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="local"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Local da reunião</FormLabel>
                          <FormControl>
                            <Input placeholder="Informe o local da reunião" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="link_reuniao"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Link da reunião virtual</FormLabel>
                          <FormControl>
                            <Input placeholder="Ex: https://meet.google.com/..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="participantes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Participantes</FormLabel>
                        <FormControl>
                          <Input placeholder="Nome dos participantes separados por vírgula" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}
              
              <FormField
                control={form.control}
                name="notas"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Observações</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Adicione informações ou observações relevantes"
                        className="min-h-[100px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="recorrente"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>Evento recorrente</FormLabel>
                        <FormDescription>
                          Marque esta opção se este evento se repete regularmente
                        </FormDescription>
                      </div>
                    </FormItem>
                  )}
                />
                
                {form.watch("recorrente") && (
                  <FormField
                    control={form.control}
                    name="padrao_recorrencia"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Padrão de recorrência</FormLabel>
                        <Select 
                          onValueChange={field.onChange}
                          value={field.value || ""}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione o padrão" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="diaria">Diária</SelectItem>
                            <SelectItem value="semanal">Semanal</SelectItem>
                            <SelectItem value="quinzenal">Quinzenal</SelectItem>
                            <SelectItem value="mensal">Mensal</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="lembrete"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Lembrete (minutos antes)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)} 
                        />
                      </FormControl>
                      <FormDescription>
                        Tempo em minutos antes do evento para enviar lembretes
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          </div>
        </ScrollArea>
        
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Plus className="h-4 w-4 mr-2" />
            )}
            Salvar compromisso
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}

export default function AgendaPage() {
  const { toast } = useToast();
  const [date, setDate] = useState<Date>(new Date());
  const [activeTab, setActiveTab] = useState("calendario");
  const [showCompromissoForm, setShowCompromissoForm] = useState(false);
  const [filtroEvento, setFiltroEvento] = useState("todos");
  const [filtroFinalizados, setFiltroFinalizados] = useState("todos");
  
  // Buscar todos os compromissos
  const { data: todosCompromissos = [] } = useQuery({
    queryKey: ["/api/agenda/compromissos"],
  });
  
  // Buscar dados auxiliares
  const { data: clientesPF = [] } = useQuery({
    queryKey: ["/api/clientes/pf"],
  });
  
  const { data: clientesPJ = [] } = useQuery({
    queryKey: ["/api/clientes/pj"],
  });
  
  const { data: processos = [] } = useQuery({
    queryKey: ["/api/processos"],
  });
  
  const { data: usuarios = [] } = useQuery({
    queryKey: ["/api/usuarios"],
  });
  
  // Filtrar compromissos para o dia selecionado
  const compromissosDoDia = todosCompromissos.filter((compromisso: Compromisso) => {
    if (activeTab !== "calendario" && compromisso.tipo !== activeTab.slice(0, -1)) {
      return false;
    }
    
    if (filtroEvento !== "todos" && compromisso.tipo !== filtroEvento) {
      return false;
    }
    
    if (activeTab === "calendario") {
      const dataComp = new Date(compromisso.data);
      const year = date.getFullYear();
      const month = date.getMonth();
      const day = date.getDate();
      
      const yearComp = dataComp.getFullYear();
      const monthComp = dataComp.getMonth();
      const dayComp = dataComp.getDate();
      
      return yearComp === year && monthComp === month && dayComp === day;
    }
    
    return true;
  });
  
  // Ordenar compromissos por hora
  const compromissosOrdenados = [...compromissosDoDia].sort((a: Compromisso, b: Compromisso) => {
    const horaA = a.hora_inicio || "00:00";
    const horaB = b.hora_inicio || "00:00";
    return horaA.localeCompare(horaB);
  });
  
  // Formata para exibição
  const dataFormatada = format(date, "dd 'de' MMMM 'de' yyyy", { locale: ptBR });

  return (
    <div className="flex flex-col min-h-screen lg:flex-row">
      <Sidebar />
      <main className="flex-1 overflow-y-auto pb-10 pt-2 lg:pt-0 w-full h-full">
        <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <header className="sticky top-0 z-20 backdrop-blur-md bg-background/95 pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-sans font-bold flex items-center gap-2">
                <CalendarDays className="h-7 w-7 text-accent" />
                Agenda
              </h1>
              <p className="text-muted-foreground">Gerencie compromissos, audiências e prazos</p>
            </div>
            <div className="flex items-center gap-3">
              <Button className="flex items-center gap-2" onClick={() => setShowCompromissoForm(true)}>
                <Plus className="h-4 w-4" />
                <span>Novo Compromisso</span>
              </Button>
            </div>
          </div>
        </header>
        
        {/* Dialog para criação de novo compromisso */}
        <Dialog open={showCompromissoForm} onOpenChange={setShowCompromissoForm}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
            <DialogHeader>
              <DialogTitle>Novo Compromisso</DialogTitle>
              <DialogDescription>
                Adicione um novo compromisso à agenda. Preencha todos os campos obrigatórios.
              </DialogDescription>
            </DialogHeader>
            <CompromissoForm 
              onClose={() => setShowCompromissoForm(false)} 
              dataInicial={date}
              onSuccess={() => {
                // Recarregar compromissos após criação bem-sucedida
                queryClient.invalidateQueries({ queryKey: ["/api/agenda/compromissos"] });
              }}
            />
          </DialogContent>
        </Dialog>
        
        {/* Tabs e conteúdo */}
        <div className="mt-6">
          <Tabs defaultValue="calendario" onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="calendario">Calendário</TabsTrigger>
              <TabsTrigger value="prazos">Prazos</TabsTrigger>
              <TabsTrigger value="audiencias">Audiências</TabsTrigger>
              <TabsTrigger value="reunioes">Reuniões</TabsTrigger>
              <TabsTrigger value="eventos">Eventos Gerais</TabsTrigger>
              <TabsTrigger value="finalizados">
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Finalizados
              </TabsTrigger>
            </TabsList>
            
            {/* Calendario Content */}
            <TabsContent value="calendario" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Calendário */}
                <Card className="md:col-span-1">
                  <CardContent className="pt-6">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={(date) => date && setDate(date)}
                      className="border-0"
                    />
                    
                    <div className="mt-6 space-y-4">
                      <div className="space-y-2">
                        <h3 className="font-medium">Resumo do Mês</h3>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="flex items-center gap-2 py-2 px-3 bg-secondary rounded-md">
                            <div className="h-8 w-8 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
                              <CalendarIcon className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Total</p>
                              <p className="font-medium">
                                {todosCompromissos?.length || 0} eventos
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 py-2 px-3 bg-secondary rounded-md">
                            <div className="h-8 w-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500">
                              <Clock className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Esta semana</p>
                              <p className="font-medium">
                                {todosCompromissos?.filter((c: Compromisso) => {
                                  const dataComp = new Date(c.data);
                                  const hoje = new Date();
                                  const inicioSemana = new Date(hoje);
                                  inicioSemana.setDate(hoje.getDate() - hoje.getDay());
                                  const fimSemana = new Date(hoje);
                                  fimSemana.setDate(hoje.getDate() + (6 - hoje.getDay()));
                                  return dataComp >= inicioSemana && dataComp <= fimSemana;
                                }).length || 0} eventos
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 py-2 px-3 bg-secondary rounded-md">
                            <div className="h-8 w-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                              <CheckCircle2 className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Concluídos</p>
                              <p className="font-medium">
                                {todosCompromissos?.filter((c: Compromisso) => c.status === "concluido").length || 0} eventos
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 py-2 px-3 bg-secondary rounded-md">
                            <div className="h-8 w-8 rounded-full bg-red-500/10 flex items-center justify-center text-red-500">
                              <AlertCircle className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Urgentes</p>
                              <p className="font-medium">
                                {todosCompromissos?.filter((c: Compromisso) => c.prioridade === "alta").length || 0} eventos
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <h3 className="font-medium">Filtros Rápidos</h3>
                        <div className="space-y-2">
                          <Button variant="outline" className="w-full justify-start">
                            <CalendarIcon className="mr-2 h-4 w-4 text-accent" />
                            Ver mês completo
                          </Button>
                          <Button variant="outline" className="w-full justify-start">
                            <AlertCircle className="mr-2 h-4 w-4 text-red-500" />
                            Mostrar apenas urgentes
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                {/* Lista de compromissos */}
                <Card className="md:col-span-2">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-lg font-sans">
                      Agenda para {dataFormatada}
                    </CardTitle>
                    
                    <div className="flex items-center gap-2">
                      <Select
                        value={filtroEvento}
                        onValueChange={setFiltroEvento}
                      >
                        <SelectTrigger className="w-[160px]">
                          <SelectValue placeholder="Filtrar por tipo" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="todos">Todos os Eventos</SelectItem>
                          <SelectItem value="audiencia">Audiências</SelectItem>
                          <SelectItem value="prazo">Prazos</SelectItem>
                          <SelectItem value="reuniao">Reuniões</SelectItem>
                          <SelectItem value="evento">Eventos Gerais</SelectItem>
                        </SelectContent>
                      </Select>
                      
                      <Button variant="outline" size="icon">
                        <Filter className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pt-4">
                    {compromissosOrdenados.length > 0 ? (
                      <div className="divide-y">
                        {compromissosOrdenados.map((compromisso) => (
                          <CompromissoItem 
                            key={compromisso.id} 
                            compromisso={compromisso}
                            clientesPF={clientesPF}
                            clientesPJ={clientesPJ}
                            processos={processos}
                            usuarios={usuarios}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="py-8 text-center">
                        <CalendarIcon className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                        <p className="mt-2 text-muted-foreground">
                          Nenhum compromisso agendado para esta data
                        </p>
                        <Button 
                          variant="outline" 
                          className="mt-4"
                          onClick={() => setShowCompromissoForm(true)}
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Adicionar Compromisso
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            {/* Prazos Content */}
            <TabsContent value="prazos" className="mt-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-lg font-sans">Prazos Processuais</CardTitle>
                  <div className="flex items-center gap-2">
                    <div className="relative max-w-[200px]">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input 
                        type="text" 
                        placeholder="Buscar prazos..." 
                        className="pl-10"
                      />
                    </div>
                    <Button 
                      className="flex items-center gap-2"
                      onClick={() => {
                        setShowCompromissoForm(true);
                      }}
                    >
                      <Plus className="h-4 w-4" />
                      <span>Novo Prazo</span>
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-4">
                  {todosCompromissos.filter((c: Compromisso) => c.tipo === "prazo" && c.status !== "concluido").length > 0 ? (
                    <div className="divide-y">
                      {todosCompromissos
                        .filter((c: Compromisso) => c.tipo === "prazo" && c.status !== "concluido")
                        .map((compromisso: Compromisso) => (
                          <CompromissoItem 
                            key={compromisso.id} 
                            compromisso={compromisso} 
                            clientesPF={clientesPF}
                            clientesPJ={clientesPJ}
                            processos={processos}
                            usuarios={usuarios}
                          />
                        ))
                      }
                    </div>
                  ) : (
                    <div className="py-8 text-center">
                      <Clock className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                      <p className="mt-2 text-muted-foreground">
                        Nenhum prazo cadastrado
                      </p>
                      <Button 
                        variant="outline" 
                        className="mt-4"
                        onClick={() => {
                          setShowCompromissoForm(true);
                        }}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Adicionar Prazo
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Audiências Content */}
            <TabsContent value="audiencias" className="mt-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-lg font-sans">Audiências</CardTitle>
                  <div className="flex items-center gap-2">
                    <div className="relative max-w-[200px]">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input 
                        type="text" 
                        placeholder="Buscar audiências..." 
                        className="pl-10"
                      />
                    </div>
                    <Button 
                      className="flex items-center gap-2"
                      onClick={() => {
                        setShowCompromissoForm(true);
                      }}
                    >
                      <Plus className="h-4 w-4" />
                      <span>Nova Audiência</span>
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-4">
                  {todosCompromissos.filter((c: Compromisso) => c.tipo === "audiencia" && c.status !== "concluido").length > 0 ? (
                    <div className="divide-y">
                      {todosCompromissos
                        .filter((c: Compromisso) => c.tipo === "audiencia" && c.status !== "concluido")
                        .map((compromisso: Compromisso) => (
                          <CompromissoItem 
                            key={compromisso.id} 
                            compromisso={compromisso}
                            clientesPF={clientesPF}
                            clientesPJ={clientesPJ}
                            processos={processos}
                            usuarios={usuarios}
                          />
                        ))
                      }
                    </div>
                  ) : (
                    <div className="py-8 text-center">
                      <Users className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                      <p className="mt-2 text-muted-foreground">
                        Nenhuma audiência cadastrada
                      </p>
                      <Button 
                        variant="outline" 
                        className="mt-4"
                        onClick={() => {
                          setShowCompromissoForm(true);
                        }}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Adicionar Audiência
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Reuniões Content */}
            <TabsContent value="reunioes" className="mt-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-lg font-sans">Reuniões</CardTitle>
                  <div className="flex items-center gap-2">
                    <div className="relative max-w-[200px]">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input 
                        type="text" 
                        placeholder="Buscar reuniões..." 
                        className="pl-10"
                      />
                    </div>
                    <Button 
                      className="flex items-center gap-2"
                      onClick={() => {
                        setShowCompromissoForm(true);
                      }}
                    >
                      <Plus className="h-4 w-4" />
                      <span>Nova Reunião</span>
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-4">
                  {todosCompromissos.filter((c: Compromisso) => c.tipo === "reuniao" && c.status !== "concluido").length > 0 ? (
                    <div className="divide-y">
                      {todosCompromissos
                        .filter((c: Compromisso) => c.tipo === "reuniao" && c.status !== "concluido")
                        .map((compromisso: Compromisso) => (
                          <CompromissoItem 
                            key={compromisso.id} 
                            compromisso={compromisso}
                            clientesPF={clientesPF}
                            clientesPJ={clientesPJ}
                            processos={processos}
                            usuarios={usuarios}
                          />
                        ))
                      }
                    </div>
                  ) : (
                    <div className="py-8 text-center">
                      <Users className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                      <p className="mt-2 text-muted-foreground">
                        Nenhuma reunião cadastrada
                      </p>
                      <Button 
                        variant="outline" 
                        className="mt-4"
                        onClick={() => {
                          setShowCompromissoForm(true);
                        }}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Adicionar Reunião
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Eventos Gerais Content */}
            <TabsContent value="eventos" className="mt-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-lg font-sans">Eventos Gerais</CardTitle>
                  <div className="flex items-center gap-2">
                    <div className="relative max-w-[200px]">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input 
                        type="text" 
                        placeholder="Buscar eventos..." 
                        className="pl-10"
                      />
                    </div>
                    <Button 
                      className="flex items-center gap-2"
                      onClick={() => {
                        setShowCompromissoForm(true);
                      }}
                    >
                      <Plus className="h-4 w-4" />
                      <span>Novo Evento</span>
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-4">
                  {todosCompromissos.filter((c: Compromisso) => c.tipo === "evento" && c.status !== "concluido").length > 0 ? (
                    <div className="divide-y">
                      {todosCompromissos
                        .filter((c: Compromisso) => c.tipo === "evento" && c.status !== "concluido")
                        .map((compromisso: Compromisso) => (
                          <CompromissoItem 
                            key={compromisso.id} 
                            compromisso={compromisso}
                            clientesPF={clientesPF}
                            clientesPJ={clientesPJ}
                            processos={processos}
                            usuarios={usuarios}
                          />
                        ))
                      }
                    </div>
                  ) : (
                    <div className="py-8 text-center">
                      <CalendarIcon className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                      <p className="mt-2 text-muted-foreground">
                        Nenhum evento geral cadastrado
                      </p>
                      <Button 
                        variant="outline" 
                        className="mt-4"
                        onClick={() => {
                          setShowCompromissoForm(true);
                        }}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Adicionar Evento
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Finalizados Content */}
            <TabsContent value="finalizados" className="mt-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-lg font-sans">Compromissos Finalizados</CardTitle>
                  <div className="flex items-center gap-2">
                    <div className="relative max-w-[200px]">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input 
                        type="text" 
                        placeholder="Buscar finalizados..." 
                        className="pl-10"
                      />
                    </div>
                    <Select
                      value={filtroFinalizados}
                      onValueChange={setFiltroFinalizados}
                    >
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Todos os tipos" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="todos">Todos os tipos</SelectItem>
                        <SelectItem value="prazo">Prazos</SelectItem>
                        <SelectItem value="audiencia">Audiências</SelectItem>
                        <SelectItem value="reuniao">Reuniões</SelectItem>
                        <SelectItem value="evento">Eventos</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-4">
                  {todosCompromissos.filter((c: Compromisso) => {
                    // Filtro básico: mostrar apenas compromissos concluídos
                    const estaConcluido = c.status === "concluido";
                    
                    // Aplicar filtro por tipo se não for "todos"
                    const passaFiltroTipo = filtroFinalizados === "todos" || c.tipo === filtroFinalizados;
                    
                    return estaConcluido && passaFiltroTipo;
                  }).length > 0 ? (
                    <div className="divide-y">
                      {todosCompromissos
                        .filter((c: Compromisso) => {
                          const estaConcluido = c.status === "concluido";
                          const passaFiltroTipo = filtroFinalizados === "todos" || c.tipo === filtroFinalizados;
                          return estaConcluido && passaFiltroTipo;
                        })
                        .map((compromisso: Compromisso) => (
                          <CompromissoItem 
                            key={compromisso.id} 
                            compromisso={compromisso} 
                            clientesPF={clientesPF}
                            clientesPJ={clientesPJ}
                            processos={processos}
                            usuarios={usuarios}
                          />
                        ))
                      }
                    </div>
                  ) : (
                    <div className="py-8 text-center">
                      <CheckCircle2 className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                      <p className="mt-2 text-muted-foreground">
                        {filtroFinalizados === "todos"
                          ? "Nenhum compromisso finalizado"
                          : `Nenhum ${filtroFinalizados === "prazo" ? "prazo" : 
                               filtroFinalizados === "audiencia" ? "audiência" : 
                               filtroFinalizados === "reuniao" ? "reunião" : "evento"} finalizado`}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
        </div>
      </main>
    </div>
  );
}