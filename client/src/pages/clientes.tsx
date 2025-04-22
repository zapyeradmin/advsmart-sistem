import { useState } from "react";
import { Sidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Users, Plus, Search, Filter, Download, Phone } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function ClientesPage() {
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
                <Users className="h-7 w-7 text-accent" />
                Clientes
              </h1>
              <p className="text-muted-foreground">Gerencie todos os seus clientes em um só lugar</p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                <span>Exportar</span>
              </Button>
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                <span>Novo Cliente</span>
              </Button>
            </div>
          </div>
        </header>
        
        {/* Tabs + Search Bar */}
        <div className="mt-6 flex flex-col md:flex-row justify-between gap-4">
          <Tabs defaultValue="todos" className="w-full" onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="todos">Todos</TabsTrigger>
              <TabsTrigger value="pessoa_fisica">Pessoa Física</TabsTrigger>
              <TabsTrigger value="pessoa_juridica">Pessoa Jurídica</TabsTrigger>
              <TabsTrigger value="arquivados">Arquivados</TabsTrigger>
            </TabsList>
          </Tabs>
          
          <div className="flex gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                type="text" 
                placeholder="Buscar clientes..." 
                className="pl-10"
              />
            </div>
            <Button variant="outline" size="icon">
              <Filter className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        {/* Content */}
        <TabsContent value="todos" className="mt-6 space-y-4">
          <Card className="overflow-hidden">
            <CardHeader className="py-4">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg font-sans">Listagem de Clientes</CardTitle>
                <div className="text-sm text-muted-foreground">
                  Mostrando 25 de 246 clientes
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="grid grid-cols-1 divide-y divide-background">
                {/* Example clients - will be replaced with actual data */}
                <ClienteListItem 
                  nome="Maria Silva"
                  tipo="PF"
                  documento="123.456.789-00" 
                  telefone="(11) 98765-4321"
                  origem="Indicação"
                  processos={2}
                  status="Ativo"
                />
                
                <ClienteListItem 
                  nome="João Pereira"
                  tipo="PF"
                  documento="987.654.321-00" 
                  telefone="(11) 91234-5678"
                  origem="Site"
                  processos={1}
                  status="Ativo"
                />
                
                <ClienteListItem 
                  nome="Tech Inovações Ltda"
                  tipo="PJ"
                  documento="12.345.678/0001-90" 
                  telefone="(11) 3456-7890"
                  origem="Parceria"
                  processos={3}
                  status="Ativo"
                />
                
                <ClienteListItem 
                  nome="Ana Costa"
                  tipo="PF"
                  documento="456.789.123-00" 
                  telefone="(11) 97890-1234"
                  origem="Redes Sociais"
                  processos={1}
                  status="Inativo"
                />
                
                <ClienteListItem 
                  nome="Comércio Paulista Ltda"
                  tipo="PJ"
                  documento="98.765.432/0001-10" 
                  telefone="(11) 2345-6789"
                  origem="Indicação"
                  processos={2}
                  status="Ativo"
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
        
        <TabsContent value="pessoa_fisica" className="mt-6">
          {/* Conteúdo similar ao da aba "todos", mas filtrado para pessoa física */}
          <Card className="overflow-hidden">
            <CardHeader className="py-4">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg font-sans">Clientes Pessoa Física</CardTitle>
                <div className="text-sm text-muted-foreground">
                  Mostrando 15 de 182 clientes
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="grid grid-cols-1 divide-y divide-background">
                <ClienteListItem 
                  nome="Maria Silva"
                  tipo="PF"
                  documento="123.456.789-00" 
                  telefone="(11) 98765-4321"
                  origem="Indicação"
                  processos={2}
                  status="Ativo"
                />
                
                <ClienteListItem 
                  nome="João Pereira"
                  tipo="PF"
                  documento="987.654.321-00" 
                  telefone="(11) 91234-5678"
                  origem="Site"
                  processos={1}
                  status="Ativo"
                />
                
                <ClienteListItem 
                  nome="Ana Costa"
                  tipo="PF"
                  documento="456.789.123-00" 
                  telefone="(11) 97890-1234"
                  origem="Redes Sociais"
                  processos={1}
                  status="Inativo"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="pessoa_juridica" className="mt-6">
          {/* Conteúdo similar ao da aba "todos", mas filtrado para pessoa jurídica */}
          <Card className="overflow-hidden">
            <CardHeader className="py-4">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg font-sans">Clientes Pessoa Jurídica</CardTitle>
                <div className="text-sm text-muted-foreground">
                  Mostrando 10 de 64 clientes
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="grid grid-cols-1 divide-y divide-background">
                <ClienteListItem 
                  nome="Tech Inovações Ltda"
                  tipo="PJ"
                  documento="12.345.678/0001-90" 
                  telefone="(11) 3456-7890"
                  origem="Parceria"
                  processos={3}
                  status="Ativo"
                />
                
                <ClienteListItem 
                  nome="Comércio Paulista Ltda"
                  tipo="PJ"
                  documento="98.765.432/0001-10" 
                  telefone="(11) 2345-6789"
                  origem="Indicação"
                  processos={2}
                  status="Ativo"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="arquivados" className="mt-6">
          <Card className="overflow-hidden">
            <CardHeader className="py-4">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg font-sans">Clientes Arquivados</CardTitle>
                <div className="text-sm text-muted-foreground">
                  Mostrando 5 de 12 clientes arquivados
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="grid grid-cols-1 divide-y divide-background">
                <ClienteListItem 
                  nome="Pedro Alves"
                  tipo="PF"
                  documento="111.222.333-44" 
                  telefone="(11) 98888-7777"
                  origem="Indicação"
                  processos={0}
                  status="Arquivado"
                />
                
                <ClienteListItem 
                  nome="Antiga Comércio Ltda"
                  tipo="PJ"
                  documento="11.222.333/0001-44" 
                  telefone="(11) 2222-3333"
                  origem="Site"
                  processos={0}
                  status="Arquivado"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </main>
    </div>
  );
}

// Componente de item de cliente para a listagem
interface ClienteListItemProps {
  nome: string;
  tipo: "PF" | "PJ";
  documento: string;
  telefone: string;
  origem: string;
  processos: number;
  status: string;
}

function ClienteListItem({ nome, tipo, documento, telefone, origem, processos, status }: ClienteListItemProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 hover:bg-secondary/50 transition-colors">
      <div className="flex items-center gap-3">
        <Avatar className="h-10 w-10 bg-accent/10">
          <AvatarFallback className="text-accent">
            {nome.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div>
          <div className="font-medium">{nome}</div>
          <div className="text-sm text-muted-foreground flex items-center gap-2">
            <span>{tipo === "PF" ? "CPF" : "CNPJ"}: {documento}</span>
            <span className="inline-block w-1 h-1 rounded-full bg-muted-foreground"></span>
            <span>Origem: {origem}</span>
          </div>
        </div>
      </div>
      
      <div className="flex flex-wrap md:flex-nowrap items-center gap-4 mt-3 md:mt-0">
        <div className="flex items-center gap-1">
          <Phone className="h-3 w-3 text-accent" />
          <span className="text-sm">{telefone}</span>
        </div>
        
        <div className="flex items-center gap-1 ml-0 md:ml-4">
          <span className="text-sm">Processos: {processos}</span>
        </div>
        
        <Badge 
          variant="outline" 
          className={
            status === "Ativo" 
              ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" 
              : status === "Inativo" 
                ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                : "bg-slate-500/10 text-slate-500 border-slate-500/20"
          }
        >
          {status}
        </Badge>
        
        <div className="flex items-center gap-2 ml-0 md:ml-4">
          <Button variant="ghost" size="sm">Detalhes</Button>
          <Select>
            <SelectTrigger className="w-8 h-8 p-0 border-none">
              <SelectValue placeholder="..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="edit">Editar</SelectItem>
              <SelectItem value="whatsapp">WhatsApp</SelectItem>
              <SelectItem value="archive">Arquivar</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}