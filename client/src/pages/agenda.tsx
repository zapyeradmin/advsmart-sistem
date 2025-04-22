import { useState } from "react";
import { Sidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { 
  CalendarDays, 
  Plus, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Calendar as CalendarIcon, 
  Users, 
  MoreVertical 
} from "lucide-react";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

// Exemplos de compromissos para demonstração
const compromissos = [
  {
    id: 1,
    titulo: "Audiência - Processo #12345",
    data: "2025-04-23T10:00:00",
    tipo: "audiencia",
    cliente: "Maria Silva",
    local: "Fórum Central - Sala 305",
    prioridade: "alta",
    notas: "Levar documentos originais e testemunhas"
  },
  {
    id: 2,
    titulo: "Reunião com cliente",
    data: "2025-04-23T14:30:00",
    tipo: "reuniao",
    cliente: "João Pereira",
    local: "Escritório - Sala de Reuniões",
    prioridade: "media",
    notas: "Discutir proposta de acordo"
  },
  {
    id: 3,
    titulo: "Prazo - Contestação",
    data: "2025-04-23T23:59:00",
    tipo: "prazo",
    cliente: "Tech Inovações Ltda",
    local: "Sistema do Tribunal",
    prioridade: "alta",
    notas: "Ultimo dia para protocolar"
  },
  {
    id: 4,
    titulo: "Reunião da equipe",
    data: "2025-04-24T09:00:00",
    tipo: "reuniao",
    cliente: "Interno",
    local: "Escritório - Sala de Reuniões",
    prioridade: "media",
    notas: "Planejamento semanal"
  },
  {
    id: 5,
    titulo: "Depoimento - Processo #23456",
    data: "2025-04-25T15:00:00",
    tipo: "audiencia",
    cliente: "Ana Costa",
    local: "Fórum Trabalhista - Sala 103",
    prioridade: "alta",
    notas: "Preparar cliente para depoimento"
  }
];

// Componente para exibir um compromisso
interface Compromisso {
  id: number;
  titulo: string;
  data: string;
  tipo: string;
  cliente: string;
  local: string;
  prioridade: string;
  notas: string;
}

interface CompromissoItemProps {
  compromisso: Compromisso;
}

function CompromissoItem({ compromisso }: CompromissoItemProps) {
  const data = new Date(compromisso.data);
  const hora = format(data, "HH:mm");
  
  // Define cores e ícones baseados no tipo
  const getTipoConfig = (tipo: string) => {
    switch (tipo) {
      case "audiencia":
        return {
          label: "Audiência",
          color: "bg-blue-500/10 text-blue-500 border-blue-500/20",
          icon: <CalendarIcon className="h-4 w-4" />
        };
      case "prazo":
        return {
          label: "Prazo",
          color: "bg-red-500/10 text-red-500 border-red-500/20",
          icon: <Clock className="h-4 w-4" />
        };
      case "reuniao":
        return {
          label: "Reunião",
          color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
          icon: <Users className="h-4 w-4" />
        };
      default:
        return {
          label: "Evento",
          color: "bg-accent/10 text-accent border-accent/20",
          icon: <CalendarDays className="h-4 w-4" />
        };
    }
  };
  
  const tipoConfig = getTipoConfig(compromisso.tipo);
  
  return (
    <div className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex items-start gap-4">
        <div className="h-12 w-12 flex-shrink-0 rounded-full bg-secondary flex items-center justify-center">
          <span className="text-lg font-medium">{hora}</span>
        </div>
        
        <div>
          <div className="font-medium flex flex-wrap items-center gap-2">
            {compromisso.titulo}
            <Badge 
              variant="outline" 
              className={tipoConfig.color}
            >
              <span className="flex items-center gap-1">
                {tipoConfig.icon}
                {tipoConfig.label}
              </span>
            </Badge>
            
            {compromisso.prioridade === "alta" && (
              <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/20">
                Urgente
              </Badge>
            )}
          </div>
          
          <div className="text-sm text-muted-foreground mt-1">
            <span className="font-medium">Cliente:</span> {compromisso.cliente} | 
            <span className="font-medium ml-2">Local:</span> {compromisso.local}
          </div>
          
          {compromisso.notas && (
            <div className="text-sm mt-2 bg-secondary p-2 rounded-md">
              {compromisso.notas}
            </div>
          )}
        </div>
      </div>
      
      <div className="flex items-center gap-2 md:flex-shrink-0">
        <Button variant="outline" size="sm">Editar</Button>
        <Button variant="outline" size="icon" className="h-8 w-8">
          <CheckCircle2 className="h-4 w-4" />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>Reagendar</DropdownMenuItem>
            <DropdownMenuItem>Compartilhar</DropdownMenuItem>
            <DropdownMenuItem>Adicionar lembrete</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive">Cancelar</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

export default function AgendaPage() {
  const [activeTab, setActiveTab] = useState("calendario");
  const [date, setDate] = useState<Date>(new Date());
  const [filtroEvento, setFiltroEvento] = useState("todos");
  
  // Filtra compromissos pela data selecionada
  const compromissosDoDia = compromissos.filter(compromisso => {
    const dataCompromisso = new Date(compromisso.data);
    return (
      dataCompromisso.getDate() === date.getDate() &&
      dataCompromisso.getMonth() === date.getMonth() &&
      dataCompromisso.getFullYear() === date.getFullYear()
    );
  }).filter(compromisso => {
    if (filtroEvento === "todos") return true;
    return compromisso.tipo === filtroEvento;
  });
  
  // Ordena pela hora
  const compromissosOrdenados = [...compromissosDoDia].sort((a, b) => {
    return new Date(a.data).getTime() - new Date(b.data).getTime();
  });
  
  // Formata para exibição
  const dataFormatada = format(date, "dd 'de' MMMM 'de' yyyy", { locale: ptBR });

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto pt-0 md:pt-0 pb-10 px-4 md:px-6">
        {/* Header */}
        <header className="sticky top-0 z-20 backdrop-blur-md bg-background/95 pt-16 md:pt-6 pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-sans font-bold flex items-center gap-2">
                <CalendarDays className="h-7 w-7 text-accent" />
                Agenda
              </h1>
              <p className="text-muted-foreground">Gerencie compromissos, audiências e prazos</p>
            </div>
            <div className="flex items-center gap-3">
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                <span>Novo Compromisso</span>
              </Button>
            </div>
          </div>
        </header>
        
        {/* Tabs e conteúdo */}
        <div className="mt-6">
          <Tabs defaultValue="calendario" onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="calendario">Calendário</TabsTrigger>
              <TabsTrigger value="prazos">Prazos</TabsTrigger>
              <TabsTrigger value="audiencias">Audiências</TabsTrigger>
              <TabsTrigger value="reunioes">Reuniões</TabsTrigger>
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
                      className="rounded-md border"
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
                              <p className="font-medium">28 eventos</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 py-2 px-3 bg-secondary rounded-md">
                            <div className="h-8 w-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500">
                              <Clock className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Esta semana</p>
                              <p className="font-medium">8 eventos</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 py-2 px-3 bg-secondary rounded-md">
                            <div className="h-8 w-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                              <CheckCircle2 className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Concluídos</p>
                              <p className="font-medium">14 eventos</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 py-2 px-3 bg-secondary rounded-md">
                            <div className="h-8 w-8 rounded-full bg-red-500/10 flex items-center justify-center text-red-500">
                              <AlertCircle className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Urgentes</p>
                              <p className="font-medium">5 eventos</p>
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
                          <CompromissoItem key={compromisso.id} compromisso={compromisso} />
                        ))}
                      </div>
                    ) : (
                      <div className="py-8 text-center">
                        <CalendarIcon className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                        <p className="mt-2 text-muted-foreground">
                          Nenhum compromisso agendado para esta data
                        </p>
                        <Button variant="outline" className="mt-4">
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
                    <Button className="flex items-center gap-2">
                      <Plus className="h-4 w-4" />
                      <span>Novo Prazo</span>
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-4">
                  <div className="divide-y">
                    <CompromissoItem 
                      compromisso={{
                        id: 1,
                        titulo: "Prazo - Contestação",
                        data: "2025-04-23T23:59:00",
                        tipo: "prazo",
                        cliente: "Tech Inovações Ltda",
                        local: "Sistema do Tribunal",
                        prioridade: "alta",
                        notas: "Ultimo dia para protocolar"
                      }}
                    />
                    
                    <CompromissoItem 
                      compromisso={{
                        id: 2,
                        titulo: "Prazo - Recurso",
                        data: "2025-04-28T23:59:00",
                        tipo: "prazo",
                        cliente: "Maria Silva",
                        local: "Sistema do Tribunal",
                        prioridade: "alta",
                        notas: "Prazo fatal - não prorrogável"
                      }}
                    />
                    
                    <CompromissoItem 
                      compromisso={{
                        id: 3,
                        titulo: "Prazo - Impugnação",
                        data: "2025-05-05T23:59:00",
                        tipo: "prazo",
                        cliente: "João Pereira",
                        local: "Sistema do Tribunal",
                        prioridade: "media",
                        notas: "Verificar documentos adicionais"
                      }}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Audiências Content */}
            <TabsContent value="audiencias" className="mt-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-lg font-sans">Audiências Agendadas</CardTitle>
                  <div className="flex items-center gap-2">
                    <div className="relative max-w-[200px]">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input 
                        type="text" 
                        placeholder="Buscar audiências..." 
                        className="pl-10"
                      />
                    </div>
                    <Button className="flex items-center gap-2">
                      <Plus className="h-4 w-4" />
                      <span>Nova Audiência</span>
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-4">
                  <div className="divide-y">
                    <CompromissoItem 
                      compromisso={{
                        id: 1,
                        titulo: "Audiência - Processo #12345",
                        data: "2025-04-23T10:00:00",
                        tipo: "audiencia",
                        cliente: "Maria Silva",
                        local: "Fórum Central - Sala 305",
                        prioridade: "alta",
                        notas: "Levar documentos originais e testemunhas"
                      }}
                    />
                    
                    <CompromissoItem 
                      compromisso={{
                        id: 2,
                        titulo: "Depoimento - Processo #23456",
                        data: "2025-04-25T15:00:00",
                        tipo: "audiencia",
                        cliente: "Ana Costa",
                        local: "Fórum Trabalhista - Sala 103",
                        prioridade: "alta",
                        notas: "Preparar cliente para depoimento"
                      }}
                    />
                    
                    <CompromissoItem 
                      compromisso={{
                        id: 3,
                        titulo: "Audiência de Conciliação",
                        data: "2025-05-02T09:30:00",
                        tipo: "audiencia",
                        cliente: "Comércio Paulista Ltda",
                        local: "CEJUSC - Sala 15",
                        prioridade: "media",
                        notas: "Possibilidade de acordo"
                      }}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Reuniões Content */}
            <TabsContent value="reunioes" className="mt-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-lg font-sans">Reuniões Agendadas</CardTitle>
                  <div className="flex items-center gap-2">
                    <div className="relative max-w-[200px]">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input 
                        type="text" 
                        placeholder="Buscar reuniões..." 
                        className="pl-10"
                      />
                    </div>
                    <Button className="flex items-center gap-2">
                      <Plus className="h-4 w-4" />
                      <span>Nova Reunião</span>
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-4">
                  <div className="divide-y">
                    <CompromissoItem 
                      compromisso={{
                        id: 1,
                        titulo: "Reunião com cliente",
                        data: "2025-04-23T14:30:00",
                        tipo: "reuniao",
                        cliente: "João Pereira",
                        local: "Escritório - Sala de Reuniões",
                        prioridade: "media",
                        notas: "Discutir proposta de acordo"
                      }}
                    />
                    
                    <CompromissoItem 
                      compromisso={{
                        id: 2,
                        titulo: "Reunião da equipe",
                        data: "2025-04-24T09:00:00",
                        tipo: "reuniao",
                        cliente: "Interno",
                        local: "Escritório - Sala de Reuniões",
                        prioridade: "media",
                        notas: "Planejamento semanal"
                      }}
                    />
                    
                    <CompromissoItem 
                      compromisso={{
                        id: 3,
                        titulo: "Assessoria jurídica",
                        data: "2025-04-26T11:00:00",
                        tipo: "reuniao",
                        cliente: "Tech Inovações Ltda",
                        local: "Sala Virtual - Teams",
                        prioridade: "baixa",
                        notas: "Revisão de contratos"
                      }}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}