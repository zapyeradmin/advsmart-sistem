import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import Layout from "../components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, ArrowLeft, ExternalLink, Edit, MessageSquare, Download } from "lucide-react";
import ReactMarkdown from "react-markdown";

export default function RecursoDetalhes() {
  const { user } = useAuth();
  const [, params] = useRoute("/recursos-legais/:id");
  const recursoId = params?.id ? parseInt(params.id) : 0;
  const isAdmin = user?.papel === "administrador";

  // Incrementar visualização
  useEffect(() => {
    if (recursoId) {
      // Fazer chamada para incrementar visualização
      const incrementarVisualizacao = async () => {
        try {
          await apiRequest("GET", `/api/recursos-legais/${recursoId}`);
          // A visualização é incrementada automaticamente pelo backend
        } catch (error) {
          console.error("Erro ao registrar visualização:", error);
        }
      };
      
      incrementarVisualizacao();
    }
  }, [recursoId]);

  // Buscar detalhes do recurso
  const {
    data: recurso,
    isLoading,
    error
  } = useQuery({
    queryKey: ["/api/recursos-legais/detalhe", recursoId],
    queryFn: async () => {
      if (!recursoId) return null;
      const response = await apiRequest("GET", `/api/recursos-legais/${recursoId}`);
      return response.json();
    },
    enabled: !!recursoId,
  });

  // Função para renderizar o conteúdo principal do recurso
  const renderConteudo = () => {
    if (!recurso) return null;

    // Se tiver URL externa, mostrar link
    if (recurso.url) {
      return (
        <div className="flex flex-col items-center justify-center py-10">
          <p className="mb-4 text-lg text-center">
            Este recurso está disponível em um link externo:
          </p>
          <Button className="flex items-center" asChild>
            <a href={recurso.url} target="_blank" rel="noopener noreferrer">
              Acessar Recurso <ExternalLink className="ml-2 h-4 w-4" />
            </a>
          </Button>
        </div>
      );
    }

    // Se tiver arquivo para baixar
    if (recurso.arquivo) {
      return (
        <div className="flex flex-col items-center justify-center py-10">
          <p className="mb-4 text-lg text-center">
            Este recurso está disponível para download:
          </p>
          <Button className="flex items-center" asChild>
            <a href={recurso.arquivo} download>
              Baixar Arquivo <Download className="ml-2 h-4 w-4" />
            </a>
          </Button>
        </div>
      );
    }

    // Se tiver conteúdo em Markdown
    if (recurso.conteudo) {
      return (
        <div className="prose prose-stone dark:prose-invert max-w-none max-h-[calc(100vh-350px)] overflow-y-auto pr-4">
          <ReactMarkdown>{recurso.conteudo}</ReactMarkdown>
        </div>
      );
    }

    // Fallback para quando só tem descrição
    return (
      <div className="py-10 text-center">
        <p className="text-muted-foreground">
          Este recurso não possui conteúdo detalhado disponível.
        </p>
      </div>
    );
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="h-full w-full px-6 py-6">
          <div className="flex justify-center items-center min-h-[50vh]">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !recurso) {
    return (
      <Layout>
        <div className="h-full w-full px-6 py-6">
          <Card>
            <CardHeader>
              <CardTitle>Erro</CardTitle>
              <CardDescription>Não foi possível carregar o recurso</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-destructive">
                {error instanceof Error ? error.message : "Recurso não encontrado"}
              </p>
            </CardContent>
            <CardFooter>
              <Button variant="secondary" asChild>
                <Link to="/recursos-legais">
                  <ArrowLeft className="h-4 w-4 mr-2" /> Voltar
                </Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="h-full w-full px-6 py-6">
        <div className="mb-6">
          <Button variant="ghost" className="p-0 mb-4" asChild>
            <Link to="/recursos-legais">
              <ArrowLeft className="h-4 w-4 mr-2" /> Voltar para recursos
            </Link>
          </Button>

          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{recurso.titulo}</h1>
              <div className="flex items-center mt-2 space-x-2">
                <Badge variant="outline">{recurso.tipo}</Badge>
                {recurso.destacado && <Badge variant="default">Destaque</Badge>}
                {recurso.tags?.map((tag: string, index: number) => (
                  <Badge key={index} variant="secondary">{tag}</Badge>
                ))}
              </div>
            </div>
            
            {isAdmin && (
              <Button variant="outline" asChild>
                <Link to={`/recursos-legais/editar/${recursoId}`}>
                  <Edit className="h-4 w-4 mr-2" /> Editar
                </Link>
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Informações sobre o recurso */}
          <div className="md:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Informações</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Tipo</h3>
                  <p>{recurso.tipo}</p>
                </div>
                
                {recurso.areas_direito && recurso.areas_direito.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">Áreas do Direito</h3>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {recurso.areas_direito.map((area: string, index: number) => (
                        <Badge key={index} variant="secondary">{area}</Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Publicado em</h3>
                  <p>{new Date(recurso.criado_em || new Date()).toLocaleDateString("pt-BR")}</p>
                </div>
                
                {recurso.atualizado_em && (
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">Atualizado em</h3>
                    <p>{new Date(recurso.atualizado_em).toLocaleDateString("pt-BR")}</p>
                  </div>
                )}
                
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Visualizações</h3>
                  <p>{recurso.visualizacoes || 0}</p>
                </div>
                
                {/* Link para gerar recomendações baseadas neste recurso */}
                {user && (
                  <Button 
                    variant="outline" 
                    className="w-full mt-4"
                    asChild
                  >
                    <Link to={`/assistente-ia?sugestao=${encodeURIComponent(recurso.titulo)}`}>
                      <MessageSquare className="h-4 w-4 mr-2" /> 
                      Consultar IA sobre este tema
                    </Link>
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Conteúdo principal */}
          <div className="md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Conteúdo</CardTitle>
                {recurso.descricao && (
                  <CardDescription className="text-base font-normal">
                    {recurso.descricao}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <Separator className="my-2" />
                {renderConteudo()}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}