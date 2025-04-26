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
        <div className="flex flex-col items-center justify-center py-4">
          <p className="mb-4 text-center text-white">
            Este recurso está disponível em um link externo:
          </p>
          <Button className="flex items-center bg-blue-600 hover:bg-blue-500 text-white" asChild>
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
        <div className="flex flex-col items-center justify-center py-4">
          <p className="mb-4 text-center text-white">
            Este recurso está disponível para download:
          </p>
          <Button className="flex items-center bg-blue-600 hover:bg-blue-500 text-white" asChild>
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
        <div className="prose prose-invert max-w-none text-blue-50">
          <ReactMarkdown>{recurso.conteudo}</ReactMarkdown>
        </div>
      );
    }

    // Fallback para quando só tem descrição
    return (
      <div className="py-4 text-center">
        <p className="text-blue-200">
          Este recurso não possui conteúdo detalhado disponível.
        </p>
      </div>
    );
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto py-10">
          <Button variant="ghost" className="p-0 mb-4 text-white" asChild>
            <Link to="/recursos-legais">
              <ArrowLeft className="h-4 w-4 mr-2" /> Voltar para recursos
            </Link>
          </Button>
          <div className="flex justify-center items-center min-h-[50vh]">
            <div className="bg-blue-950 rounded-lg p-10 flex flex-col items-center justify-center">
              <Loader2 className="h-12 w-12 animate-spin text-blue-300 mb-4" />
              <p className="text-white text-lg">Carregando recurso...</p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !recurso) {
    return (
      <Layout>
        <div className="container mx-auto py-10">
          <Button variant="ghost" className="p-0 mb-4 text-white" asChild>
            <Link to="/recursos-legais">
              <ArrowLeft className="h-4 w-4 mr-2" /> Voltar para recursos
            </Link>
          </Button>
          
          <div className="bg-blue-950 rounded-lg p-8">
            <h2 className="text-xl font-bold text-white mb-3">Recurso não encontrado</h2>
            <p className="text-blue-200 mb-6">
              Não foi possível carregar o recurso solicitado. 
              {error instanceof Error ? ` Erro: ${error.message}` : " O recurso pode ter sido movido ou excluído."}
            </p>
            <Button 
              variant="secondary" 
              className="bg-blue-800 text-white hover:bg-blue-700"
              asChild
            >
              <Link to="/recursos-legais">
                <ArrowLeft className="h-4 w-4 mr-2" /> Voltar para Recursos Legais
              </Link>
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto py-6">
        <div className="mb-6">
          <Button variant="ghost" className="p-0 mb-4 text-white" asChild>
            <Link to="/recursos-legais">
              <ArrowLeft className="h-4 w-4 mr-2" /> Voltar para recursos
            </Link>
          </Button>

          <div className="mb-6">
            <h1 className="text-3xl font-bold tracking-tight">{recurso.titulo}</h1>
            <div className="flex flex-wrap items-center mt-3 space-x-2">
              {recurso.tags?.map((tag: string, index: number) => (
                <Badge key={index} variant="secondary" className="text-xs mr-1 bg-secondary/20">{tag}</Badge>
              ))}
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            {isAdmin && (
              <Button variant="default" className="ml-auto" asChild>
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
            <div className="bg-blue-950 rounded-lg overflow-hidden">
              <div className="p-6">
                <h2 className="text-xl font-medium text-white mb-4">Informações</h2>
                
                <div className="space-y-5">
                  <div>
                    <h3 className="text-sm font-medium text-blue-300">Tipo</h3>
                    <p className="text-white font-medium mt-1">
                      {recurso.tipo}
                    </p>
                  </div>
                  
                  {recurso.areas_direito && recurso.areas_direito.length > 0 && (
                    <div>
                      <h3 className="text-sm font-medium text-blue-300">Áreas do Direito</h3>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {recurso.areas_direito.map((area: string, index: number) => (
                          <Badge key={index} variant="outline" className="bg-blue-900/50 text-white border-blue-400 text-xs">
                            {area}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div>
                    <h3 className="text-sm font-medium text-blue-300">Publicado em</h3>
                    <p className="text-white mt-1">
                      {new Date(recurso.criado_em || new Date()).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-blue-300">Visualizações</h3>
                    <p className="text-white mt-1">{recurso.visualizacoes || 1}</p>
                  </div>
                </div>
                
                {/* Link para gerar recomendações baseadas neste recurso */}
                {user && (
                  <Button 
                    variant="secondary" 
                    className="w-full mt-8 bg-blue-800 text-white hover:bg-blue-700"
                    asChild
                  >
                    <Link to={`/assistente-ia?sugestao=${encodeURIComponent(recurso.titulo)}`}>
                      <MessageSquare className="h-4 w-4 mr-2" /> 
                      Consultar IA sobre este tema
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Conteúdo principal */}
          <div className="md:col-span-2">
            <div className="bg-blue-950 rounded-lg overflow-hidden">
              <div className="p-6">
                <h2 className="text-xl font-medium text-white mb-4">Conteúdo</h2>
                {recurso.descricao && (
                  <p className="text-blue-100 mb-4">
                    {recurso.descricao}
                  </p>
                )}
                
                <div className="mt-6 bg-blue-900/40 p-6 rounded-lg text-white">
                  {renderConteudo()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}