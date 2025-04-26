import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link, useLocation, useParams } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Loader2, ArrowLeft, ExternalLink, Folder, FileText, AlertCircle, CheckCircle2, HelpCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FluxogramaRecurso, FluxogramaNos, FluxogramaAresta, RecursoLegal } from "@shared/schema";

export default function FluxogramaVisualizarPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [location, setLocation] = useLocation();
  const params = useParams<{ id: string }>();
  const fluxogramaId = parseInt(params.id);
  
  // Estados do fluxograma
  const [noAtual, setNoAtual] = useState<number | null>(null);
  const [historico, setHistorico] = useState<{ noId: number, titulo: string, resposta: string }[]>([]);
  const [resultadoFinal, setResultadoFinal] = useState<FluxogramaNos | null>(null);
  const [recursoRecomendado, setRecursoRecomendado] = useState<RecursoLegal | null>(null);
  const [dialogRecursoOpen, setDialogRecursoOpen] = useState(false);
  const [fluxogramaCompleto, setFluxogramaCompleto] = useState(false);
  
  // Buscar fluxograma completo
  const {
    data: fluxograma,
    isLoading,
    error
  } = useQuery({
    queryKey: [`/api/fluxogramas/${fluxogramaId}/completo`],
    queryFn: async () => {
      if (isNaN(fluxogramaId)) {
        throw new Error("ID de fluxograma inválido");
      }
      const response = await apiRequest("GET", `/api/fluxogramas/${fluxogramaId}/completo`);
      return response.json();
    }
  });
  
  // Buscar detalhes do recurso legal recomendado
  const {
    data: recursoDetalhes,
    isLoading: isLoadingRecurso,
    refetch: refetchRecurso
  } = useQuery({
    queryKey: ["/api/recursos-legais", recursoRecomendado?.id],
    queryFn: async () => {
      if (!recursoRecomendado?.id) {
        return null;
      }
      const response = await apiRequest("GET", `/api/recursos-legais/${recursoRecomendado.id}`);
      return response.json();
    },
    enabled: !!recursoRecomendado?.id
  });
  
  // Registrar resposta
  const registrarRespostaMutation = useMutation({
    mutationFn: async (dados: { caminho: string[], resultado_id?: number }) => {
      const response = await apiRequest(
        "POST", 
        `/api/fluxogramas/${fluxogramaId}/respostas`, 
        dados
      );
      return response.json();
    },
    onSuccess: () => {
      // Sucesso ao registrar resposta
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao registrar resposta",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // Efeito para inicializar o fluxograma
  useEffect(() => {
    if (fluxograma && fluxograma.nos.length > 0) {
      // Encontrar nó inicial
      const noInicial = fluxograma.nos.find(no => no.tipo === "inicio");
      if (noInicial) {
        setNoAtual(noInicial.id);
      } else {
        // Se não houver nó inicial definido, usa o primeiro nó
        setNoAtual(fluxograma.nos[0].id);
      }
      
      // Reinicializar estados
      setHistorico([]);
      setResultadoFinal(null);
      setRecursoRecomendado(null);
      setFluxogramaCompleto(false);
    }
  }, [fluxograma]);
  
  // Efeito para buscar recurso quando resultado final é definido
  useEffect(() => {
    if (resultadoFinal?.recurso_id) {
      // Buscar recurso
      const buscarRecurso = async () => {
        try {
          const response = await apiRequest("GET", `/api/recursos-legais/${resultadoFinal.recurso_id}`);
          const recurso = await response.json();
          setRecursoRecomendado(recurso);
        } catch (error) {
          console.error("Erro ao buscar recurso:", error);
        }
      };
      buscarRecurso();
    }
  }, [resultadoFinal]);
  
  // Finalizar fluxograma
  const finalizarFluxograma = () => {
    if (user && fluxogramaId && !fluxogramaCompleto) {
      const caminhoIds = historico.map(item => String(item.noId));
      if (resultadoFinal) {
        caminhoIds.push(String(resultadoFinal.id));
      }
      
      registrarRespostaMutation.mutate({
        caminho: caminhoIds,
        resultado_id: resultadoFinal?.id
      });
      
      setFluxogramaCompleto(true);
    }
  };
  
  // Função para seguir para o próximo nó
  const seguirParaNo = (arestaId: number) => {
    if (!fluxograma) return;
    
    const aresta = fluxograma.arestas.find(a => a.id === arestaId);
    if (!aresta) return;
    
    const noOrigem = fluxograma.nos.find(n => n.id === aresta.no_origem_id);
    if (!noOrigem) return;
    
    // Adicionar ao histórico
    setHistorico(prev => [
      ...prev, 
      { 
        noId: noOrigem.id, 
        titulo: noOrigem.titulo, 
        resposta: aresta.texto || "Selecionado" 
      }
    ]);
    
    // Definir o próximo nó
    const noDestino = fluxograma.nos.find(n => n.id === aresta.no_destino_id);
    if (!noDestino) return;
    
    // Se o nó de destino for um resultado, finalizar o fluxograma
    if (noDestino.tipo === "resultado") {
      setResultadoFinal(noDestino);
      finalizarFluxograma();
    } else {
      // Se não for resultado, seguir para o próximo nó
      setNoAtual(noDestino.id);
    }
  };
  
  // Reiniciar fluxograma
  const reiniciarFluxograma = () => {
    if (!fluxograma) return;
    
    // Encontrar nó inicial
    const noInicial = fluxograma.nos.find(no => no.tipo === "inicio");
    if (noInicial) {
      setNoAtual(noInicial.id);
    } else {
      // Se não houver nó inicial definido, usa o primeiro nó
      setNoAtual(fluxograma.nos[0].id);
    }
    
    // Reinicializar estados
    setHistorico([]);
    setResultadoFinal(null);
    setRecursoRecomendado(null);
    setFluxogramaCompleto(false);
  };
  
  // Renderizar opções de resposta
  const renderizarOpcoes = () => {
    if (!fluxograma || !noAtual) return null;
    
    const noAtualObj = fluxograma.nos.find(n => n.id === noAtual);
    if (!noAtualObj) return null;
    
    // Obter arestas que saem deste nó
    const arestasSaida = fluxograma.arestas
      .filter(a => a.no_origem_id === noAtual)
      .sort((a, b) => a.ordem - b.ordem);
    
    return (
      <div className="flex flex-col gap-3 w-full max-w-xl mx-auto mt-6">
        {arestasSaida.map(aresta => (
          <Button
            key={aresta.id}
            className="py-6 text-left justify-start h-auto"
            onClick={() => seguirParaNo(aresta.id)}
          >
            {aresta.texto || "Selecionar"}
          </Button>
        ))}
      </div>
    );
  };
  
  // Renderizar resultado final
  const renderizarResultado = () => {
    if (!resultadoFinal) return null;
    
    return (
      <div className="flex flex-col items-center gap-4 mt-6 p-6 bg-muted/20 rounded-lg">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <CheckCircle2 className="h-8 w-8 text-primary" />
        </div>
        
        <h3 className="text-xl font-medium text-center">{resultadoFinal.titulo}</h3>
        
        {resultadoFinal.descricao && (
          <p className="text-muted-foreground text-center max-w-md">
            {resultadoFinal.descricao}
          </p>
        )}
        
        {recursoRecomendado && (
          <Card className="w-full mt-4">
            <CardHeader className="pb-2">
              <CardTitle className="text-md">Recurso recomendado</CardTitle>
            </CardHeader>
            
            <CardContent>
              <h4 className="font-medium">{recursoRecomendado.titulo}</h4>
              {recursoRecomendado.descricao && (
                <p className="text-sm text-muted-foreground mt-1">
                  {recursoRecomendado.descricao}
                </p>
              )}
            </CardContent>
            
            <CardFooter className="pt-0">
              <Button
                variant="outline"
                className="w-full gap-2"
                onClick={() => setDialogRecursoOpen(true)}
              >
                <FileText className="h-4 w-4" />
                Ver detalhes do recurso
              </Button>
            </CardFooter>
          </Card>
        )}
        
        <Button 
          variant="outline" 
          className="mt-4"
          onClick={reiniciarFluxograma}
        >
          Iniciar novamente
        </Button>
      </div>
    );
  };
  
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-lg text-muted-foreground">Carregando fluxograma...</p>
      </div>
    );
  }
  
  if (error || !fluxograma) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <AlertCircle className="h-12 w-12 text-destructive mb-4" />
        <p className="text-lg text-destructive">Erro ao carregar fluxograma.</p>
        <Button variant="outline" className="mt-4" onClick={() => setLocation("/fluxogramas")}>
          Voltar para fluxogramas
        </Button>
      </div>
    );
  }
  
  const noAtualObj = fluxograma.nos.find(n => n.id === noAtual);

  return (
    <div className="container mx-auto py-6 max-w-4xl">
      <div className="flex items-center mb-6">
        <Button
          variant="ghost"
          size="sm"
          className="gap-1"
          onClick={() => setLocation("/fluxogramas")}
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </Button>
        
        <h1 className="text-xl font-medium ml-4">
          {fluxograma.fluxograma.titulo}
        </h1>
      </div>
      
      {/* Histórico do caminho percorrido */}
      {historico.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Caminho percorrido:</h3>
          <div className="flex flex-wrap gap-2">
            {historico.map((item, index) => (
              <Badge key={index} variant="outline" className="text-xs py-1">
                {item.titulo}: {item.resposta}
              </Badge>
            ))}
          </div>
        </div>
      )}
      
      {/* Área principal do fluxograma */}
      <div className="bg-card border rounded-lg p-6 mb-6">
        {resultadoFinal ? (
          renderizarResultado()
        ) : (
          <>
            {noAtualObj && (
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <HelpCircle className="h-8 w-8 text-primary" />
                </div>
                
                <h2 className="text-xl font-medium text-center mb-2">
                  {noAtualObj.titulo}
                </h2>
                
                {noAtualObj.descricao && (
                  <p className="text-muted-foreground text-center max-w-md mb-6">
                    {noAtualObj.descricao}
                  </p>
                )}
                
                {renderizarOpcoes()}
              </div>
            )}
          </>
        )}
      </div>
      
      {/* Dialog para visualizar recurso */}
      {recursoRecomendado && (
        <Dialog open={dialogRecursoOpen} onOpenChange={setDialogRecursoOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh]">
            <DialogHeader>
              <DialogTitle>{recursoRecomendado.titulo}</DialogTitle>
              <DialogDescription>
                {recursoRecomendado.descricao}
              </DialogDescription>
            </DialogHeader>
            
            <ScrollArea className="h-[60vh] pr-4">
              {isLoadingRecurso ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className="py-4">
                  {recursoDetalhes?.tipo && (
                    <Badge className="mb-4" variant="outline">
                      {recursoDetalhes.tipo}
                    </Badge>
                  )}
                  
                  {recursoDetalhes?.conteudo && (
                    <div className="prose prose-stone dark:prose-invert max-w-none mb-6">
                      <div dangerouslySetInnerHTML={{ __html: recursoDetalhes.conteudo.replace(/\\n/g, '<br>') }} />
                    </div>
                  )}
                  
                  {recursoDetalhes?.url && (
                    <div className="mt-4">
                      <Button
                        variant="outline"
                        className="gap-2"
                        onClick={() => window.open(recursoDetalhes.url, "_blank")}
                      >
                        <ExternalLink className="h-4 w-4" />
                        Acessar recurso externo
                      </Button>
                    </div>
                  )}
                  
                  {recursoDetalhes?.arquivo && (
                    <div className="mt-4">
                      <Button
                        variant="outline"
                        className="gap-2"
                        onClick={() => window.open(recursoDetalhes.arquivo, "_blank")}
                      >
                        <Folder className="h-4 w-4" />
                        Baixar arquivo
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </ScrollArea>
            
            <DialogFooter>
              <Button onClick={() => setDialogRecursoOpen(false)}>Fechar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}