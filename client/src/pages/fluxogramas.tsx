import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Plus, GitBranchPlus, ChevronRight, FileEdit, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { FluxogramaRecurso } from "@shared/schema";

export default function FluxogramasPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [location, setLocation] = useLocation();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  
  const isAdmin = user?.papel === "administrador";
  
  // Buscar fluxogramas
  const {
    data: fluxogramas,
    isLoading,
    error
  } = useQuery({
    queryKey: ["/api/fluxogramas"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/fluxogramas");
      return response.json();
    }
  });
  
  // Criar fluxograma
  const criarFluxogramaMutation = useMutation({
    mutationFn: async (dados: { titulo: string; descricao?: string }) => {
      const response = await apiRequest("POST", "/api/fluxogramas", dados);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Fluxograma criado",
        description: "O fluxograma foi criado com sucesso.",
      });
      setDialogOpen(false);
      setTitulo("");
      setDescricao("");
      queryClient.invalidateQueries({ queryKey: ["/api/fluxogramas"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao criar fluxograma",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // Excluir fluxograma
  const excluirFluxogramaMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("DELETE", `/api/fluxogramas/${id}`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Fluxograma excluído",
        description: "O fluxograma foi excluído com sucesso.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/fluxogramas"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao excluir fluxograma",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  const handleCriarFluxograma = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim()) {
      toast({
        title: "Título obrigatório",
        description: "Por favor, informe um título para o fluxograma.",
        variant: "destructive",
      });
      return;
    }
    
    criarFluxogramaMutation.mutate({ titulo, descricao });
  };
  
  const handleExcluirFluxograma = (id: number) => {
    if (confirm("Tem certeza que deseja excluir este fluxograma? Esta ação não pode ser desfeita.")) {
      excluirFluxogramaMutation.mutate(id);
    }
  };
  
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-lg text-muted-foreground">Carregando fluxogramas...</p>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <p className="text-lg text-destructive">Erro ao carregar fluxogramas.</p>
        <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
          Tentar novamente
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 max-w-7xl">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Fluxogramas de Recomendação</h1>
          <p className="text-muted-foreground mt-1">
            Crie fluxogramas interativos para guiar os usuários através de recomendações de recursos jurídicos
          </p>
        </div>
        
        {user && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Novo Fluxograma
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Criar Novo Fluxograma</DialogTitle>
                <DialogDescription>
                  Preencha os campos abaixo para criar um novo fluxograma.
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleCriarFluxograma}>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="titulo">Título</Label>
                    <Input
                      id="titulo"
                      placeholder="Ex: Direitos do Consumidor"
                      value={titulo}
                      onChange={(e) => setTitulo(e.target.value)}
                      required
                    />
                  </div>
                  
                  <div className="grid gap-2">
                    <Label htmlFor="descricao">Descrição</Label>
                    <Textarea
                      id="descricao"
                      placeholder="Ex: Fluxograma para orientar consumidores sobre seus direitos"
                      value={descricao}
                      onChange={(e) => setDescricao(e.target.value)}
                      rows={3}
                    />
                  </div>
                </div>
                
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={criarFluxogramaMutation.isPending}>
                    {criarFluxogramaMutation.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Criar Fluxograma
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {fluxogramas?.length > 0 ? (
          fluxogramas.map((fluxograma: FluxogramaRecurso) => (
            <Card key={fluxograma.id} className="overflow-hidden">
              <CardHeader className="p-6 bg-muted/30">
                <CardTitle className="flex items-center">
                  <GitBranchPlus className="h-5 w-5 mr-2 text-primary" />
                  {fluxograma.titulo}
                </CardTitle>
                <CardDescription>
                  {fluxograma.descricao || "Sem descrição disponível."}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="p-6">
                <div className="flex items-center text-sm text-muted-foreground">
                  <span>Criado em: {new Date(fluxograma.criado_em).toLocaleDateString('pt-BR')}</span>
                  <Separator orientation="vertical" className="mx-2 h-4" />
                  <Badge variant={fluxograma.ativo ? "default" : "outline"}>
                    {fluxograma.ativo ? "Ativo" : "Inativo"}
                  </Badge>
                </div>
              </CardContent>
              
              <CardFooter className="p-4 bg-muted/10 border-t flex justify-between">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="gap-1 text-primary"
                  onClick={() => setLocation(`/fluxogramas/${fluxograma.id}`)}
                >
                  Visualizar
                  <ChevronRight className="h-4 w-4" />
                </Button>
                
                <div className="flex gap-2">
                  {(isAdmin || user?.id === fluxograma.criado_por) && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-1 text-muted-foreground hover:text-primary"
                        onClick={() => setLocation(`/fluxogramas/${fluxograma.id}/editar`)}
                      >
                        <FileEdit className="h-4 w-4" />
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-1 text-muted-foreground hover:text-destructive"
                        onClick={() => handleExcluirFluxograma(fluxograma.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                </div>
              </CardFooter>
            </Card>
          ))
        ) : (
          <div className="col-span-3 flex flex-col items-center justify-center p-12 border border-dashed rounded-lg bg-muted/10">
            <GitBranchPlus className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-xl font-medium mb-2">Nenhum fluxograma encontrado</h3>
            <p className="text-muted-foreground text-center max-w-md mb-6">
              Crie seu primeiro fluxograma interativo para recomendar recursos jurídicos aos usuários de forma guiada.
            </p>
            
            {user && (
              <Button 
                variant="outline" 
                className="gap-2" 
                onClick={() => setDialogOpen(true)}
              >
                <Plus className="h-4 w-4" />
                Criar Fluxograma
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}