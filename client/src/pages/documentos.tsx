import { useState } from "react";
import { Sidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  Plus, 
  Search, 
  Filter, 
  Download,
  Upload,
  File,
  Image as FileImage,
  Archive as FileArchive,
  FileText as FilePdf,
  FileText as FileSpreadsheet,
  FileX,
  Folder,
  FolderOpen,
  Users,
  Briefcase,
  LayoutGrid as Grid2X2,
  List,
  Calendar,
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
import { formatDate } from "@/lib/utils";

// Exemplos de documentos para demonstração
const documentos = [
  {
    id: 1,
    nome: "Contrato de Prestação de Serviços",
    tipo: "pdf",
    tamanho: "2.4 MB",
    cliente: "Maria Silva",
    categoria: "contrato",
    processo: "0123456-78.2022.8.26.0100",
    dataUpload: "2025-01-15T14:30:00",
    usuario: "Carlos Advogado"
  },
  {
    id: 2,
    nome: "Procuração",
    tipo: "pdf",
    tamanho: "1.2 MB",
    cliente: "Maria Silva",
    categoria: "procuracao",
    processo: "0123456-78.2022.8.26.0100",
    dataUpload: "2025-01-15T14:35:00",
    usuario: "Carlos Advogado"
  },
  {
    id: 3,
    nome: "Petição Inicial",
    tipo: "docx",
    tamanho: "3.5 MB",
    cliente: "Maria Silva",
    categoria: "peticao",
    processo: "0123456-78.2022.8.26.0100",
    dataUpload: "2025-01-16T09:45:00",
    usuario: "Ana Advogada"
  },
  {
    id: 4,
    nome: "Documentos Pessoais",
    tipo: "zip",
    tamanho: "8.7 MB",
    cliente: "João Pereira",
    categoria: "documentos_pessoais",
    processo: "0234567-89.2021.8.26.0100",
    dataUpload: "2025-02-05T11:20:00",
    usuario: "Carlos Advogado"
  },
  {
    id: 5,
    nome: "Contestação",
    tipo: "pdf",
    tamanho: "4.2 MB",
    cliente: "Tech Inovações Ltda",
    categoria: "peticao",
    processo: "0345678-90.2023.8.26.0100",
    dataUpload: "2025-02-10T16:15:00",
    usuario: "Ana Advogada"
  },
  {
    id: 6,
    nome: "Relatório Financeiro",
    tipo: "xlsx",
    tamanho: "1.8 MB",
    cliente: "Tech Inovações Ltda",
    categoria: "financeiro",
    processo: "0345678-90.2023.8.26.0100",
    dataUpload: "2025-02-12T10:30:00",
    usuario: "Pedro Contador"
  },
  {
    id: 7,
    nome: "Fotos do Acidente",
    tipo: "jpg",
    tamanho: "5.6 MB",
    cliente: "Ana Costa",
    categoria: "evidencia",
    processo: "0456789-01.2020.8.26.0100",
    dataUpload: "2025-02-15T14:00:00",
    usuario: "Carlos Advogado"
  }
];

// Componente para exibir um documento
interface Documento {
  id: number;
  nome: string;
  tipo: string;
  tamanho: string;
  cliente: string;
  categoria: string;
  processo: string;
  dataUpload: string;
  usuario: string;
}

interface DocumentoItemProps {
  documento: Documento;
  viewMode: "grid" | "list";
}

function DocumentoItem({ documento, viewMode }: DocumentoItemProps) {
  // Renderiza o ícone apropriado para o tipo de arquivo
  const getFileIcon = (tipo: string) => {
    switch (tipo) {
      case "pdf":
        return <FileText className="h-5 w-5 text-red-500" />;
      case "docx":
        return <FileText className="h-5 w-5 text-blue-500" />;
      case "xlsx":
        return <FileText className="h-5 w-5 text-emerald-500" />;
      case "jpg":
      case "png":
        return <FileImage className="h-5 w-5 text-amber-500" />;
      case "zip":
        return <FileArchive className="h-5 w-5 text-purple-500" />;
      default:
        return <File className="h-5 w-5 text-gray-500" />;
    }
  };
  
  // Renderiza badge para a categoria
  const getCategoryBadge = (categoria: string) => {
    switch (categoria) {
      case "contrato":
        return <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/20">Contrato</Badge>;
      case "procuracao":
        return <Badge variant="outline" className="bg-amber-500/10 text-amber-500 border-amber-500/20">Procuração</Badge>;
      case "peticao":
        return <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/20">Petição</Badge>;
      case "evidencia":
        return <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">Evidência</Badge>;
      case "documentos_pessoais":
        return <Badge variant="outline" className="bg-sky-500/10 text-sky-500 border-sky-500/20">Documentos Pessoais</Badge>;
      case "financeiro":
        return <Badge variant="outline" className="bg-indigo-500/10 text-indigo-500 border-indigo-500/20">Financeiro</Badge>;
      default:
        return <Badge variant="outline">Documento</Badge>;
    }
  };
  
  // Data formatada
  const dataFormatada = formatDate(new Date(documento.dataUpload));
  
  // Renderização em Grid
  if (viewMode === "grid") {
    return (
      <div className="bg-secondary rounded-lg overflow-hidden border border-background/30 hover:border-accent/50 transition-colors group">
        <div className="aspect-square flex items-center justify-center p-4 bg-background/50">
          <div className="h-16 w-16">
            {getFileIcon(documento.tipo)}
          </div>
        </div>
        <div className="p-4">
          <div className="font-medium truncate mb-1" title={documento.nome}>
            {documento.nome}
          </div>
          <div className="flex items-center justify-between text-xs">
            <div className="text-muted-foreground">
              {documento.tamanho}
            </div>
            <div>
              {getCategoryBadge(documento.categoria)}
            </div>
          </div>
          <div className="text-xs text-muted-foreground mt-2 truncate" title={documento.cliente}>
            Cliente: {documento.cliente}
          </div>
          <div className="text-xs text-muted-foreground truncate" title={documento.processo}>
            Processo: {documento.processo}
          </div>
          <div className="mt-4 flex items-center justify-between">
            <Button size="sm" variant="outline" className="w-full mr-1">
              <Download className="h-3 w-3 mr-1" />
              Baixar
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>Visualizar</DropdownMenuItem>
                <DropdownMenuItem>Compartilhar</DropdownMenuItem>
                <DropdownMenuItem>Renomear</DropdownMenuItem>
                <DropdownMenuItem>Mover</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive">Excluir</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    );
  }
  
  // Renderização em Lista
  return (
    <div className="flex items-center py-3 px-4 hover:bg-secondary rounded-lg transition-colors">
      <div className="mr-4">
        {getFileIcon(documento.tipo)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <div className="font-medium truncate" title={documento.nome}>
              {documento.nome}
            </div>
            <div className="text-xs text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 mt-1">
              <span>Tamanho: {documento.tamanho}</span>
              <span>Cliente: {documento.cliente}</span>
              <span>Processo: {documento.processo}</span>
              <span>Enviado em: {dataFormatada}</span>
              <span>Por: {documento.usuario}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {getCategoryBadge(documento.categoria)}
            <Button size="sm" variant="outline">
              <Download className="h-3 w-3 mr-1" />
              Baixar
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>Visualizar</DropdownMenuItem>
                <DropdownMenuItem>Compartilhar</DropdownMenuItem>
                <DropdownMenuItem>Renomear</DropdownMenuItem>
                <DropdownMenuItem>Mover</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive">Excluir</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DocumentosPage() {
  const [activeTab, setActiveTab] = useState("todos");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState("data_recente");
  
  // Filtros para documentos
  const filtrarDocumentos = () => {
    let filtrados = [...documentos];
    
    // Filtro por categoria (tab)
    if (activeTab !== "todos") {
      filtrados = filtrados.filter(doc => doc.categoria === activeTab);
    }
    
    // Ordenação
    switch (sortBy) {
      case "data_recente":
        filtrados.sort((a, b) => 
          new Date(b.dataUpload).getTime() - new Date(a.dataUpload).getTime()
        );
        break;
      case "data_antiga":
        filtrados.sort((a, b) => 
          new Date(a.dataUpload).getTime() - new Date(b.dataUpload).getTime()
        );
        break;
      case "nome_az":
        filtrados.sort((a, b) => a.nome.localeCompare(b.nome));
        break;
      case "nome_za":
        filtrados.sort((a, b) => b.nome.localeCompare(a.nome));
        break;
      case "tamanho":
        filtrados.sort((a, b) => {
          const getTamanhoEmBytes = (tamanho: string) => {
            const parts = tamanho.split(" ");
            const valor = parseFloat(parts[0]);
            const unidade = parts[1];
            switch (unidade) {
              case "KB": return valor * 1024;
              case "MB": return valor * 1024 * 1024;
              case "GB": return valor * 1024 * 1024 * 1024;
              default: return valor;
            }
          };
          return getTamanhoEmBytes(b.tamanho) - getTamanhoEmBytes(a.tamanho);
        });
        break;
    }
    
    return filtrados;
  };
  
  const documentosFiltrados = filtrarDocumentos();

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto pt-0 md:pt-0 pb-10 px-4 md:px-6">
        {/* Header */}
        <header className="sticky top-0 z-20 backdrop-blur-md bg-background/95 pt-16 md:pt-6 pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-sans font-bold flex items-center gap-2">
                <FileText className="h-7 w-7 text-accent" />
                Documentos
              </h1>
              <p className="text-muted-foreground">Gerencie todos os seus documentos em um só lugar</p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                <span>Exportar</span>
              </Button>
              <Button className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                <span>Novo Documento</span>
              </Button>
            </div>
          </div>
        </header>
        
        {/* Navegação e Ferramentas */}
        <div className="mt-4 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="flex items-center gap-1 overflow-x-auto text-sm font-medium text-muted-foreground">
            <Button variant="ghost" size="sm" className="font-medium">
              <Folder className="h-4 w-4 mr-1" />
              Meus Documentos
            </Button>
            <span>/</span>
            <Button variant="ghost" size="sm" className="font-medium">
              <FolderOpen className="h-4 w-4 mr-1" />
              Processos
            </Button>
          </div>
          
          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:max-w-[300px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                type="text" 
                placeholder="Buscar documentos..." 
                className="pl-10"
              />
            </div>
            <Button variant="outline" size="icon">
              <Filter className="h-4 w-4" />
            </Button>
            <Select
              defaultValue={sortBy}
              onValueChange={setSortBy}
            >
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="data_recente">Mais recentes</SelectItem>
                <SelectItem value="data_antiga">Mais antigos</SelectItem>
                <SelectItem value="nome_az">Nome (A-Z)</SelectItem>
                <SelectItem value="nome_za">Nome (Z-A)</SelectItem>
                <SelectItem value="tamanho">Tamanho</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex rounded-md border overflow-hidden">
              <Button 
                variant={viewMode === "grid" ? "default" : "ghost"}
                size="icon"
                className="rounded-none"
                onClick={() => setViewMode("grid")}
              >
                <Grid2X2 className="h-4 w-4" />
              </Button>
              <Button 
                variant={viewMode === "list" ? "default" : "ghost"}
                size="icon"
                className="rounded-none"
                onClick={() => setViewMode("list")}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
        
        {/* Tabs e conteúdo */}
        <div className="mt-6">
          <Tabs defaultValue="todos" onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="todos">Todos</TabsTrigger>
              <TabsTrigger value="contrato">Contratos</TabsTrigger>
              <TabsTrigger value="procuracao">Procurações</TabsTrigger>
              <TabsTrigger value="peticao">Petições</TabsTrigger>
              <TabsTrigger value="evidencia">Evidências</TabsTrigger>
              <TabsTrigger value="documentos_pessoais">Docs. Pessoais</TabsTrigger>
            </TabsList>
            
            {/* Conteúdo para todas as abas */}
            <TabsContent value="todos" className="mt-6">
              {viewMode === "grid" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {documentosFiltrados.map(doc => (
                    <DocumentoItem key={doc.id} documento={doc} viewMode="grid" />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-0">
                    <div className="rounded-md divide-y divide-border">
                      {documentosFiltrados.map(doc => (
                        <DocumentoItem key={doc.id} documento={doc} viewMode="list" />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
            
            {/* Conteúdo para outras abas */}
            <TabsContent value="contrato" className="mt-6">
              {viewMode === "grid" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {documentosFiltrados.map(doc => (
                    <DocumentoItem key={doc.id} documento={doc} viewMode="grid" />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-0">
                    <div className="rounded-md divide-y divide-border">
                      {documentosFiltrados.map(doc => (
                        <DocumentoItem key={doc.id} documento={doc} viewMode="list" />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
            
            <TabsContent value="procuracao" className="mt-6">
              {viewMode === "grid" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {documentosFiltrados.map(doc => (
                    <DocumentoItem key={doc.id} documento={doc} viewMode="grid" />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-0">
                    <div className="rounded-md divide-y divide-border">
                      {documentosFiltrados.map(doc => (
                        <DocumentoItem key={doc.id} documento={doc} viewMode="list" />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
            
            <TabsContent value="peticao" className="mt-6">
              {viewMode === "grid" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {documentosFiltrados.map(doc => (
                    <DocumentoItem key={doc.id} documento={doc} viewMode="grid" />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-0">
                    <div className="rounded-md divide-y divide-border">
                      {documentosFiltrados.map(doc => (
                        <DocumentoItem key={doc.id} documento={doc} viewMode="list" />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
            
            <TabsContent value="evidencia" className="mt-6">
              {viewMode === "grid" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {documentosFiltrados.map(doc => (
                    <DocumentoItem key={doc.id} documento={doc} viewMode="grid" />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-0">
                    <div className="rounded-md divide-y divide-border">
                      {documentosFiltrados.map(doc => (
                        <DocumentoItem key={doc.id} documento={doc} viewMode="list" />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
            
            <TabsContent value="documentos_pessoais" className="mt-6">
              {viewMode === "grid" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {documentosFiltrados.map(doc => (
                    <DocumentoItem key={doc.id} documento={doc} viewMode="grid" />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-0">
                    <div className="rounded-md divide-y divide-border">
                      {documentosFiltrados.map(doc => (
                        <DocumentoItem key={doc.id} documento={doc} viewMode="list" />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}