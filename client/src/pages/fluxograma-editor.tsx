import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { ChevronLeft, Loader2, Plus, Save, Link2, Trash2, LayoutGrid, Pencil, Check, ArrowLeft, AlertCircle, Network } from "lucide-react";
import { FluxogramaRecurso, FluxogramaNos, FluxogramaAresta, RecursoLegal } from "@shared/schema";

export default function FluxogramaEditorPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [location, setLocation] = useLocation();
  const params = useParams<{ id: string }>();
  const fluxogramaId = parseInt(params.id);
  
  // Estados para os componentes do fluxograma
  const [activeTab, setActiveTab] = useState("nos");
  const [dialogNoAberto, setDialogNoAberto] = useState(false);
  const [dialogArestaAberto, setDialogArestaAberto] = useState(false);
  const [noSelecionado, setNoSelecionado] = useState<FluxogramaNos | null>(null);
  const [arestaSelecionada, setArestaSelecionada] = useState<FluxogramaAresta | null>(null);
  
  // Estados para edição de nós
  const [tituloNo, setTituloNo] = useState("");
  const [descricaoNo, setDescricaoNo] = useState("");
  const [tipoNo, setTipoNo] = useState<"inicio" | "pergunta" | "resultado">("pergunta");
  const [posicaoX, setPosicaoX] = useState(0);
  const [posicaoY, setPosicaoY] = useState(0);
  const [recursoId, setRecursoId] = useState<number | null>(null);
  const [corNo, setCorNo] = useState("#3498db");
  const [iconeNo, setIconeNo] = useState("");
  const [ordemNo, setOrdemNo] = useState(0);
  
  // Estados para edição de arestas
  const [noOrigemId, setNoOrigemId] = useState<number | null>(null);
  const [noDestinoId, setNoDestinoId] = useState<number | null>(null);
  const [textoAresta, setTextoAresta] = useState("");
  const [condicaoAresta, setCondicaoAresta] = useState("");
  const [corAresta, setCorAresta] = useState("#2c3e50");
  const [ordemAresta, setOrdemAresta] = useState(0);
  const [modoEdicaoAresta, setModoEdicaoAresta] = useState(false);
  
  // Verificar se o usuário tem permissão para editar
  const isAdmin = user?.papel === "administrador";
  
  // Buscar fluxograma completo
  const {
    data: fluxograma,
    isLoading,
    error,
    refetch: refetchFluxograma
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
  
  // Buscar recursos legais para seleção
  const {
    data: recursos,
    isLoading: isLoadingRecursos
  } = useQuery({
    queryKey: ["/api/recursos-legais"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/recursos-legais");
      return response.json();
    }
  });
  
  // Mutations para nós
  const criarNoMutation = useMutation({
    mutationFn: async (dados: any) => {
      const response = await apiRequest(
        "POST", 
        `/api/fluxogramas/${fluxogramaId}/nos`, 
        dados
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Nó criado",
        description: "O nó foi criado com sucesso no fluxograma.",
      });
      setDialogNoAberto(false);
      limparFormularioNo();
      refetchFluxograma();
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao criar nó",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  const atualizarNoMutation = useMutation({
    mutationFn: async ({ id, dados }: { id: number, dados: any }) => {
      const response = await apiRequest(
        "PUT", 
        `/api/fluxogramas/nos/${id}`, 
        dados
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Nó atualizado",
        description: "O nó foi atualizado com sucesso.",
      });
      setDialogNoAberto(false);
      setNoSelecionado(null);
      limparFormularioNo();
      refetchFluxograma();
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao atualizar nó",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  const excluirNoMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest(
        "DELETE", 
        `/api/fluxogramas/nos/${id}`
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Nó excluído",
        description: "O nó foi excluído com sucesso.",
      });
      setNoSelecionado(null);
      refetchFluxograma();
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao excluir nó",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // Mutations para arestas
  const criarArestaMutation = useMutation({
    mutationFn: async (dados: any) => {
      const response = await apiRequest(
        "POST", 
        `/api/fluxogramas/${fluxogramaId}/arestas`, 
        dados
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Conexão criada",
        description: "A conexão entre nós foi criada com sucesso.",
      });
      setDialogArestaAberto(false);
      limparFormularioAresta();
      refetchFluxograma();
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao criar conexão",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  const atualizarArestaMutation = useMutation({
    mutationFn: async ({ id, dados }: { id: number, dados: any }) => {
      const response = await apiRequest(
        "PUT", 
        `/api/fluxogramas/arestas/${id}`, 
        dados
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Conexão atualizada",
        description: "A conexão foi atualizada com sucesso.",
      });
      setDialogArestaAberto(false);
      setArestaSelecionada(null);
      limparFormularioAresta();
      refetchFluxograma();
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao atualizar conexão",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  const excluirArestaMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest(
        "DELETE", 
        `/api/fluxogramas/arestas/${id}`
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Conexão excluída",
        description: "A conexão foi excluída com sucesso.",
      });
      setArestaSelecionada(null);
      refetchFluxograma();
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao excluir conexão",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // Funções auxiliares
  const limparFormularioNo = () => {
    setTituloNo("");
    setDescricaoNo("");
    setTipoNo("pergunta");
    setPosicaoX(0);
    setPosicaoY(0);
    setRecursoId(null);
    setCorNo("#3498db");
    setIconeNo("");
    setOrdemNo(0);
  };
  
  const limparFormularioAresta = () => {
    setNoOrigemId(null);
    setNoDestinoId(null);
    setTextoAresta("");
    setCondicaoAresta("");
    setCorAresta("#2c3e50");
    setOrdemAresta(0);
    setModoEdicaoAresta(false);
  };
  
  const preencherFormularioNo = (no: FluxogramaNos) => {
    setTituloNo(no.titulo);
    setDescricaoNo(no.descricao || "");
    setTipoNo(no.tipo as any);
    setPosicaoX(no.posicao_x || 0);
    setPosicaoY(no.posicao_y || 0);
    setRecursoId(no.recurso_id || null);
    setCorNo(no.cor || "#3498db");
    setIconeNo(no.icone || "");
    setOrdemNo(no.ordem || 0);
  };
  
  const preencherFormularioAresta = (aresta: FluxogramaAresta) => {
    setNoOrigemId(aresta.no_origem_id);
    setNoDestinoId(aresta.no_destino_id);
    setTextoAresta(aresta.texto || "");
    setCondicaoAresta(aresta.condicao || "");
    setCorAresta(aresta.cor || "#2c3e50");
    setOrdemAresta(aresta.ordem || 0);
    setModoEdicaoAresta(true);
  };
  
  const handleNovoNo = () => {
    limparFormularioNo();
    setNoSelecionado(null);
    setDialogNoAberto(true);
  };
  
  const handleNovaAresta = () => {
    limparFormularioAresta();
    setArestaSelecionada(null);
    setDialogArestaAberto(true);
  };
  
  const handleEditarNo = (no: FluxogramaNos) => {
    setNoSelecionado(no);
    preencherFormularioNo(no);
    setDialogNoAberto(true);
  };
  
  const handleEditarAresta = (aresta: FluxogramaAresta) => {
    setArestaSelecionada(aresta);
    preencherFormularioAresta(aresta);
    setDialogArestaAberto(true);
  };
  
  const handleExcluirNo = (id: number) => {
    if (confirm("Tem certeza que deseja excluir este nó? Esta ação não pode ser desfeita e removerá todas as conexões associadas a este nó.")) {
      excluirNoMutation.mutate(id);
    }
  };
  
  const handleExcluirAresta = (id: number) => {
    if (confirm("Tem certeza que deseja excluir esta conexão? Esta ação não pode ser desfeita.")) {
      excluirArestaMutation.mutate(id);
    }
  };
  
  const handleSalvarNo = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!tituloNo.trim()) {
      toast({
        title: "Título obrigatório",
        description: "Por favor, informe um título para o nó.",
        variant: "destructive",
      });
      return;
    }
    
    const dados = {
      titulo: tituloNo,
      descricao: descricaoNo || undefined,
      tipo: tipoNo,
      posicao_x: posicaoX,
      posicao_y: posicaoY,
      recurso_id: recursoId || undefined,
      cor: corNo,
      icone: iconeNo || undefined,
      ordem: ordemNo,
    };
    
    if (noSelecionado) {
      atualizarNoMutation.mutate({ id: noSelecionado.id, dados });
    } else {
      criarNoMutation.mutate(dados);
    }
  };
  
  const handleSalvarAresta = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!noOrigemId || !noDestinoId) {
      toast({
        title: "Origem e destino obrigatórios",
        description: "Por favor, selecione os nós de origem e destino.",
        variant: "destructive",
      });
      return;
    }
    
    const dados = {
      no_origem_id: noOrigemId,
      no_destino_id: noDestinoId,
      texto: textoAresta || undefined,
      condicao: condicaoAresta || undefined,
      cor: corAresta,
      ordem: ordemAresta,
    };
    
    if (arestaSelecionada) {
      atualizarArestaMutation.mutate({ id: arestaSelecionada.id, dados });
    } else {
      criarArestaMutation.mutate(dados);
    }
  };
  
  // Verificar permissão para editar
  useEffect(() => {
    if (fluxograma && user && !isAdmin && fluxograma.fluxograma.criado_por !== user.id) {
      // Redirecionar se não tiver permissão
      toast({
        title: "Acesso negado",
        description: "Você não tem permissão para editar este fluxograma.",
        variant: "destructive",
      });
      setLocation(`/fluxogramas/${fluxogramaId}`);
    }
  }, [fluxograma, user, isAdmin, fluxogramaId]);
  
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
  
  return (
    <div className="container mx-auto py-6 max-w-7xl">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
          <Button
            variant="ghost"
            size="sm"
            className="gap-1 mr-4"
            onClick={() => setLocation("/fluxogramas")}
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
          
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Editor de Fluxograma</h1>
            <p className="text-muted-foreground">
              {fluxograma.fluxograma.titulo}
            </p>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            className="gap-2"
            onClick={() => setLocation(`/fluxogramas/${fluxogramaId}`)}
          >
            <ChevronLeft className="h-4 w-4" />
            Visualizar
          </Button>
        </div>
      </div>
      
      <Tabs defaultValue="nos" value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="nos">Nós do Fluxograma</TabsTrigger>
          <TabsTrigger value="arestas">Conexões</TabsTrigger>
        </TabsList>
        
        <TabsContent value="nos" className="mt-0">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-medium">Nós do Fluxograma</h2>
            <Button onClick={handleNovoNo} className="gap-2">
              <Plus className="h-4 w-4" />
              Novo Nó
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {fluxograma.nos.length > 0 ? (
              fluxograma.nos.map((no) => (
                <Card key={no.id} className={`overflow-hidden ${no.tipo === 'inicio' ? 'border-green-500' : no.tipo === 'resultado' ? 'border-blue-500' : ''}`}>
                  <CardHeader className="p-4">
                    <CardTitle className="text-md flex justify-between items-center">
                      <span className="flex items-center">
                        {no.tipo === 'inicio' && <Plus className="h-4 w-4 mr-2 text-green-500" />}
                        {no.tipo === 'pergunta' && <Network className="h-4 w-4 mr-2 text-amber-500" />}
                        {no.tipo === 'resultado' && <Check className="h-4 w-4 mr-2 text-blue-500" />}
                        {no.titulo}
                      </span>
                      <Badge variant="outline" className="ml-2">
                        {no.tipo === 'inicio' ? 'Início' : no.tipo === 'pergunta' ? 'Pergunta' : 'Resultado'}
                      </Badge>
                    </CardTitle>
                    {no.descricao && (
                      <CardDescription className="mt-1 line-clamp-2">
                        {no.descricao}
                      </CardDescription>
                    )}
                  </CardHeader>
                  
                  <CardContent className="p-4 pt-0">
                    {no.recurso_id && (
                      <div className="text-sm">
                        <span className="text-muted-foreground">Recurso vinculado: </span>
                        <Badge variant="secondary">ID {no.recurso_id}</Badge>
                      </div>
                    )}
                  </CardContent>
                  
                  <CardFooter className="p-4 pt-0 flex justify-end gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-8 gap-1"
                      onClick={() => handleEditarNo(no)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Editar
                    </Button>
                    
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-8 gap-1 text-destructive"
                      onClick={() => handleExcluirNo(no.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Excluir
                    </Button>
                  </CardFooter>
                </Card>
              ))
            ) : (
              <div className="col-span-full flex flex-col items-center justify-center p-12 border border-dashed rounded-lg">
                <LayoutGrid className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-xl font-medium mb-2">Nenhum nó encontrado</h3>
                <p className="text-muted-foreground text-center max-w-md mb-6">
                  Crie nós de início, perguntas e resultados para compor seu fluxograma interativo.
                </p>
                <Button variant="outline" onClick={handleNovoNo} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Criar Primeiro Nó
                </Button>
              </div>
            )}
          </div>
        </TabsContent>
        
        <TabsContent value="arestas" className="mt-0">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-medium">Conexões entre Nós</h2>
            <Button onClick={handleNovaAresta} className="gap-2">
              <Plus className="h-4 w-4" />
              Nova Conexão
            </Button>
          </div>
          
          <div className="overflow-x-auto">
            {fluxograma.arestas.length > 0 ? (
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3 font-medium">De</th>
                    <th className="text-left p-3 font-medium">Para</th>
                    <th className="text-left p-3 font-medium">Texto</th>
                    <th className="text-left p-3 font-medium">Ordem</th>
                    <th className="text-right p-3 font-medium">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {fluxograma.arestas.map(aresta => {
                    const noOrigem = fluxograma.nos.find(n => n.id === aresta.no_origem_id);
                    const noDestino = fluxograma.nos.find(n => n.id === aresta.no_destino_id);
                    
                    return (
                      <tr key={aresta.id} className="border-b hover:bg-muted/40">
                        <td className="p-3">
                          {noOrigem ? (
                            <div className="flex items-center">
                              {noOrigem.tipo === 'inicio' && <Plus className="h-4 w-4 mr-2 text-green-500" />}
                              {noOrigem.tipo === 'pergunta' && <Network className="h-4 w-4 mr-2 text-amber-500" />}
                              {noOrigem.tipo === 'resultado' && <Check className="h-4 w-4 mr-2 text-blue-500" />}
                              <span>{noOrigem.titulo}</span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">Nó não encontrado</span>
                          )}
                        </td>
                        <td className="p-3">
                          {noDestino ? (
                            <div className="flex items-center">
                              {noDestino.tipo === 'inicio' && <Plus className="h-4 w-4 mr-2 text-green-500" />}
                              {noDestino.tipo === 'pergunta' && <Network className="h-4 w-4 mr-2 text-amber-500" />}
                              {noDestino.tipo === 'resultado' && <Check className="h-4 w-4 mr-2 text-blue-500" />}
                              <span>{noDestino.titulo}</span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">Nó não encontrado</span>
                          )}
                        </td>
                        <td className="p-3">
                          {aresta.texto || (
                            <span className="text-muted-foreground italic">Sem texto</span>
                          )}
                        </td>
                        <td className="p-3">{aresta.ordem || 0}</td>
                        <td className="p-3 text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 gap-1"
                              onClick={() => handleEditarAresta(aresta)}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Editar
                            </Button>
                            
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 gap-1 text-destructive"
                              onClick={() => handleExcluirAresta(aresta.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Excluir
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div className="flex flex-col items-center justify-center p-12 border border-dashed rounded-lg">
                <Link2 className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-xl font-medium mb-2">Nenhuma conexão encontrada</h3>
                <p className="text-muted-foreground text-center max-w-md mb-6">
                  Conexões definem como os nós do fluxograma se relacionam. Crie conexões para permitir a navegação entre nós.
                </p>
                <Button variant="outline" onClick={handleNovaAresta} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Criar Primeira Conexão
                </Button>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
      
      {/* Dialog para criar/editar nó */}
      <Dialog open={dialogNoAberto} onOpenChange={setDialogNoAberto}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {noSelecionado ? "Editar Nó" : "Criar Novo Nó"}
            </DialogTitle>
            <DialogDescription>
              {noSelecionado
                ? "Edite as informações do nó selecionado."
                : "Preencha as informações para criar um novo nó no fluxograma."}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSalvarNo}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="tipoNo" className="text-right">
                  Tipo
                </Label>
                <Select
                  value={tipoNo}
                  onValueChange={(valor) => setTipoNo(valor as any)}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Selecione o tipo do nó" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="inicio">Início</SelectItem>
                      <SelectItem value="pergunta">Pergunta</SelectItem>
                      <SelectItem value="resultado">Resultado</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="tituloNo" className="text-right">
                  Título
                </Label>
                <Input
                  id="tituloNo"
                  value={tituloNo}
                  onChange={(e) => setTituloNo(e.target.value)}
                  className="col-span-3"
                  required
                />
              </div>
              
              <div className="grid grid-cols-4 items-start gap-4">
                <Label htmlFor="descricaoNo" className="text-right pt-2">
                  Descrição
                </Label>
                <Textarea
                  id="descricaoNo"
                  value={descricaoNo}
                  onChange={(e) => setDescricaoNo(e.target.value)}
                  className="col-span-3"
                  rows={3}
                />
              </div>
              
              {tipoNo === "resultado" && (
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="recursoId" className="text-right">
                    Recurso Legal
                  </Label>
                  <Select
                    value={recursoId?.toString() || ""}
                    onValueChange={(valor) => setRecursoId(parseInt(valor))}
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Selecione um recurso legal" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="">Nenhum recurso</SelectItem>
                        {recursos && recursos.map((recurso: RecursoLegal) => (
                          <SelectItem key={recurso.id} value={recurso.id.toString()}>
                            {recurso.titulo}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              )}
              
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="ordemNo" className="text-right">
                  Ordem
                </Label>
                <Input
                  id="ordemNo"
                  type="number"
                  value={ordemNo}
                  onChange={(e) => setOrdemNo(parseInt(e.target.value) || 0)}
                  className="col-span-3"
                />
              </div>
              
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="corNo" className="text-right">
                  Cor
                </Label>
                <div className="flex items-center col-span-3 gap-2">
                  <Input
                    id="corNo"
                    type="color"
                    value={corNo}
                    onChange={(e) => setCorNo(e.target.value)}
                    className="w-16 p-1 h-8"
                  />
                  <Input
                    value={corNo}
                    onChange={(e) => setCorNo(e.target.value)}
                  />
                </div>
              </div>
            </div>
            
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setDialogNoAberto(false);
                  limparFormularioNo();
                  setNoSelecionado(null);
                }}
              >
                Cancelar
              </Button>
              <Button type="submit">
                {noSelecionado ? "Atualizar" : "Criar"} Nó
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      
      {/* Dialog para criar/editar aresta */}
      <Dialog open={dialogArestaAberto} onOpenChange={setDialogArestaAberto}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {arestaSelecionada ? "Editar Conexão" : "Criar Nova Conexão"}
            </DialogTitle>
            <DialogDescription>
              {arestaSelecionada
                ? "Edite as informações da conexão selecionada."
                : "Defina uma conexão entre dois nós do fluxograma."}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSalvarAresta}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="noOrigemId" className="text-right">
                  Nó de Origem
                </Label>
                <Select
                  value={noOrigemId?.toString() || ""}
                  onValueChange={(valor) => setNoOrigemId(parseInt(valor))}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Selecione o nó de origem" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {fluxograma.nos.map((no) => (
                        <SelectItem key={no.id} value={no.id.toString()}>
                          {no.titulo} ({no.tipo})
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="noDestinoId" className="text-right">
                  Nó de Destino
                </Label>
                <Select
                  value={noDestinoId?.toString() || ""}
                  onValueChange={(valor) => setNoDestinoId(parseInt(valor))}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Selecione o nó de destino" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {fluxograma.nos.map((no) => (
                        <SelectItem key={no.id} value={no.id.toString()}>
                          {no.titulo} ({no.tipo})
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="textoAresta" className="text-right">
                  Texto da Opção
                </Label>
                <Input
                  id="textoAresta"
                  value={textoAresta}
                  onChange={(e) => setTextoAresta(e.target.value)}
                  className="col-span-3"
                  placeholder="Ex: Sim, Não, Continuar, etc."
                />
              </div>
              
              <div className="grid grid-cols-4 items-start gap-4">
                <Label htmlFor="condicaoAresta" className="text-right pt-2">
                  Condição
                </Label>
                <Textarea
                  id="condicaoAresta"
                  value={condicaoAresta}
                  onChange={(e) => setCondicaoAresta(e.target.value)}
                  className="col-span-3"
                  rows={2}
                  placeholder="Condição para esta conexão (opcional)"
                />
              </div>
              
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="ordemAresta" className="text-right">
                  Ordem
                </Label>
                <Input
                  id="ordemAresta"
                  type="number"
                  value={ordemAresta}
                  onChange={(e) => setOrdemAresta(parseInt(e.target.value) || 0)}
                  className="col-span-3"
                />
              </div>
              
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="corAresta" className="text-right">
                  Cor
                </Label>
                <div className="flex items-center col-span-3 gap-2">
                  <Input
                    id="corAresta"
                    type="color"
                    value={corAresta}
                    onChange={(e) => setCorAresta(e.target.value)}
                    className="w-16 p-1 h-8"
                  />
                  <Input
                    value={corAresta}
                    onChange={(e) => setCorAresta(e.target.value)}
                  />
                </div>
              </div>
            </div>
            
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setDialogArestaAberto(false);
                  limparFormularioAresta();
                  setArestaSelecionada(null);
                }}
              >
                Cancelar
              </Button>
              <Button type="submit">
                {arestaSelecionada ? "Atualizar" : "Criar"} Conexão
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}