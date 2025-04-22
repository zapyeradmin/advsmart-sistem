import { useState } from "react";
import { Sidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Briefcase, 
  Plus, 
  Search, 
  Filter, 
  Download, 
  CalendarClock, 
  Clock,
  Banknote,
  FileText,
  MoreHorizontal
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
import { Progress } from "@/components/ui/progress";

export default function ProcessosPage() {
  const [activeTab, setActiveTab] = useState("todos");

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto pt-0 md:pt-0 pb-10 px-4 md:px-6">
        {/* Header */}
        <header className="sticky top-0 z-20 backdrop-blur-md bg-background/95 pt-16 md:pt-6 pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-sans font-bold flex items-center gap-2">
                <Briefcase className="h-7 w-7 text-accent" />
                Processos
              </h1>
              <p className="text-muted-foreground">Gerencie todos os seus processos e acompanhe seu progresso</p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                <span>Exportar</span>
              </Button>
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                <span>Novo Processo</span>
              </Button>
            </div>
          </div>
        </header>
        
        {/* Tabs e conteúdo */}
        <div className="mt-6">
          <Tabs defaultValue="todos" onValueChange={setActiveTab}>
            <div className="flex flex-col md:flex-row justify-between gap-4">
              <TabsList>
                <TabsTrigger value="todos">Todos</TabsTrigger>
                <TabsTrigger value="andamento">Em Andamento</TabsTrigger>
                <TabsTrigger value="aguardando">Aguardando</TabsTrigger>
                <TabsTrigger value="concluidos">Concluídos</TabsTrigger>
                <TabsTrigger value="arquivados">Arquivados</TabsTrigger>
              </TabsList>
              
              <div className="flex gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    type="text" 
                    placeholder="Buscar processos..." 
                    className="pl-10"
                  />
                </div>
                <Button variant="outline" size="icon">
                  <Filter className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            {/* Tab Content: Todos */}
            <TabsContent value="todos" className="mt-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="bg-blue-500/10 border-blue-500/20">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-medium text-blue-500">Em Andamento</p>
                        <h3 className="text-2xl font-bold mt-1">42</h3>
                      </div>
                      <div className="h-8 w-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-500">
                        <Clock className="h-4 w-4" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="bg-amber-500/10 border-amber-500/20">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-medium text-amber-500">Aguardando</p>
                        <h3 className="text-2xl font-bold mt-1">28</h3>
                      </div>
                      <div className="h-8 w-8 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-500">
                        <CalendarClock className="h-4 w-4" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="bg-emerald-500/10 border-emerald-500/20">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-medium text-emerald-500">Concluídos</p>
                        <h3 className="text-2xl font-bold mt-1">65</h3>
                      </div>
                      <div className="h-8 w-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500">
                        <FileText className="h-4 w-4" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="bg-accent/10 border-accent/20">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-medium text-accent">Valor Total</p>
                        <h3 className="text-2xl font-bold mt-1">R$ 1.45M</h3>
                      </div>
                      <div className="h-8 w-8 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                        <Banknote className="h-4 w-4" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <Card className="overflow-hidden">
                <CardHeader className="py-4">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg font-sans">Listagem de Processos</CardTitle>
                    <div className="text-sm text-muted-foreground">
                      Mostrando 25 de 135 processos
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="grid grid-cols-1 divide-y divide-background">
                    {/* Example processes - will be replaced with actual data */}
                    <ProcessoListItem 
                      numero="0123456-78.2022.8.26.0100"
                      tipo="Previdenciário"
                      cliente="Maria Silva"
                      dataInicio="15/03/2022"
                      fase="Instrução Processual"
                      progresso={65}
                      valorCausa={125000}
                      status="Em andamento"
                    />
                    
                    <ProcessoListItem 
                      numero="0234567-89.2021.8.26.0100"
                      tipo="Trabalhista"
                      cliente="João Pereira"
                      dataInicio="22/11/2021"
                      fase="Audiência"
                      progresso={85}
                      valorCausa={78500}
                      status="Em andamento"
                    />
                    
                    <ProcessoListItem 
                      numero="0345678-90.2023.8.26.0100"
                      tipo="Direito Civil"
                      cliente="Tech Inovações Ltda"
                      dataInicio="10/01/2023"
                      fase="Inicial"
                      progresso={25}
                      valorCausa={250000}
                      status="Aguardando"
                    />
                  </div>
                </CardContent>
              </Card>
              
              <div className="flex justify-center mt-6">
                <nav className="flex items-center space-x-2">
                  <Button variant="outline" size="icon" disabled>
                    &lt;
                  </Button>
                  <Button variant="outline" size="sm" className="bg-accent text-accent-foreground">1</Button>
                  <Button variant="outline" size="sm">2</Button>
                  <Button variant="outline" size="sm">3</Button>
                  <Button variant="outline" size="icon">
                    &gt;
                  </Button>
                </nav>
              </div>
            </TabsContent>
            
            {/* Tab Content: Andamento */}
            <TabsContent value="andamento" className="mt-6">
              <Card className="overflow-hidden">
                <CardHeader className="py-4">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg font-sans">Processos em Andamento</CardTitle>
                    <div className="text-sm text-muted-foreground">
                      Mostrando 15 de 42 processos
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="grid grid-cols-1 divide-y divide-background">
                    <ProcessoListItem 
                      numero="0123456-78.2022.8.26.0100"
                      tipo="Previdenciário"
                      cliente="Maria Silva"
                      dataInicio="15/03/2022"
                      fase="Instrução Processual"
                      progresso={65}
                      valorCausa={125000}
                      status="Em andamento"
                    />
                    
                    <ProcessoListItem 
                      numero="0234567-89.2021.8.26.0100"
                      tipo="Trabalhista"
                      cliente="João Pereira"
                      dataInicio="22/11/2021"
                      fase="Audiência"
                      progresso={85}
                      valorCausa={78500}
                      status="Em andamento"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Tab Content: Aguardando */}
            <TabsContent value="aguardando" className="mt-6">
              <Card className="overflow-hidden">
                <CardHeader className="py-4">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg font-sans">Processos Aguardando</CardTitle>
                    <div className="text-sm text-muted-foreground">
                      Mostrando 10 de 28 processos
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="grid grid-cols-1 divide-y divide-background">
                    <ProcessoListItem 
                      numero="0345678-90.2023.8.26.0100"
                      tipo="Direito Civil"
                      cliente="Tech Inovações Ltda"
                      dataInicio="10/01/2023"
                      fase="Inicial"
                      progresso={25}
                      valorCausa={250000}
                      status="Aguardando"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Tab Content: Concluídos */}
            <TabsContent value="concluidos" className="mt-6">
              <Card className="overflow-hidden">
                <CardHeader className="py-4">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg font-sans">Processos Concluídos</CardTitle>
                    <div className="text-sm text-muted-foreground">
                      Mostrando 20 de 65 processos
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="grid grid-cols-1 divide-y divide-background">
                    <ProcessoListItem 
                      numero="0567890-12.2019.8.26.0100"
                      tipo="Tributário"
                      cliente="Comércio Paulista Ltda"
                      dataInicio="18/09/2019"
                      fase="Arquivado"
                      progresso={100}
                      valorCausa={185000}
                      status="Concluído"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Tab Content: Arquivados */}
            <TabsContent value="arquivados" className="mt-6">
              <Card className="overflow-hidden">
                <CardHeader className="py-4">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg font-sans">Processos Arquivados</CardTitle>
                    <div className="text-sm text-muted-foreground">
                      Mostrando 5 de 15 processos
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="grid grid-cols-1 divide-y divide-background">
                    {/* Um exemplo de processo arquivado */}
                    <ProcessoListItem 
                      numero="9876543-21.2018.8.26.0100"
                      tipo="Civil"
                      cliente="Pedro Alves"
                      dataInicio="10/05/2018"
                      fase="Arquivado"
                      progresso={100}
                      valorCausa={45000}
                      status="Arquivado"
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

// Componente de item de processo para a listagem
interface ProcessoListItemProps {
  numero: string;
  tipo: string;
  cliente: string;
  dataInicio: string;
  fase: string;
  progresso: number;
  valorCausa: number;
  status: string;
}

function ProcessoListItem({ numero, tipo, cliente, dataInicio, fase, progresso, valorCausa, status }: ProcessoListItemProps) {
  return (
    <div className="flex flex-col p-4 hover:bg-secondary/50 transition-colors">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10 bg-accent/10">
            <AvatarFallback className="text-accent">
              {cliente.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium flex items-center gap-2">
              {cliente}
              <Badge 
                variant="outline" 
                className={
                  status === "Em andamento" 
                    ? "bg-blue-500/10 text-blue-500 border-blue-500/20" 
                    : status === "Aguardando" 
                      ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                      : status === "Concluído"
                        ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                        : "bg-slate-500/10 text-slate-500 border-slate-500/20"
                }
              >
                {status}
              </Badge>
            </div>
            <div className="text-sm text-muted-foreground flex flex-wrap items-center gap-2">
              <span title={numero}>{numero.split('.')[0]}...</span>
              <span className="inline-block w-1 h-1 rounded-full bg-muted-foreground"></span>
              <span>{tipo}</span>
              <span className="inline-block w-1 h-1 rounded-full bg-muted-foreground"></span>
              <span>Início: {dataInicio}</span>
            </div>
          </div>
        </div>
        
        <div className="flex flex-wrap md:flex-nowrap items-center gap-4 mt-3 md:mt-0">
          <Button variant="ghost" size="sm">Detalhes</Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Ações</DropdownMenuLabel>
              <DropdownMenuItem>Editar</DropdownMenuItem>
              <DropdownMenuItem>Ver documentos</DropdownMenuItem>
              <DropdownMenuItem>Adicionar andamento</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive">Arquivar</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      
      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <span className="text-xs text-muted-foreground">Fase atual</span>
          <p className="text-sm font-medium">{fase}</p>
        </div>
        <div className="col-span-2">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-muted-foreground">Progresso</span>
            <span className="font-medium">{progresso}%</span>
          </div>
          <Progress value={progresso} className="h-2" />
        </div>
      </div>
      
      <div className="mt-4 flex justify-between items-center">
        <div>
          <span className="text-xs text-muted-foreground">Valor da causa</span>
          <p className="text-sm font-medium">R$ {valorCausa.toLocaleString('pt-BR')}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <FileText className="h-3 w-3 mr-1" />
            Petições
          </Button>
          <Button variant="outline" size="sm">
            <CalendarClock className="h-3 w-3 mr-1" />
            Prazos
          </Button>
        </div>
      </div>
    </div>
  );
}