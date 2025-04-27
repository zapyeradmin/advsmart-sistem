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
  const [activeTab, setActiveTab] = useState("recomendacoes");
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
      setActiveTab("recomendacoes");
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

  // Buscar recursos (todos)
  const {
    data: recursos,
    isLoading: loadingRecursos,
    error: errorRecursos
  } = useQuery({
    queryKey: ["/api/recursos-legais"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/recursos-legais");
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
      <div className="h-[calc(100vh-70px)] w-full py-3 px-6 overflow-hidden">
        <div className="flex justify-between items-center mb-3">
          <h1 className="text-xl font-bold flex items-center">
            <BookOpen className="h-5 w-5 mr-2 text-accent" />
            Recursos Legais
          </h1>
          
          {isAdmin && (
            <Button variant="default" size="sm" asChild>
              <Link to="/recursos-legais/novo">
                <PlusCircle className="h-4 w-4 mr-2" />
                Adicionar Recurso
              </Link>
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 h-[calc(100vh-110px)]">
          {/* Painel lateral com categorias e busca */}
          <div className="lg:col-span-1">
            <Card className="shadow-sm h-full overflow-hidden">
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
                  <Button type="submit" variant="default" disabled={fetchingBusca}>
                    {fetchingBusca ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}
                  </Button>
                </form>
              </CardContent>
              
              <div className="px-6 py-2 bg-muted/30 border-t border-b flex items-center">
                <Filter className="h-4 w-4 mr-2 text-accent-foreground" />
                <h3 className="text-sm font-semibold">Filtrar por Categoria</h3>
              </div>
              
              <ScrollArea className="max-h-[25vh]">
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
              </ScrollArea>
              
              <div className="px-6 py-2 bg-muted/30 border-t border-b flex items-center">
                <Star className="h-4 w-4 mr-2 text-accent-foreground" />
                <h3 className="text-sm font-semibold">Tipos de Recursos</h3>
              </div>
              
              <ScrollArea className="max-h-[25vh]">
                <CardContent className="pt-4 pb-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <Link 
                      to="/recursos-legais/tipo/legislacao"
                      className="flex items-center p-2 hover:bg-accent/10 rounded-md transition-colors border border-border/50"
                    >
                      <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center mr-2">
                        <Gavel className="h-3.5 w-3.5 text-accent" />
                      </div>
                      <div className="font-medium text-xs">Legislação</div>
                    </Link>
                    
                    <Link 
                      to="/recursos-legais/tipo/jurisprudencia"
                      className="flex items-center p-2 hover:bg-accent/10 rounded-md transition-colors border border-border/50"
                    >
                      <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center mr-2">
                        <BookOpen className="h-3.5 w-3.5 text-accent" />
                      </div>
                      <div className="font-medium text-xs">Jurisprudência</div>
                    </Link>
                    
                    <Link 
                      to="/recursos-legais/tipo/modelo"
                      className="flex items-center p-2 hover:bg-accent/10 rounded-md transition-colors border border-border/50"
                    >
                      <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center mr-2">
                        <FileText className="h-3.5 w-3.5 text-accent" />
                      </div>
                      <div className="font-medium text-xs">Modelos</div>
                    </Link>
                    
                    <Link 
                      to="/recursos-legais/tipo/artigo"
                      className="flex items-center p-2 hover:bg-accent/10 rounded-md transition-colors border border-border/50"
                    >
                      <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center mr-2">
                        <Book className="h-3.5 w-3.5 text-accent" />
                      </div>
                      <div className="font-medium text-xs">Artigos</div>
                    </Link>
                  </div>
                </CardContent>
              </ScrollArea>
            </Card>
          </div>
          
          {/* Conteúdo principal */}
          <div className="lg:col-span-2 max-h-full overflow-hidden">
            <Card className="shadow-sm h-full overflow-hidden">
              <CardHeader className="pb-2">
                <div className="flex flex-wrap items-center gap-2">
                  <div className={`px-3 py-1 rounded-md font-medium text-sm cursor-pointer flex items-center transition-all
                    ${activeTab === "recomendacoes" 
                      ? "bg-accent text-accent-foreground shadow-sm" 
                      : "hover:bg-muted"}`}
                    onClick={() => setActiveTab("recomendacoes")}>
                    <Star className={`h-3 w-3 mr-1 ${activeTab === "recomendacoes" ? "text-accent-foreground" : "text-accent"}`} />
                    Recomendações
                  </div>
                  <div className={`px-3 py-1 rounded-md font-medium text-sm cursor-pointer flex items-center transition-all
                    ${activeTab === "busca" 
                      ? "bg-accent text-accent-foreground shadow-sm" 
                      : "hover:bg-muted"}`}
                    onClick={() => resultadosBusca && resultadosBusca.length > 0 && setActiveTab("busca")}>
                    <Search className={`h-3 w-3 mr-1 ${activeTab === "busca" ? "text-accent-foreground" : "text-accent"}`} />
                    Resultados da Busca
                    {resultadosBusca && resultadosBusca.length > 0 && (
                      <span className="ml-2 bg-accent-foreground text-accent rounded-full px-2 py-0.5 text-xs">
                        {resultadosBusca.length}
                      </span>
                    )}
                  </div>
                </div>
              </CardHeader>
              <ScrollArea className="max-h-[calc(100vh-170px)]">
                <CardContent>
                  {activeTab === "recomendacoes" && (
                    <div className="pb-2">
                      <DashboardRecomendacoes />
                    </div>
                  )}

                  {activeTab === "busca" && (
                    <div className="pb-2">
                      <div className="flex justify-between items-center mb-3">
                        <div>
                          <h3 className="text-base font-semibold">Resultados para "{termoBusca}"</h3>
                          <p className="text-sm text-muted-foreground">
                            {resultadosBusca?.length || 0} recursos encontrados
                          </p>
                        </div>
                      </div>
                      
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
                      ) : resultadosBusca?.length === 0 ? (
                        <div className="p-4 text-center">
                          <p className="text-muted-foreground">
                            Nenhum resultado encontrado para "{termoBusca}"
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {resultadosBusca?.map((recurso: any) => (
                            <Card 
                              key={recurso.id} 
                              className="shadow-sm hover:shadow-md transition-all relative overflow-hidden"
                            >
                              <CardHeader className="py-2 px-4">
                                <div className="flex justify-between items-start">
                                  <CardTitle className="text-sm font-medium">
                                    <div className="flex items-center">
                                      <span className="text-accent mr-2">{getIconeRecurso(recurso.tipo)}</span>
                                      {recurso.titulo}
                                    </div>
                                  </CardTitle>
                                  <Badge variant="outline" className="ml-2 text-xs">
                                    {recurso.tipo}
                                  </Badge>
                                </div>
                              </CardHeader>
                              
                              <CardContent className="py-1 px-4">
                                <p className="text-xs text-foreground/80">
                                  {recurso.descricao || "Sem descrição disponível"}
                                </p>
                              </CardContent>
                              
                              <CardFooter className="pt-0 pb-3 px-4 flex justify-between items-center">
                                <div className="flex items-center text-xs text-muted-foreground">
                                  <TrendingUp className="h-3 w-3 mr-1 opacity-70" />
                                  {recurso.visualizacoes || 0} visualizações
                                </div>
                                
                                <Button
                                  variant="default"
                                  size="sm"
                                  asChild
                                  className="font-medium h-7 text-xs"
                                >
                                  <Link to={`/recursos-legais/${recurso.id}`}>
                                    Ver Detalhes
                                  </Link>
                                </Button>
                              </CardFooter>
                            </Card>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === "categoria" && (
                    <div className="pb-2">
                      <div className="flex justify-between items-center mb-3">
                        <div>
                          <h3 className="text-base font-semibold">
                            {loadingCategoriaMostrada ? (
                              <div className="flex items-center space-x-2">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Carregando categoria...</span>
                              </div>
                            ) : (
                              categorias?.find((c: any) => c.id === categoriaId)?.nome || "Categoria"
                            )}
                          </h3>
                        </div>
                        <Button variant="ghost" size="sm" asChild>
                          <Link to="/recursos-legais">Voltar</Link>
                        </Button>
                      </div>
                      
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
                        <div className="space-y-3">
                          {recursosPorCategoria?.map((recurso: any) => (
                            <Card 
                              key={recurso.id} 
                              className="shadow-sm hover:shadow-md transition-all relative overflow-hidden"
                            >
                              <CardHeader className="py-2 px-4">
                                <div className="flex justify-between items-start">
                                  <CardTitle className="text-sm font-medium">
                                    <div className="flex items-center">
                                      <span className="text-accent mr-2">{getIconeRecurso(recurso.tipo)}</span>
                                      {recurso.titulo}
                                    </div>
                                  </CardTitle>
                                  <Badge variant="outline" className="ml-2 text-xs">
                                    {recurso.tipo}
                                  </Badge>
                                </div>
                              </CardHeader>
                              
                              <CardContent className="py-1 px-4">
                                <p className="text-xs text-foreground/80">
                                  {recurso.descricao || "Sem descrição disponível"}
                                </p>
                              </CardContent>
                              
                              <CardFooter className="pt-0 pb-3 px-4 flex justify-between items-center">
                                <div className="flex items-center text-xs text-muted-foreground">
                                  <TrendingUp className="h-3 w-3 mr-1 opacity-70" />
                                  {recurso.visualizacoes || 0} visualizações
                                </div>
                                
                                <Button
                                  variant="default"
                                  size="sm"
                                  asChild
                                  className="font-medium h-7 text-xs"
                                >
                                  <Link to={`/recursos-legais/${recurso.id}`}>
                                    Ver Detalhes
                                  </Link>
                                </Button>
                              </CardFooter>
                            </Card>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === "tipo" && (
                    <div className="pb-2">
                      <div className="flex justify-between items-center mb-3">
                        <div>
                          <h3 className="text-base font-semibold">
                            {tipoFiltro ? tipoFiltro.charAt(0).toUpperCase() + tipoFiltro.slice(1) : "Recurso"}
                          </h3>
                        </div>
                        <Button variant="ghost" size="sm" asChild>
                          <Link to="/recursos-legais">Voltar</Link>
                        </Button>
                      </div>
                      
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
                            Nenhum recurso encontrado deste tipo
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {recursosPorTipo?.map((recurso: any) => (
                            <Card 
                              key={recurso.id} 
                              className="shadow-sm hover:shadow-md transition-all relative overflow-hidden"
                            >
                              <CardHeader className="py-2 px-4">
                                <div className="flex justify-between items-start">
                                  <CardTitle className="text-sm font-medium">
                                    <div className="flex items-center">
                                      <span className="text-accent mr-2">{getIconeRecurso(recurso.tipo)}</span>
                                      {recurso.titulo}
                                    </div>
                                  </CardTitle>
                                  <Badge variant="outline" className="ml-2 text-xs">
                                    {recurso.tipo}
                                  </Badge>
                                </div>
                              </CardHeader>
                              
                              <CardContent className="py-1 px-4">
                                <p className="text-xs text-foreground/80">
                                  {recurso.descricao || "Sem descrição disponível"}
                                </p>
                              </CardContent>
                              
                              <CardFooter className="pt-0 pb-3 px-4 flex justify-between items-center">
                                <div className="flex items-center text-xs text-muted-foreground">
                                  <TrendingUp className="h-3 w-3 mr-1 opacity-70" />
                                  {recurso.visualizacoes || 0} visualizações
                                </div>
                                
                                <Button
                                  variant="default"
                                  size="sm"
                                  asChild
                                  className="font-medium h-7 text-xs"
                                >
                                  <Link to={`/recursos-legais/${recurso.id}`}>
                                    Ver Detalhes
                                  </Link>
                                </Button>
                              </CardFooter>
                            </Card>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </ScrollArea>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}