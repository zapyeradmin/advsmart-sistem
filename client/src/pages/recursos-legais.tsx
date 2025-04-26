import { useState, useEffect } from "react";
import { DashboardRecomendacoes } from "@/components/recomendacoes/dashboard-recomendacoes";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Loader2, Search, Book, FileText, Gavel, BookOpen, Star } from "lucide-react";
import Layout from "../components/layout";
import { Link, useRoute } from "wouter";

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
      <div className="container mx-auto py-4">
        <div className="grid grid-cols-1 gap-8">
          <div className="bg-secondary/30 rounded-lg p-6 mb-4 border border-accent/20">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-accent-foreground">Recursos Legais</h1>
                <p className="text-muted-foreground mt-2 max-w-2xl">
                  Explore, pesquise e acesse recursos jurídicos relevantes para seu trabalho. 
                  Nossa biblioteca digital contém legislação, jurisprudência, modelos e artigos 
                  selecionados para auxiliar na sua prática jurídica.
                </p>
              </div>
              
              {isAdmin && (
                <Button className="mt-4 md:mt-0" variant="default" size="lg" asChild>
                  <Link to="/recursos-legais/novo">
                    Adicionar Recurso
                  </Link>
                </Button>
              )}
            </div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
            {/* Painel lateral com categorias e busca */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Pesquisar</CardTitle>
                  <CardDescription>
                    Encontre recursos por termos específicos
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmitBusca} className="flex space-x-2">
                    <Input
                      placeholder="Ex: petição inicial, divórcio..."
                      value={termoBusca}
                      onChange={(e) => setTermoBusca(e.target.value)}
                    />
                    <Button type="submit" variant="secondary" disabled={fetchingBusca}>
                      {fetchingBusca ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Search className="h-4 w-4" />
                      )}
                    </Button>
                  </form>
                </CardContent>
                <CardHeader className="pt-2 pb-1">
                  <CardTitle>Categorias</CardTitle>
                </CardHeader>
                <CardContent>
                  {loadingCategorias ? (
                    <div className="flex justify-center p-4">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  ) : errorCategorias ? (
                    <p className="text-sm text-destructive">
                      Erro ao carregar categorias
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 gap-1">
                      {categorias?.map((categoria: any) => (
                        <Link 
                          key={categoria.id} 
                          to={`/recursos-legais/categoria/${categoria.id}`}
                          className="p-1.5 hover:bg-muted rounded-md transition-colors text-xs"
                        >
                          {categoria.nome}
                        </Link>
                      ))}
                    </div>
                  )}
                </CardContent>
                <CardHeader className="pt-2 pb-1">
                  <CardTitle>Tipos</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-1">
                    <Link 
                      to="/recursos-legais/tipo/legislacao"
                      className="flex items-center p-1.5 hover:bg-muted rounded-md transition-colors text-xs"
                    >
                      <Gavel className="h-3 w-3 mr-1" /> Legislação
                    </Link>
                    <Link 
                      to="/recursos-legais/tipo/jurisprudencia"
                      className="flex items-center p-1.5 hover:bg-muted rounded-md transition-colors text-xs"
                    >
                      <BookOpen className="h-3 w-3 mr-1" /> Jurisprudência
                    </Link>
                    <Link 
                      to="/recursos-legais/tipo/modelo"
                      className="flex items-center p-1.5 hover:bg-muted rounded-md transition-colors text-xs"
                    >
                      <FileText className="h-3 w-3 mr-1" /> Modelos
                    </Link>
                    <Link 
                      to="/recursos-legais/tipo/artigo"
                      className="flex items-center p-1.5 hover:bg-muted rounded-md transition-colors text-xs"
                    >
                      <Book className="h-3 w-3 mr-1" /> Artigos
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
                      {loadingCategorias ? "Carregando..." : 
                       categorias?.find((c: any) => c.id === categoriaId)?.nome || "Categoria"}
                    </CardTitle>
                    <CardDescription>
                      Recursos na categoria selecionada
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
                      <ScrollArea className="h-[calc(100vh-350px)] pr-4">
                        <div className="space-y-4">
                          {recursosPorCategoria?.map((recurso: any) => (
                            <Card key={recurso.id} className={recurso.destacado ? "border-2 border-primary shadow-md" : "hover:shadow-md transition-all"}>
                              <CardHeader className="pb-2">
                                <div className="flex justify-between items-start">
                                  <CardTitle className="text-base font-medium">
                                    <div className="flex items-center">
                                      <span className="text-accent mr-2">{getIconeRecurso(recurso.tipo)}</span>
                                      {recurso.titulo}
                                    </div>
                                  </CardTitle>
                                  <Badge variant={recurso.destacado ? "default" : "outline"}>
                                    {recurso.tipo}
                                  </Badge>
                                </div>
                              </CardHeader>
                              <CardContent className="pb-2">
                                <p className="text-sm">
                                  {recurso.descricao || "Sem descrição disponível"}
                                </p>
                                {recurso.tags && recurso.tags.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-2">
                                    {recurso.tags.slice(0, 3).map((tag: string, i: number) => (
                                      <Badge key={i} variant="secondary" className="text-xs">
                                        {tag}
                                      </Badge>
                                    ))}
                                    {recurso.tags.length > 3 && (
                                      <Badge variant="secondary" className="text-xs">
                                        +{recurso.tags.length - 3}
                                      </Badge>
                                    )}
                                  </div>
                                )}
                              </CardContent>
                              <CardFooter className="pt-2 flex justify-between">
                                <div className="text-xs text-muted-foreground">
                                  {recurso.visualizacoes || 0} visualizações
                                </div>
                                <div>
                                  {recurso.url ? (
                                    <Button
                                      variant="default"
                                      size="sm"
                                      asChild
                                    >
                                      <a 
                                        href={recurso.url} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                      >
                                        Acessar Link
                                      </a>
                                    </Button>
                                  ) : (
                                    <Button
                                      variant="default"
                                      size="sm"
                                      asChild
                                    >
                                      <Link to={`/recursos-legais/${recurso.id}`}>
                                        Ver Detalhes
                                      </Link>
                                    </Button>
                                  )}
                                </div>
                              </CardFooter>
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
                      <ScrollArea className="h-[calc(100vh-350px)] pr-4">
                        <div className="space-y-4">
                          {recursosPorTipo?.map((recurso: any) => (
                            <Card key={recurso.id} className={recurso.destacado ? "border-2 border-primary shadow-md" : "hover:shadow-md transition-all"}>
                              <CardHeader className="pb-2">
                                <div className="flex justify-between items-start">
                                  <CardTitle className="text-base font-medium">
                                    <div className="flex items-center">
                                      <span className="text-accent mr-2">{getIconeRecurso(recurso.tipo)}</span>
                                      {recurso.titulo}
                                    </div>
                                  </CardTitle>
                                  <Badge variant={recurso.destacado ? "default" : "outline"}>
                                    {recurso.tipo}
                                  </Badge>
                                </div>
                              </CardHeader>
                              <CardContent className="pb-2">
                                <p className="text-sm">
                                  {recurso.descricao || "Sem descrição disponível"}
                                </p>
                                {recurso.tags && recurso.tags.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-2">
                                    {recurso.tags.slice(0, 3).map((tag: string, i: number) => (
                                      <Badge key={i} variant="secondary" className="text-xs">
                                        {tag}
                                      </Badge>
                                    ))}
                                    {recurso.tags.length > 3 && (
                                      <Badge variant="secondary" className="text-xs">
                                        +{recurso.tags.length - 3}
                                      </Badge>
                                    )}
                                  </div>
                                )}
                              </CardContent>
                              <CardFooter className="pt-2 flex justify-between">
                                <div className="text-xs text-muted-foreground">
                                  {recurso.visualizacoes || 0} visualizações
                                </div>
                                <div>
                                  {recurso.url ? (
                                    <Button
                                      variant="default"
                                      size="sm"
                                      asChild
                                    >
                                      <a 
                                        href={recurso.url} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                      >
                                        Acessar Link
                                      </a>
                                    </Button>
                                  ) : (
                                    <Button
                                      variant="default"
                                      size="sm"
                                      asChild
                                    >
                                      <Link to={`/recursos-legais/${recurso.id}`}>
                                        Ver Detalhes
                                      </Link>
                                    </Button>
                                  )}
                                </div>
                              </CardFooter>
                            </Card>
                          ))}
                        </div>
                      </ScrollArea>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <Tabs defaultValue={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="mb-4">
                    <TabsTrigger value="recomendacoes">Recomendações</TabsTrigger>
                    <TabsTrigger value="destaque">Em Destaque</TabsTrigger>
                    <TabsTrigger value="busca">Resultados da Busca</TabsTrigger>
                  </TabsList>
                
                  <TabsContent value="recomendacoes">
                    <DashboardRecomendacoes />
                  </TabsContent>
                  
                  <TabsContent value="destaque">
                    <Card>
                      <CardHeader>
                        <CardTitle>Recursos em Destaque</CardTitle>
                        <CardDescription>
                          Recursos legais populares e relevantes para você
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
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
                                <Card key={recurso.id} className={recurso.destacado ? "border-2 border-primary shadow-md" : "hover:shadow-md transition-all"}>
                                  <CardHeader className="pb-2">
                                    <div className="flex justify-between items-start">
                                      <CardTitle className="text-base font-medium">
                                        <div className="flex items-center">
                                          <span className="text-accent mr-2">{getIconeRecurso(recurso.tipo)}</span>
                                          {recurso.titulo}
                                        </div>
                                      </CardTitle>
                                      <Badge variant={recurso.destacado ? "default" : "outline"}>
                                        {recurso.tipo}
                                      </Badge>
                                    </div>
                                  </CardHeader>
                                  <CardContent className="pb-2">
                                    <p className="text-sm">
                                      {recurso.descricao || "Sem descrição disponível"}
                                    </p>
                                    {recurso.tags && recurso.tags.length > 0 && (
                                      <div className="flex flex-wrap gap-1 mt-2">
                                        {recurso.tags.slice(0, 3).map((tag: string, i: number) => (
                                          <Badge key={i} variant="secondary" className="text-xs">
                                            {tag}
                                          </Badge>
                                        ))}
                                        {recurso.tags.length > 3 && (
                                          <Badge variant="secondary" className="text-xs">
                                            +{recurso.tags.length - 3}
                                          </Badge>
                                        )}
                                      </div>
                                    )}
                                  </CardContent>
                                  <CardFooter className="pt-2 flex justify-between">
                                    <div className="text-xs text-muted-foreground">
                                      {recurso.visualizacoes || 0} visualizações
                                    </div>
                                    <div>
                                      {recurso.url ? (
                                        <Button
                                          variant="default"
                                          size="sm"
                                          asChild
                                        >
                                          <a 
                                            href={recurso.url} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                          >
                                            Acessar Link
                                          </a>
                                        </Button>
                                      ) : (
                                        <Button
                                          variant="default"
                                          size="sm"
                                          asChild
                                        >
                                          <Link to={`/recursos-legais/${recurso.id}`}>
                                            Ver Detalhes
                                          </Link>
                                        </Button>
                                      )}
                                    </div>
                                  </CardFooter>
                                </Card>
                              ))}
                            </div>
                          </ScrollArea>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>
                  
                  <TabsContent value="busca">
                    <Card>
                      <CardHeader>
                        <CardTitle>Resultados da Busca</CardTitle>
                        <CardDescription>
                          Resultados para: "{termoBusca}"
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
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
                              Nenhum resultado encontrado para: "{termoBusca}"
                            </p>
                          </div>
                        ) : (
                          <ScrollArea className="h-[calc(100vh-350px)] pr-4">
                            <div className="space-y-4">
                              {resultadosBusca?.map((recurso: any) => (
                                <Card key={recurso.id} className="hover:shadow-md transition-all">
                                  <CardHeader className="pb-2">
                                    <div className="flex justify-between items-start">
                                      <CardTitle className="text-base font-medium">
                                        <div className="flex items-center">
                                          <span className="text-accent mr-2">{getIconeRecurso(recurso.tipo)}</span>
                                          {recurso.titulo}
                                        </div>
                                      </CardTitle>
                                      <Badge variant="outline">
                                        {recurso.tipo}
                                      </Badge>
                                    </div>
                                  </CardHeader>
                                  <CardContent className="pb-2">
                                    <p className="text-sm">
                                      {recurso.descricao || "Sem descrição disponível"}
                                    </p>
                                    {recurso.tags && recurso.tags.length > 0 && (
                                      <div className="flex flex-wrap gap-1 mt-2">
                                        {recurso.tags.slice(0, 3).map((tag: string, i: number) => (
                                          <Badge key={i} variant="secondary" className="text-xs">
                                            {tag}
                                          </Badge>
                                        ))}
                                        {recurso.tags.length > 3 && (
                                          <Badge variant="secondary" className="text-xs">
                                            +{recurso.tags.length - 3}
                                          </Badge>
                                        )}
                                      </div>
                                    )}
                                  </CardContent>
                                  <CardFooter className="pt-2 flex justify-between">
                                    <div className="text-xs text-muted-foreground">
                                      {recurso.visualizacoes || 0} visualizações
                                    </div>
                                    <div>
                                      {recurso.url ? (
                                        <Button
                                          variant="default"
                                          size="sm"
                                          asChild
                                        >
                                          <a 
                                            href={recurso.url} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                          >
                                            Acessar Link
                                          </a>
                                        </Button>
                                      ) : (
                                        <Button
                                          variant="default"
                                          size="sm"
                                          asChild
                                        >
                                          <Link to={`/recursos-legais/${recurso.id}`}>
                                            Ver Detalhes
                                          </Link>
                                        </Button>
                                      )}
                                    </div>
                                  </CardFooter>
                                </Card>
                              ))}
                            </div>
                          </ScrollArea>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}