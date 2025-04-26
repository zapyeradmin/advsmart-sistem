import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Book, FileText, Gavel, CheckCircle, BookOpen, Star } from "lucide-react";
import { Link } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export type RecursoRecomendado = {
  id: number;
  recurso_id: number;
  usuario_id: number;
  contexto?: string;
  conversa_id?: number;
  processo_id?: number;
  recomendado_em: string;
  visualizado: boolean;
  relevancia: number;
  recurso?: RecursoLegal;
};

export type RecursoLegal = {
  id: number;
  tipo: string;
  titulo: string;
  descricao?: string;
  conteudo?: string;
  url?: string;
  arquivo?: string;
  publicado: boolean;
  destacado: boolean;
  visualizacoes: number;
  categoria_id?: number;
  criado_por?: number;
  criado_em: string;
  atualizado_em?: string;
  tags?: string[];
  areas_direito?: string[];
  termo_busca?: string;
  relevancia: number;
};

export function DashboardRecomendacoes() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("nao-vistas");

  // Buscar recomendações não vistas
  const {
    data: recomendacoesNaoVistas,
    isLoading: loadingNaoVistas,
    error: errorNaoVistas
  } = useQuery({
    queryKey: ["/api/recomendacoes/nao-vistas", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const response = await apiRequest("GET", `/api/recomendacoes/nao-vistas/${user.id}`);
      const recomendacoes = await response.json();
      return recomendacoes;
    },
    enabled: !!user,
  });

  // Buscar todas as recomendações
  const {
    data: todasRecomendacoes,
    isLoading: loadingTodas,
    error: errorTodas
  } = useQuery({
    queryKey: ["/api/recomendacoes/usuario", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const response = await apiRequest("GET", `/api/recomendacoes/usuario/${user.id}?limit=20`);
      const recomendacoes = await response.json();
      return recomendacoes;
    },
    enabled: !!user,
  });

  // Buscar detalhes dos recursos recomendados
  const {
    data: recursosDetalhes,
    isLoading: loadingRecursos
  } = useQuery({
    queryKey: ["/api/recursos-legais/detalhes", recomendacoesNaoVistas, todasRecomendacoes],
    queryFn: async () => {
      if (!recomendacoesNaoVistas && !todasRecomendacoes) return {};
      
      // Mesclar todas as recomendações para buscar detalhes
      const todasRecs = [
        ...(recomendacoesNaoVistas || []),
        ...(todasRecomendacoes || [])
      ];
      
      // Extrair IDs únicos
      const recursoIds = Array.from(new Set(todasRecs.map(rec => rec.recurso_id)));
      
      // Buscar detalhes de cada recurso
      const detalhes: Record<number, RecursoLegal> = {};
      
      await Promise.all(recursoIds.map(async (id) => {
        try {
          const response = await apiRequest("GET", `/api/recursos-legais/${id}`);
          const recurso = await response.json();
          detalhes[id] = recurso;
        } catch (error) {
          console.error(`Erro ao buscar detalhes do recurso ${id}:`, error);
        }
      }));
      
      return detalhes;
    },
    enabled: !!(recomendacoesNaoVistas || todasRecomendacoes),
  });

  // Marcar recomendação como visualizada
  const marcarVisualizadaMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("POST", `/api/recomendacoes/marcar-visualizada/${id}`);
      return response.json();
    },
    onSuccess: () => {
      // Invalidar queries para recarregar os dados
      queryClient.invalidateQueries({ queryKey: ["/api/recomendacoes/nao-vistas"] });
      queryClient.invalidateQueries({ queryKey: ["/api/recomendacoes/usuario"] });
      
      toast({
        title: "Recomendação visualizada",
        description: "A recomendação foi marcada como visualizada com sucesso.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro",
        description: `Erro ao marcar recomendação como visualizada: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Dados mesclados com recomendações e seus recursos
  const recomendacoesComDetalhes = (lista?: RecursoRecomendado[]) => {
    if (!lista || !recursosDetalhes) return [];
    
    return lista.map(rec => ({
      ...rec,
      recurso: recursosDetalhes[rec.recurso_id]
    })).filter(rec => rec.recurso); // Filtrar apenas as que têm detalhes
  };

  const handleMarcarVisualizada = (id: number) => {
    marcarVisualizadaMutation.mutate(id);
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

  if (!user) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Recomendações Jurídicas</CardTitle>
          <CardDescription>
            Faça login para ver recomendações personalizadas
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const isLoading = loadingNaoVistas || loadingTodas || loadingRecursos;
  const hasError = errorNaoVistas || errorTodas;

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Carregando Recomendações</CardTitle>
          <CardDescription>
            Aguarde enquanto buscamos suas recomendações personalizadas
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center py-10">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  if (hasError) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Erro ao carregar recomendações</CardTitle>
          <CardDescription>
            Ocorreu um erro ao buscar suas recomendações
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-destructive">
            {errorNaoVistas?.message || errorTodas?.message || "Erro desconhecido"}
          </p>
        </CardContent>
      </Card>
    );
  }

  const naoVistasComDetalhes = recomendacoesComDetalhes(recomendacoesNaoVistas);
  const todasComDetalhes = recomendacoesComDetalhes(todasRecomendacoes);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Recomendações Jurídicas</CardTitle>
        <CardDescription>
          Recursos legais recomendados com base em sua atividade
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="nao-vistas">
              Não Vistas {naoVistasComDetalhes.length > 0 && `(${naoVistasComDetalhes.length})`}
            </TabsTrigger>
            <TabsTrigger value="todas">
              Todas Recomendações
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="nao-vistas">
            {naoVistasComDetalhes.length === 0 ? (
              <div className="p-4 text-center">
                <p className="text-muted-foreground">Você não tem novas recomendações.</p>
              </div>
            ) : (
              <ScrollArea className="h-[calc(100vh-350px)] pr-4">
                <div className="space-y-4">
                  {naoVistasComDetalhes.map((recomendacao) => (
                    <Card key={recomendacao.id} className="border-l-4 border-l-primary">
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-start">
                          <CardTitle className="text-base font-medium">
                            <div className="flex items-center">
                              {getIconeRecurso(recomendacao.recurso?.tipo)}
                              {recomendacao.recurso?.titulo}
                            </div>
                          </CardTitle>
                          <Badge variant="outline" className="ml-2">
                            {recomendacao.recurso?.tipo || "Recurso"}
                          </Badge>
                        </div>
                        <CardDescription className="text-xs">
                          Recomendado em {new Date(recomendacao.recomendado_em).toLocaleDateString()}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="pb-2">
                        <p className="text-sm line-clamp-2">
                          {recomendacao.recurso?.descricao || "Sem descrição disponível"}
                        </p>
                        {recomendacao.contexto && (
                          <p className="text-xs text-muted-foreground mt-2 italic">
                            "{recomendacao.contexto}"
                          </p>
                        )}
                        {recomendacao.recurso?.tags && recomendacao.recurso.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {recomendacao.recurso.tags.slice(0, 3).map((tag, i) => (
                              <Badge key={i} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                            {recomendacao.recurso.tags.length > 3 && (
                              <Badge variant="secondary" className="text-xs">
                                +{recomendacao.recurso.tags.length - 3}
                              </Badge>
                            )}
                          </div>
                        )}
                      </CardContent>
                      <CardFooter className="flex justify-between pt-2">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleMarcarVisualizada(recomendacao.id)}
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Marcar como visto
                        </Button>
                        
                        <div>
                          {recomendacao.recurso?.url ? (
                            <Button
                              variant="default"
                              size="sm"
                              asChild
                            >
                              <a 
                                href={recomendacao.recurso.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                onClick={() => handleMarcarVisualizada(recomendacao.id)}
                              >
                                Ver recurso
                              </a>
                            </Button>
                          ) : (
                            <Button
                              variant="default"
                              size="sm"
                              asChild
                            >
                              <Link 
                                to={`/recursos-legais/${recomendacao.recurso_id}`}
                                onClick={() => handleMarcarVisualizada(recomendacao.id)}
                              >
                                Ver recurso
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
          </TabsContent>
          
          <TabsContent value="todas">
            {todasComDetalhes.length === 0 ? (
              <div className="p-4 text-center">
                <p className="text-muted-foreground">Ainda não há recomendações.</p>
              </div>
            ) : (
              <ScrollArea className="h-[calc(100vh-350px)] pr-4">
                <div className="space-y-4">
                  {todasComDetalhes.map((recomendacao) => (
                    <Card 
                      key={recomendacao.id} 
                      className={recomendacao.visualizado 
                        ? "border-l-4 border-l-secondary" 
                        : "border-l-4 border-l-primary"
                      }
                    >
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-start">
                          <CardTitle className="text-base font-medium">
                            <div className="flex items-center">
                              {getIconeRecurso(recomendacao.recurso?.tipo)}
                              {recomendacao.recurso?.titulo}
                            </div>
                          </CardTitle>
                          <div className="flex items-center">
                            {!recomendacao.visualizado && (
                              <Badge variant="secondary" className="mr-1">
                                Novo
                              </Badge>
                            )}
                            <Badge variant="outline">
                              {recomendacao.recurso?.tipo || "Recurso"}
                            </Badge>
                          </div>
                        </div>
                        <CardDescription className="text-xs">
                          Recomendado em {new Date(recomendacao.recomendado_em).toLocaleDateString()}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="pb-2">
                        <p className="text-sm line-clamp-2">
                          {recomendacao.recurso?.descricao || "Sem descrição disponível"}
                        </p>
                        {recomendacao.contexto && (
                          <p className="text-xs text-muted-foreground mt-2 italic">
                            "{recomendacao.contexto}"
                          </p>
                        )}
                        {recomendacao.recurso?.tags && recomendacao.recurso.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {recomendacao.recurso.tags.slice(0, 3).map((tag, i) => (
                              <Badge key={i} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                            {recomendacao.recurso.tags.length > 3 && (
                              <Badge variant="secondary" className="text-xs">
                                +{recomendacao.recurso.tags.length - 3}
                              </Badge>
                            )}
                          </div>
                        )}
                      </CardContent>
                      <CardFooter className="flex justify-between pt-2">
                        {!recomendacao.visualizado && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleMarcarVisualizada(recomendacao.id)}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Marcar como visto
                          </Button>
                        )}
                        {recomendacao.visualizado && <div />}
                        
                        <div>
                          {recomendacao.recurso?.url ? (
                            <Button
                              variant="default"
                              size="sm"
                              asChild
                            >
                              <a 
                                href={recomendacao.recurso.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                onClick={() => !recomendacao.visualizado && handleMarcarVisualizada(recomendacao.id)}
                              >
                                Ver recurso
                              </a>
                            </Button>
                          ) : (
                            <Button
                              variant="default"
                              size="sm"
                              asChild
                            >
                              <Link 
                                to={`/recursos-legais/${recomendacao.recurso_id}`}
                                onClick={() => !recomendacao.visualizado && handleMarcarVisualizada(recomendacao.id)}
                              >
                                Ver recurso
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
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}