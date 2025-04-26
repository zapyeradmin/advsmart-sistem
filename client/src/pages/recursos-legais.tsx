import { useState, useEffect } from "react";
import { DashboardRecomendacoes } from "@/components/recomendacoes/dashboard-recomendacoes";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Loader2, Search, Book, FileText, Gavel, BookOpen, Star, Filter, PlusCircle, History, TrendingUp } from "lucide-react";
import Layout from "../components/layout";
import { Link, useRoute } from "wouter";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export default function RecursosLegais() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [termoBusca, setTermoBusca] = useState("");
  const [activeTab, setActiveTab] = useState("destaque");
  const isAdmin = user?.papel === "administrador";
  
  // Capturar parâmetros de rota
  const [matchCategoria, categoriaParams] = useRoute("/recursos-legais/categoria/:categoriaId");
  const [matchTipo, tipoParams] = useRoute("/recursos-legais/tipo/:tipo");
  
  const categoriaId = matchCategoria ? parseInt(categoriaParams?.categoriaId || "0") : null;
  const tipoFiltro = matchTipo ? tipoParams?.tipo : null;
  
  // Definir título da página com base no filtro
  useEffect(() => {
    if (categoriaId) {
      setActiveTab("categoria");
    } else if (tipoFiltro) {
      setActiveTab("tipo");
    } else {
      setActiveTab("destaque");
    }
  }, [categoriaId, tipoFiltro]);

  // Busca de recursos por termo
  const {
    data: resultadosBusca,
    isLoading: loadingBusca,
    isFetching: fetchingBusca,
    error: errorBusca,
    refetch: refetchBusca
  } = useQuery({
    queryKey: ["/api/recursos-legais/pesquisa", termoBusca],
    queryFn: async () => {
      if (!termoBusca) return [];
      const response = await apiRequest("GET", `/api/recursos-legais/pesquisa?q=${encodeURIComponent(termoBusca)}`);
      return response.json();
    },
    enabled: false // Não executar automaticamente, apenas quando solicitado
  });

  // Buscar categorias de recursos
  const {
    data: categorias,
    isLoading: loadingCategorias,
    error: errorCategorias
  } = useQuery({
    queryKey: ["/api/recursos-legais/categorias"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/recursos-legais/categorias");
      return response.json();
    }
  });

  // Buscar recursos por categoria
  const {
    data: recursosPorCategoria,
    isLoading: loadingCategoriaMostrada,
    error: errorCategoriaMostrada
  } = useQuery({
    queryKey: ["/api/recursos-legais/categoria", categoriaId],
    queryFn: async () => {
      if (!categoriaId) return [];
      const response = await apiRequest("GET", `/api/recursos-legais/categoria/${categoriaId}`);
      return response.json();
    },
    enabled: !!categoriaId
  });
  
  // Buscar recursos por tipo
  const {
    data: recursosPorTipo,
    isLoading: loadingTipoMostrado,
    error: errorTipoMostrado
  } = useQuery({
    queryKey: ["/api/recursos-legais/tipo", tipoFiltro],
    queryFn: async () => {
      if (!tipoFiltro) return [];
      const response = await apiRequest("GET", `/api/recursos-legais/tipo/${tipoFiltro}`);
      return response.json();
    },
    enabled: !!tipoFiltro
  });

  // Buscar recursos em destaque
  const {
    data: recursosDestacados,
    isLoading: loadingDestacados,
    error: errorDestacados
  } = useQuery({
    queryKey: ["/api/recursos-legais"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/recursos-legais?limit=10");
      return response.json();
    }
  });

  const handleSubmitBusca = (e: React.FormEvent) => {
    e.preventDefault();
    if (termoBusca.trim()) {
      refetchBusca();
      setActiveTab("busca");
    } else {
      toast({
        title: "Termo de busca vazio",
        description: "Digite um termo para realizar a busca.",
        variant: "default"
      });
    }
  };

  // Obter ícone para o tipo de recurso
  const getIconeRecurso = (tipo?: string) => {
    switch (tipo?.toLowerCase()) {
      case 'legislacao':
        return <Gavel className="h-4 w-4 mr-1" />;
      case 'jurisprudencia':
        return <BookOpen className="h-4 w-4 mr-1" />;
      case 'modelo':
        return <FileText className="h-4 w-4 mr-1" />;
      case 'artigo':
        return <Book className="h-4 w-4 mr-1" />;
      default:
        return <Star className="h-4 w-4 mr-1" />;
    }
  };

  return (
    <Layout>
      <div className="h-full w-full px-6 py-6">
        <div className="grid grid-cols-1 gap-6">
          <div className="bg-gradient-to-r from-accent/5 to-secondary/50 rounded-lg p-6 mb-4 border border-accent/20 shadow-sm">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-accent-foreground flex items-center">
                  <BookOpen className="h-8 w-8 mr-3 text-accent" />
                  Recursos Legais
                </h1>
                <p className="text-muted-foreground mt-2 max-w-2xl">
                  Explore, pesquise e acesse recursos jurídicos relevantes para seu trabalho. 
                  Nossa biblioteca digital contém legislação, jurisprudência, modelos e artigos 
                  selecionados para auxiliar na sua prática jurídica.
                </p>
              </div>
              
              {isAdmin && (
                <Button className="mt-4 md:mt-0" variant="default" size="lg" asChild>
                  <Link to="/recursos-legais/novo">
                    <PlusCircle className="h-5 w-5 mr-2" />
                    Adicionar Recurso
                  </Link>
                </Button>
              )}
            </div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
            {/* Painel lateral com categorias e busca */}
            <div className="lg:col-span-2">
              <Card className="shadow-sm">
                <CardHeader className="bg-muted/30 rounded-t-lg border-b pb-3">
                  <div className="flex items-center">
                    <Search className="h-5 w-5 mr-2 text-accent-foreground" />
                    <CardTitle>Pesquisar Recursos</CardTitle>
                  </div>
                  <CardDescription>
                    Encontre recursos por termos específicos
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-4 pb-3">
                  <form onSubmit={handleSubmitBusca} className="flex space-x-2">
                    <Input
                      placeholder="Ex: petição inicial, divórcio..."
                      value={termoBusca}
                      onChange={(e) => setTermoBusca(e.target.value)}
                      className="focus-visible:ring-accent"
                    />
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button type="submit" variant="default" disabled={fetchingBusca}>
                            {fetchingBusca ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Search className="h-4 w-4" />
                            )}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Buscar recursos</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </form>
                </CardContent>
                
                <div className="px-6 py-2 bg-muted/30 border-t border-b flex items-center">
                  <Filter className="h-4 w-4 mr-2 text-accent-foreground" />
                  <h3 className="text-sm font-semibold">Filtrar por Categoria</h3>
                </div>
                
                <CardContent className="pt-4 pb-3">
                  {loadingCategorias ? (
                    <div className="flex justify-center p-4">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  ) : errorCategorias ? (
                    <p className="text-sm text-destructive">
                      Erro ao carregar categorias
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      {categorias?.map((categoria: any) => (
                        <Link 
                          key={categoria.id} 
                          to={`/recursos-legais/categoria/${categoria.id}`}
                          className="p-2 hover:bg-accent/10 rounded-md transition-colors text-sm border border-border/50 flex items-center"
                        >
                          <div className="w-2 h-2 rounded-full bg-accent mr-2"></div>
                          {categoria.nome}
                        </Link>
                      ))}
                    </div>
                  )}
                </CardContent>
                
                <div className="px-6 py-2 bg-muted/30 border-t border-b flex items-center">
                  <Star className="h-4 w-4 mr-2 text-accent-foreground" />
                  <h3 className="text-sm font-semibold">Tipos de Recursos</h3>
                </div>
                
                <CardContent className="pt-4 pb-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <Link 
                      to="/recursos-legais/tipo/legislacao"
                      className="flex items-center p-2.5 hover:bg-accent/10 rounded-md transition-colors border border-border/50"
                    >
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center mr-3">
                        <Gavel className="h-4 w-4 text-accent" />
                      </div>
                      <div>
                        <div className="font-medium text-sm">Legislação</div>
                        <div className="text-xs text-muted-foreground">Leis e normas</div>
                      </div>
                    </Link>
                    
                    <Link 
                      to="/recursos-legais/tipo/jurisprudencia"
                      className="flex items-center p-2.5 hover:bg-accent/10 rounded-md transition-colors border border-border/50"
                    >
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center mr-3">
                        <BookOpen className="h-4 w-4 text-accent" />
                      </div>
                      <div>
                        <div className="font-medium text-sm">Jurisprudência</div>
                        <div className="text-xs text-muted-foreground">Decisões e acórdãos</div>
                      </div>
                    </Link>
                    
                    <Link 
                      to="/recursos-legais/tipo/modelo"
                      className="flex items-center p-2.5 hover:bg-accent/10 rounded-md transition-colors border border-border/50"
                    >
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center mr-3">
                        <FileText className="h-4 w-4 text-accent" />
                      </div>
                      <div>
                        <div className="font-medium text-sm">Modelos</div>
                        <div className="text-xs text-muted-foreground">Documentos e petições</div>
                      </div>
                    </Link>
                    
                    <Link 
                      to="/recursos-legais/tipo/artigo"
                      className="flex items-center p-2.5 hover:bg-accent/10 rounded-md transition-colors border border-border/50"
                    >
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center mr-3">
                        <Book className="h-4 w-4 text-accent" />
                      </div>
                      <div>
                        <div className="font-medium text-sm">Artigos</div>
                        <div className="text-xs text-muted-foreground">Textos e análises</div>
                      </div>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Conteúdo principal */}
            <div className="lg:col-span-5">
              {categoriaId ? (
                <Card>
                  <CardHeader>
                    <CardTitle>
                      {loadingCategoriaMostrada ? (
                        <div className="flex items-center space-x-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Carregando categoria...</span>
                        </div>
                      ) : (
                        categorias?.find((c: any) => c.id === categoriaId)?.nome || "Categoria"
                      )}
                    </CardTitle>
                    <CardDescription>
                      Recursos da categoria selecionada
                    </CardDescription>
                    <Button variant="ghost" size="sm" asChild className="mt-2">
                      <Link to="/recursos-legais">Voltar para todos os recursos</Link>
                    </Button>
                  </CardHeader>
                  <CardContent>
                    {loadingCategoriaMostrada ? (
                      <div className="flex justify-center py-10">
                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                      </div>
                    ) : errorCategoriaMostrada ? (
                      <div className="p-4 text-center">
                        <p className="text-destructive">
                          Erro ao carregar recursos da categoria
                        </p>
                      </div>
                    ) : recursosPorCategoria?.length === 0 ? (
                      <div className="p-4 text-center">
                        <p className="text-muted-foreground">
                          Nenhum recurso encontrado nesta categoria
                        </p>
                      </div>
                    ) : (
                      <ScrollArea className="h-[calc(100vh-280px)] pr-4">
                        <div className="space-y-4">
                          {recursosPorCategoria?.map((recurso: any) => (
                            <Card 
                              key={recurso.id} 
                              className={recurso.destacado 
                                ? "border-l-4 border-l-accent bg-muted/10 shadow-md hover:shadow-lg transition-all relative overflow-hidden" 
                                : "hover:shadow-md hover:border-l-2 hover:border-l-accent/70 transition-all relative overflow-hidden"
                              }
                            >
                              {recurso.destacado && (
                                <div className="absolute top-0 right-0">
                                  <div className="bg-accent text-accent-foreground text-xs py-1 px-3 rotate-45 translate-x-4 -translate-y-3 shadow-sm">
                                    Destaque
                                  </div>
                                </div>
                              )}
                              
                              <div className="grid md:grid-cols-[auto_1fr_auto] gap-4">
                                <div className="hidden md:flex items-start pt-6 pl-6">
                                  <div className={`w-12 h-12 rounded-full ${recurso.destacado ? 'bg-accent/20' : 'bg-muted'} flex items-center justify-center`}>
                                    <div className="text-accent text-lg">
                                      {getIconeRecurso(recurso.tipo)}
                                    </div>
                                  </div>
                                </div>
                                
                                <div className="flex-1">
                                  <CardHeader className="pb-2">
                                    <div className="flex justify-between items-start">
                                      <CardTitle className="text-base font-medium">
                                        <div className="flex items-center">
                                          <span className="md:hidden text-accent mr-2">{getIconeRecurso(recurso.tipo)}</span>
                                          {recurso.titulo}
                                        </div>
                                      </CardTitle>
                                      <Badge variant={recurso.destacado ? "default" : "outline"} className="ml-2">
                                        {recurso.tipo}
                                      </Badge>
                                    </div>
                                  </CardHeader>
                                  
                                  <CardContent className="pb-2">
                                    <p className="text-sm text-foreground/80">
                                      {recurso.descricao || "Sem descrição disponível"}
                                    </p>
                                    
                                    {recurso.tags && recurso.tags.length > 0 && (
                                      <div className="flex flex-wrap gap-1 mt-3">
                                        {recurso.tags.slice(0, 3).map((tag: string, i: number) => (
                                          <Badge key={i} variant="secondary" className="text-xs font-normal">
                                            {tag}
                                          </Badge>
                                        ))}
                                        {recurso.tags.length > 3 && (
                                          <Badge variant="secondary" className="text-xs font-normal">
                                            +{recurso.tags.length - 3}
                                          </Badge>
                                        )}
                                      </div>
                                    )}
                                  </CardContent>
                                  
                                  <CardFooter className="pt-2 flex justify-between items-center">
                                    <div className="flex items-center text-xs text-muted-foreground">
                                      <TrendingUp className="h-3 w-3 mr-1 opacity-70" />
                                      {recurso.visualizacoes || 0} visualizações
                                    </div>
                                    
                                    <div>
                                      {recurso.url ? (
                                        <TooltipProvider>
                                          <Tooltip>
                                            <TooltipTrigger asChild>
                                              <Button
                                                variant="default"
                                                size="sm"
                                                asChild
                                                className="font-medium"
                                              >
                                                <a 
                                                  href={recurso.url} 
                                                  target="_blank" 
                                                  rel="noopener noreferrer"
                                                >
                                                  <span className="flex items-center">
                                                    Acessar Link <div className="i-lucide-external-link ml-1 h-3 w-3" />
                                                  </span>
                                                </a>
                                              </Button>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                              <p>Abrir em nova aba</p>
                                            </TooltipContent>
                                          </Tooltip>
                                        </TooltipProvider>
                                      ) : (
                                        <Button
                                          variant="default"
                                          size="sm"
                                          asChild
                                          className="font-medium"
                                        >
                                          <Link to={`/recursos-legais/${recurso.id}`}>
                                            Ver Detalhes
                                          </Link>
                                        </Button>
                                      )}
                                    </div>
                                  </CardFooter>
                                </div>
                              </div>
                            </Card>
                          ))}
                        </div>
                      </ScrollArea>
                    )}
                  </CardContent>
                </Card>
              ) : tipoFiltro ? (
                <Card>
                  <CardHeader>
                    <CardTitle>
                      {tipoFiltro === "legislacao" ? "Legislação" :
                       tipoFiltro === "jurisprudencia" ? "Jurisprudência" :
                       tipoFiltro === "modelo" ? "Modelos" :
                       tipoFiltro === "artigo" ? "Artigos" : "Recursos"}
                    </CardTitle>
                    <CardDescription>
                      Recursos do tipo selecionado
                    </CardDescription>
                    <Button variant="ghost" size="sm" asChild className="mt-2">
                      <Link to="/recursos-legais">Voltar para todos os recursos</Link>
                    </Button>
                  </CardHeader>
                  <CardContent>
                    {loadingTipoMostrado ? (
                      <div className="flex justify-center py-10">
                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                      </div>
                    ) : errorTipoMostrado ? (
                      <div className="p-4 text-center">
                        <p className="text-destructive">
                          Erro ao carregar recursos do tipo
                        </p>
                      </div>
                    ) : recursosPorTipo?.length === 0 ? (
                      <div className="p-4 text-center">
                        <p className="text-muted-foreground">
                          Nenhum recurso encontrado com este tipo
                        </p>
                      </div>
                    ) : (
                      <ScrollArea className="h-[calc(100vh-280px)] pr-4">
                        <div className="space-y-4">
                          {recursosPorTipo?.map((recurso: any) => (
                            <Card 
                              key={recurso.id} 
                              className={recurso.destacado 
                                ? "border-l-4 border-l-accent bg-muted/10 shadow-md hover:shadow-lg transition-all relative overflow-hidden" 
                                : "hover:shadow-md hover:border-l-2 hover:border-l-accent/70 transition-all relative overflow-hidden"
                              }
                            >
                              {recurso.destacado && (
                                <div className="absolute top-0 right-0">
                                  <div className="bg-accent text-accent-foreground text-xs py-1 px-3 rotate-45 translate-x-4 -translate-y-3 shadow-sm">
                                    Destaque
                                  </div>
                                </div>
                              )}
                              
                              <div className="grid md:grid-cols-[auto_1fr_auto] gap-4">
                                <div className="hidden md:flex items-start pt-6 pl-6">
                                  <div className={`w-12 h-12 rounded-full ${recurso.destacado ? 'bg-accent/20' : 'bg-muted'} flex items-center justify-center`}>
                                    <div className="text-accent text-lg">
                                      {getIconeRecurso(recurso.tipo)}
                                    </div>
                                  </div>
                                </div>
                                
                                <div className="flex-1">
                                  <CardHeader className="pb-2">
                                    <div className="flex justify-between items-start">
                                      <CardTitle className="text-base font-medium">
                                        <div className="flex items-center">
                                          <span className="md:hidden text-accent mr-2">{getIconeRecurso(recurso.tipo)}</span>
                                          {recurso.titulo}
                                        </div>
                                      </CardTitle>
                                      <Badge variant={recurso.destacado ? "default" : "outline"} className="ml-2">
                                        {recurso.tipo}
                                      </Badge>
                                    </div>
                                  </CardHeader>
                                  
                                  <CardContent className="pb-2">
                                    <p className="text-sm text-foreground/80">
                                      {recurso.descricao || "Sem descrição disponível"}
                                    </p>
                                    
                                    {recurso.tags && recurso.tags.length > 0 && (
                                      <div className="flex flex-wrap gap-1 mt-3">
                                        {recurso.tags.slice(0, 3).map((tag: string, i: number) => (
                                          <Badge key={i} variant="secondary" className="text-xs font-normal">
                                            {tag}
                                          </Badge>
                                        ))}
                                        {recurso.tags.length > 3 && (
                                          <Badge variant="secondary" className="text-xs font-normal">
                                            +{recurso.tags.length - 3}
                                          </Badge>
                                        )}
                                      </div>
                                    )}
                                  </CardContent>
                                  
                                  <CardFooter className="pt-2 flex justify-between items-center">
                                    <div className="flex items-center text-xs text-muted-foreground">
                                      <TrendingUp className="h-3 w-3 mr-1 opacity-70" />
                                      {recurso.visualizacoes || 0} visualizações
                                    </div>
                                    
                                    <div>
                                      {recurso.url ? (
                                        <TooltipProvider>
                                          <Tooltip>
                                            <TooltipTrigger asChild>
                                              <Button
                                                variant="default"
                                                size="sm"
                                                asChild
                                                className="font-medium"
                                              >
                                                <a 
                                                  href={recurso.url} 
                                                  target="_blank" 
                                                  rel="noopener noreferrer"
                                                >
                                                  <span className="flex items-center">
                                                    Acessar Link <div className="i-lucide-external-link ml-1 h-3 w-3" />
                                                  </span>
                                                </a>
                                              </Button>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                              <p>Abrir em nova aba</p>
                                            </TooltipContent>
                                          </Tooltip>
                                        </TooltipProvider>
                                      ) : (
                                        <Button
                                          variant="default"
                                          size="sm"
                                          asChild
                                          className="font-medium"
                                        >
                                          <Link to={`/recursos-legais/${recurso.id}`}>
                                            Ver Detalhes
                                          </Link>
                                        </Button>
                                      )}
                                    </div>
                                  </CardFooter>
                                </div>
                              </div>
                            </Card>
                          ))}
                        </div>
                      </ScrollArea>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <div className="mb-6">
                  <div className="flex flex-wrap items-center justify-between mb-6 bg-card border rounded-lg p-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className={`px-4 py-2 rounded-md font-medium text-sm cursor-pointer flex items-center transition-all
                        ${activeTab === "recomendacoes" 
                          ? "bg-accent text-accent-foreground shadow-sm" 
                          : "hover:bg-muted"}`}
                        onClick={() => setActiveTab("recomendacoes")}>
                        <Star className={`h-4 w-4 mr-2 ${activeTab === "recomendacoes" ? "text-accent-foreground" : "text-accent"}`} />
                        Recomendações
                      </div>
                      <div className={`px-4 py-2 rounded-md font-medium text-sm cursor-pointer flex items-center transition-all
                        ${activeTab === "destaque" 
                          ? "bg-accent text-accent-foreground shadow-sm" 
                          : "hover:bg-muted"}`}
                        onClick={() => setActiveTab("destaque")}>
                        <TrendingUp className={`h-4 w-4 mr-2 ${activeTab === "destaque" ? "text-accent-foreground" : "text-accent"}`} />
                        Em Destaque
                      </div>
                      <div className={`px-4 py-2 rounded-md font-medium text-sm cursor-pointer flex items-center transition-all
                        ${activeTab === "busca" 
                          ? "bg-accent text-accent-foreground shadow-sm" 
                          : "hover:bg-muted"}`}
                        onClick={() => resultadosBusca && resultadosBusca.length > 0 && setActiveTab("busca")}>
                        <Search className={`h-4 w-4 mr-2 ${activeTab === "busca" ? "text-accent-foreground" : "text-accent"}`} />
                        Resultados da Busca
                        {resultadosBusca && resultadosBusca.length > 0 && (
                          <span className="ml-2 bg-accent-foreground text-accent rounded-full px-2 py-0.5 text-xs">
                            {resultadosBusca.length}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border bg-card overflow-hidden">
                    {activeTab === "recomendacoes" && (
                      <div className="p-4">
                        <DashboardRecomendacoes />
                      </div>
                    )}

                    {activeTab === "destaque" && (
                      <div className="p-4">
                        <div className="flex justify-between items-center mb-4">
                          <div>
                            <h3 className="text-lg font-semibold">Recursos em Destaque</h3>
                            <p className="text-sm text-muted-foreground">
                              Recursos legais populares e relevantes para você
                            </p>
                          </div>
                        </div>
                        
                        {loadingDestacados ? (
                          <div className="flex justify-center py-10">
                            <Loader2 className="h-10 w-10 animate-spin text-primary" />
                          </div>
                        ) : errorDestacados ? (
                          <div className="p-4 text-center">
                            <p className="text-destructive">
                              Erro ao carregar recursos em destaque
                            </p>
                          </div>
                        ) : recursosDestacados?.length === 0 ? (
                          <div className="p-4 text-center">
                            <p className="text-muted-foreground">
                              Nenhum recurso em destaque disponível
                            </p>
                          </div>
                        ) : (
                          <ScrollArea className="h-[calc(100vh-350px)] pr-4">
                            <div className="space-y-4">
                              {recursosDestacados?.map((recurso: any) => (
                                <Card 
                                  key={recurso.id} 
                                  className={recurso.destacado 
                                    ? "border-l-4 border-l-accent bg-muted/10 shadow-md hover:shadow-lg transition-all relative overflow-hidden" 
                                    : "hover:shadow-md hover:border-l-2 hover:border-l-accent/70 transition-all relative overflow-hidden"
                                  }
                                >
                                  {recurso.destacado && (
                                    <div className="absolute top-0 right-0">
                                      <div className="bg-accent text-accent-foreground text-xs py-1 px-3 rotate-45 translate-x-4 -translate-y-3 shadow-sm">
                                        Destaque
                                      </div>
                                    </div>
                                  )}
                                  
                                  <div className="grid md:grid-cols-[auto_1fr_auto] gap-4">
                                    <div className="hidden md:flex items-start pt-6 pl-6">
                                      <div className={`w-12 h-12 rounded-full ${recurso.destacado ? 'bg-accent/20' : 'bg-muted'} flex items-center justify-center`}>
                                        <div className="text-accent text-lg">
                                          {getIconeRecurso(recurso.tipo)}
                                        </div>
                                      </div>
                                    </div>
                                    
                                    <div className="flex-1">
                                      <CardHeader className="pb-2">
                                        <div className="flex justify-between items-start">
                                          <CardTitle className="text-base font-medium">
                                            <div className="flex items-center">
                                              <span className="md:hidden text-accent mr-2">{getIconeRecurso(recurso.tipo)}</span>
                                              {recurso.titulo}
                                            </div>
                                          </CardTitle>
                                          <Badge variant={recurso.destacado ? "default" : "outline"} className="ml-2">
                                            {recurso.tipo}
                                          </Badge>
                                        </div>
                                      </CardHeader>
                                      
                                      <CardContent className="pb-2">
                                        <p className="text-sm text-foreground/80">
                                          {recurso.descricao || "Sem descrição disponível"}
                                        </p>
                                        
                                        {recurso.tags && recurso.tags.length > 0 && (
                                          <div className="flex flex-wrap gap-1 mt-3">
                                            {recurso.tags.slice(0, 3).map((tag: string, i: number) => (
                                              <Badge key={i} variant="secondary" className="text-xs font-normal">
                                                {tag}
                                              </Badge>
                                            ))}
                                            {recurso.tags.length > 3 && (
                                              <Badge variant="secondary" className="text-xs font-normal">
                                                +{recurso.tags.length - 3}
                                              </Badge>
                                            )}
                                          </div>
                                        )}
                                      </CardContent>
                                      
                                      <CardFooter className="pt-2 flex justify-between items-center">
                                        <div className="flex items-center text-xs text-muted-foreground">
                                          <TrendingUp className="h-3 w-3 mr-1 opacity-70" />
                                          {recurso.visualizacoes || 0} visualizações
                                        </div>
                                        
                                        <div>
                                          {recurso.url ? (
                                            <TooltipProvider>
                                              <Tooltip>
                                                <TooltipTrigger asChild>
                                                  <Button
                                                    variant="default"
                                                    size="sm"
                                                    asChild
                                                    className="font-medium"
                                                  >
                                                    <a 
                                                      href={recurso.url} 
                                                      target="_blank" 
                                                      rel="noopener noreferrer"
                                                    >
                                                      <span className="flex items-center">
                                                        Acessar Link <div className="i-lucide-external-link ml-1 h-3 w-3" />
                                                      </span>
                                                    </a>
                                                  </Button>
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                  <p>Abrir em nova aba</p>
                                                </TooltipContent>
                                              </Tooltip>
                                            </TooltipProvider>
                                          ) : (
                                            <Button
                                              variant="default"
                                              size="sm"
                                              asChild
                                              className="font-medium"
                                            >
                                              <Link to={`/recursos-legais/${recurso.id}`}>
                                                Ver Detalhes
                                              </Link>
                                            </Button>
                                          )}
                                        </div>
                                      </CardFooter>
                                    </div>
                                  </div>
                                </Card>
                              ))}
                            </div>
                          </ScrollArea>
                        )}
                      </div>
                    )}

                    {activeTab === "busca" && (
                      <div className="p-4">
                        {loadingBusca ? (
                          <div className="flex justify-center py-10">
                            <Loader2 className="h-10 w-10 animate-spin text-primary" />
                          </div>
                        ) : errorBusca ? (
                          <div className="p-4 text-center">
                            <p className="text-destructive">
                              Erro ao realizar busca
                            </p>
                          </div>
                        ) : !resultadosBusca ? (
                          <div className="p-4 text-center">
                            <p className="text-muted-foreground">
                              Digite um termo e clique no botão de busca
                            </p>
                          </div>
                        ) : resultadosBusca.length === 0 ? (
                          <div className="flex flex-col items-center justify-center py-10 px-4">
                            <Search className="h-16 w-16 text-muted-foreground/30 mb-4" />
                            <p className="text-lg font-medium mb-1">Nenhum resultado encontrado</p>
                            <p className="text-muted-foreground text-center">
                              Não encontramos recursos para "<span className="font-medium">{termoBusca}</span>". Tente outros termos.
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <div className="bg-muted/60 p-3 rounded-md flex items-center justify-between">
                              <h3 className="text-sm text-muted-foreground">
                                <span className="font-medium">{resultadosBusca.length}</span> resultados para: 
                                <span className="ml-1 font-medium text-foreground">"{termoBusca}"</span>
                              </h3>
                              
                              <Button variant="ghost" size="sm" onClick={() => setTermoBusca("")}>
                                Nova pesquisa
                              </Button>
                            </div>
                            
                            <ScrollArea className="h-[calc(100vh-280px)] pr-4">
                              <div className="space-y-4">
                                {resultadosBusca?.map((recurso: any) => (
                                  <Card 
                                    key={recurso.id} 
                                    className={recurso.destacado 
                                      ? "border-l-4 border-l-accent bg-muted/10 shadow-md hover:shadow-lg transition-all relative overflow-hidden" 
                                      : "hover:shadow-md hover:border-l-2 hover:border-l-accent/70 transition-all relative overflow-hidden"
                                    }
                                  >
                                    <div className="grid md:grid-cols-[auto_1fr_auto] gap-4">
                                      <div className="hidden md:flex items-start pt-6 pl-6">
                                        <div className={`w-12 h-12 rounded-full ${recurso.destacado ? 'bg-accent/20' : 'bg-muted'} flex items-center justify-center`}>
                                          <div className="text-accent text-lg">
                                            {getIconeRecurso(recurso.tipo)}
                                          </div>
                                        </div>
                                      </div>
                                      
                                      <div className="flex-1">
                                        <CardHeader className="pb-2">
                                          <div className="flex justify-between items-start">
                                            <CardTitle className="text-base font-medium">
                                              <div className="flex items-center">
                                                <span className="md:hidden text-accent mr-2">{getIconeRecurso(recurso.tipo)}</span>
                                                {recurso.titulo}
                                              </div>
                                            </CardTitle>
                                            <Badge variant={recurso.destacado ? "default" : "outline"} className="ml-2">
                                              {recurso.tipo}
                                            </Badge>
                                          </div>
                                        </CardHeader>
                                        
                                        <CardContent className="pb-2">
                                          <p className="text-sm text-foreground/80">
                                            {recurso.descricao || "Sem descrição disponível"}
                                          </p>
                                          
                                          {recurso.termo_busca && (
                                            <div className="mt-3 p-2 bg-muted rounded-md">
                                              <p className="text-xs text-muted-foreground">
                                                <span className="font-medium">Encontrado em:</span> "{recurso.termo_busca}"
                                              </p>
                                            </div>
                                          )}
                                          
                                          {recurso.tags && recurso.tags.length > 0 && (
                                            <div className="flex flex-wrap gap-1 mt-3">
                                              {recurso.tags.slice(0, 3).map((tag: string, i: number) => (
                                                <Badge key={i} variant="secondary" className="text-xs font-normal">
                                                  {tag}
                                                </Badge>
                                              ))}
                                              {recurso.tags.length > 3 && (
                                                <Badge variant="secondary" className="text-xs font-normal">
                                                  +{recurso.tags.length - 3}
                                                </Badge>
                                              )}
                                            </div>
                                          )}
                                        </CardContent>
                                        
                                        <CardFooter className="pt-2 flex justify-between items-center">
                                          <div className="flex flex-col sm:flex-row sm:items-center text-xs text-muted-foreground gap-1 sm:gap-3">
                                            <div className="flex items-center">
                                              <Star className="h-3 w-3 mr-1 text-amber-500 fill-amber-500" />
                                              Relevância: {Math.round(recurso.relevancia * 100)}%
                                            </div>
                                            <div className="flex items-center">
                                              <TrendingUp className="h-3 w-3 mr-1 opacity-70" />
                                              {recurso.visualizacoes || 0} visualizações
                                            </div>
                                          </div>
                                          
                                          <div>
                                            {recurso.url ? (
                                              <TooltipProvider>
                                                <Tooltip>
                                                  <TooltipTrigger asChild>
                                                    <Button
                                                      variant="default"
                                                      size="sm"
                                                      asChild
                                                      className="font-medium"
                                                    >
                                                      <a 
                                                        href={recurso.url} 
                                                        target="_blank" 
                                                        rel="noopener noreferrer"
                                                      >
                                                        <span className="flex items-center">
                                                          Acessar Link <div className="i-lucide-external-link ml-1 h-3 w-3" />
                                                        </span>
                                                      </a>
                                                    </Button>
                                                  </TooltipTrigger>
                                                  <TooltipContent>
                                                    <p>Abrir em nova aba</p>
                                                  </TooltipContent>
                                                </Tooltip>
                                              </TooltipProvider>
                                            ) : (
                                              <Button
                                                variant="default"
                                                size="sm"
                                                asChild
                                                className="font-medium"
                                              >
                                                <Link to={`/recursos-legais/${recurso.id}`}>
                                                  Ver Detalhes
                                                </Link>
                                              </Button>
                                            )}
                                          </div>
                                        </CardFooter>
                                      </div>
                                    </div>
                                  </Card>
                                ))}
                              </div>
                            </ScrollArea>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}