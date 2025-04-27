import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import Layout from "../components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Loader2, ArrowLeft, Save } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Schema para validação do formulário
const recursoSchema = z.object({
  tipo: z.string().min(1, "Tipo é obrigatório"),
  titulo: z.string().min(3, "Título deve ter pelo menos 3 caracteres"),
  descricao: z.string().optional(),
  conteudo: z.string().optional(),
  url: z.string().url("URL inválida").optional().or(z.literal("")),
  arquivo: z.string().optional(),
  publicado: z.boolean().default(true),
  destacado: z.boolean().default(false),
  categoria_id: z.number().optional().nullable(),
  tags: z.array(z.string()).default([]),
  areas_direito: z.array(z.string()).default([])
});

type RecursoFormValues = z.infer<typeof recursoSchema>;

export default function RecursoForm() {
  const [, params] = useRoute("/recursos-legais/:id/editar");
  const recursoId = params?.id ? parseInt(params.id) : 0;
  const isEditing = !!recursoId;
  
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [tagInput, setTagInput] = useState("");
  const [areaInput, setAreaInput] = useState("");

  // Inicializar formulário com valores padrão
  const form = useForm<RecursoFormValues>({
    resolver: zodResolver(recursoSchema),
    defaultValues: {
      tipo: "artigo",
      titulo: "",
      descricao: "",
      conteudo: "",
      url: "",
      arquivo: "",
      publicado: true,
      destacado: false,
      categoria_id: null,
      tags: [],
      areas_direito: []
    }
  });

  // Se estiver editando, buscar dados do recurso
  const { isLoading: isLoadingRecurso } = useQuery({
    queryKey: ["/api/recursos-legais", recursoId],
    queryFn: async () => {
      if (!isEditing) return null;
      const response = await apiRequest("GET", `/api/recursos-legais/${recursoId}`);
      const data = await response.json();
      // Preencher o formulário com os dados do recurso
      form.reset({
        tipo: data.tipo || "artigo",
        titulo: data.titulo || "",
        descricao: data.descricao || "",
        conteudo: data.conteudo || "",
        url: data.url || "",
        arquivo: data.arquivo || "",
        publicado: data.publicado !== false,
        destacado: !!data.destacado,
        categoria_id: data.categoria_id || null,
        tags: data.tags || [],
        areas_direito: data.areas_direito || []
      });
      return data;
    },
    enabled: isEditing
  });

  // Buscar categorias para o select
  const { data: categorias, isLoading: isLoadingCategorias } = useQuery({
    queryKey: ["/api/recursos-legais/categorias"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/recursos-legais/categorias");
      return response.json();
    }
  });

  // Mutation para criar/atualizar recurso
  const mutation = useMutation({
    mutationFn: async (values: RecursoFormValues) => {
      if (isEditing) {
        const response = await apiRequest("PUT", `/api/recursos-legais/${recursoId}`, values);
        return response.json();
      } else {
        const response = await apiRequest("POST", "/api/recursos-legais", values);
        return response.json();
      }
    },
    onSuccess: (data) => {
      toast({
        title: isEditing ? "Recurso atualizado" : "Recurso criado",
        description: isEditing ? "O recurso foi atualizado com sucesso." : "O recurso foi criado com sucesso.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/recursos-legais"] });
      navigate("/recursos-legais");
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: `Erro ao ${isEditing ? "atualizar" : "criar"} recurso: ${error.message}`,
        variant: "destructive",
      });
    }
  });

  // Função para adicionar tag
  const addTag = () => {
    if (tagInput.trim() && !form.getValues().tags.includes(tagInput.trim())) {
      form.setValue("tags", [...form.getValues().tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  // Função para remover tag
  const removeTag = (tag: string) => {
    form.setValue("tags", form.getValues().tags.filter(t => t !== tag));
  };

  // Função para adicionar área de direito
  const addArea = () => {
    if (areaInput.trim() && !form.getValues().areas_direito.includes(areaInput.trim())) {
      form.setValue("areas_direito", [...form.getValues().areas_direito, areaInput.trim()]);
      setAreaInput("");
    }
  };

  // Função para remover área de direito
  const removeArea = (area: string) => {
    form.setValue("areas_direito", form.getValues().areas_direito.filter(a => a !== area));
  };

  // Função para submeter o formulário
  const onSubmit = (values: RecursoFormValues) => {
    // Limpar URL se for vazia
    if (values.url === "") {
      values.url = undefined;
    }
    
    mutation.mutate(values);
  };

  if (isLoadingRecurso || isLoadingCategorias) {
    return (
      <Layout>
        <div className="container mx-auto py-10">
          <div className="flex justify-center items-center min-h-[50vh]">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="h-[calc(100vh-70px)] w-full py-2 px-6 overflow-hidden">
        <div className="flex items-center justify-between mb-2">
          <Button variant="ghost" className="p-0" size="sm" asChild>
            <a href="/recursos-legais" onClick={e => {e.preventDefault(); navigate("/recursos-legais");}}>
              <ArrowLeft className="h-4 w-4 mr-1" /> Voltar para recursos
            </a>
          </Button>

          <h1 className="text-lg font-bold">
            {isEditing ? "Editar Recurso Legal" : "Adicionar Novo Recurso Legal"}
          </h1>
        </div>
        
        <Card className="h-[calc(100vh-115px)] overflow-hidden">
          <CardHeader className="pb-1">
            <CardTitle className="text-md">Informações do Recurso</CardTitle>
            <CardDescription className="text-xs">
              Preencha as informações para {isEditing ? "atualizar" : "criar"} o recurso legal.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 overflow-auto h-[calc(100vh-180px)]">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2">
                {/* Primeira linha: Título e Tipo */}
                <div className="flex flex-wrap gap-4 items-start">
                  {/* Título do recurso */}
                  <FormField
                    control={form.control}
                    name="titulo"
                    render={({ field }) => (
                      <FormItem className="flex-1 min-w-[300px]">
                        <FormLabel className="text-sm">Título</FormLabel>
                        <FormControl>
                          <Input placeholder="Ex: Lei de Falências Atualizada" {...field} className="h-9" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Tipo de recurso */}
                  <FormField
                    control={form.control}
                    name="tipo"
                    render={({ field }) => (
                      <FormItem className="w-[250px]">
                        <FormLabel className="text-sm">Tipo de Recurso</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className="h-9">
                              <SelectValue placeholder="Selecione o tipo" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="legislacao">Legislação</SelectItem>
                            <SelectItem value="jurisprudencia">Jurisprudência</SelectItem>
                            <SelectItem value="modelo">Modelo</SelectItem>
                            <SelectItem value="artigo">Artigo</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Segunda linha: Descrição */}
                <FormField
                  control={form.control}
                  name="descricao"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm">Descrição</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Breve descrição sobre o recurso" 
                          className="min-h-[60px] h-[60px]" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Separator className="my-2" />

                {/* Conteúdo em abas */}
                <Tabs defaultValue="conteudo">
                  <TabsList className="w-full">
                    <TabsTrigger value="conteudo" className="text-xs flex-1">Conteúdo Markdown</TabsTrigger>
                    <TabsTrigger value="url" className="text-xs flex-1">URL Externa</TabsTrigger>
                    <TabsTrigger value="arquivo" className="text-xs flex-1">Arquivo</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="conteudo" className="pt-1">
                    <FormField
                      control={form.control}
                      name="conteudo"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex justify-between items-center mb-1">
                            <FormLabel className="text-sm">Conteúdo em Markdown</FormLabel>
                            <FormDescription className="text-xs mt-0">
                              Use (#) para títulos, (**texto**) para negrito
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Textarea 
                              placeholder="# Título do conteúdo&#10;&#10;Descrição completa usando **Markdown**" 
                              className="min-h-[180px] font-mono h-[180px]" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </TabsContent>
                  
                  <TabsContent value="url" className="pt-1">
                    <div className="flex gap-4 items-start">
                      <FormField
                        control={form.control}
                        name="url"
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormLabel className="text-sm">URL Externa</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="https://exemplo.com/recurso" 
                                {...field} 
                                value={field.value || ""}
                                className="h-9"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="w-[250px] pt-6">
                        <Button type="button" variant="outline" size="sm" className="w-full h-9">
                          Verificar Link
                        </Button>
                      </div>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="arquivo" className="pt-1">
                    <FormField
                      control={form.control}
                      name="arquivo"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm">Arquivo</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="URL do arquivo para download" 
                              {...field} 
                              value={field.value || ""}
                              className="h-9"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </TabsContent>
                </Tabs>

                <Separator className="my-2" />

                {/* Classificação - Linha horizontal com campos */}
                <div className="grid grid-cols-12 gap-4">
                  {/* Categoria */}
                  <FormField
                    control={form.control}
                    name="categoria_id"
                    render={({ field }) => (
                      <FormItem className="col-span-4">
                        <FormLabel className="text-sm">Categoria</FormLabel>
                        <Select
                          onValueChange={(value) => {
                            const numValue = parseInt(value);
                            field.onChange(numValue === 0 ? null : numValue);
                          }}
                          value={field.value?.toString() || "0"}
                        >
                          <FormControl>
                            <SelectTrigger className="h-9">
                              <SelectValue placeholder="Selecione uma categoria" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="0">Sem categoria</SelectItem>
                            {categorias?.map((categoria: any) => (
                              <SelectItem key={categoria.id} value={categoria.id.toString()}>
                                {categoria.nome}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Tags */}
                  <div className="col-span-8">
                    <FormLabel className="text-sm">Tags</FormLabel>
                    <div className="flex space-x-1">
                      <Input
                        placeholder="Adicionar tag"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                        className="text-sm h-9"
                      />
                      <Button type="button" variant="secondary" onClick={addTag} size="sm" className="h-9 px-3">
                        +
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1 max-h-9 overflow-hidden">
                      {form.watch("tags").map((tag, index) => (
                        <Badge key={index} variant="secondary" className="text-xs py-0.5 px-1.5">
                          {tag}
                          <button
                            type="button"
                            className="ml-1 text-muted-foreground hover:text-foreground"
                            onClick={() => removeTag(tag)}
                          >
                            ×
                          </button>
                        </Badge>
                      ))}
                      {form.watch("tags").length === 0 && (
                        <span className="text-xs text-muted-foreground">Nenhuma tag adicionada</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Áreas do Direito colocadas lado a lado com opções */}
                <div className="grid grid-cols-12 gap-4">
                  {/* Áreas do Direito */}
                  <div>
                    <FormLabel className="text-sm">Áreas do Direito</FormLabel>
                    <div className="flex space-x-1 mb-1">
                      <Input
                        placeholder="Adicionar área do direito"
                        value={areaInput}
                        onChange={(e) => setAreaInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addArea())}
                        className="text-sm h-8"
                      />
                      <Button type="button" variant="secondary" onClick={addArea} size="sm" className="h-8">
                        +
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1 max-h-16 overflow-y-auto">
                      {form.watch("areas_direito").map((area, index) => (
                        <Badge key={index} variant="outline" className="text-xs py-0.5 px-1.5">
                          {area}
                          <button
                            type="button"
                            className="ml-1 text-muted-foreground hover:text-foreground"
                            onClick={() => removeArea(area)}
                          >
                            ×
                          </button>
                        </Badge>
                      ))}
                      {form.watch("areas_direito").length === 0 && (
                        <span className="text-xs text-muted-foreground">Nenhuma área adicionada</span>
                      )}
                    </div>
                  </div>
                
                  {/* Opções */}
                  <div className="space-y-2">
                    <FormField
                      control={form.control}
                      name="publicado"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-2 space-y-0 rounded-md p-2 shadow">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-0.5 leading-none">
                            <FormLabel className="text-sm">Publicado</FormLabel>
                            <FormDescription className="text-xs">
                              Visível para todos os usuários
                            </FormDescription>
                          </div>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="destacado"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-2 space-y-0 rounded-md p-2 shadow">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-0.5 leading-none">
                            <FormLabel className="text-sm">Destacado</FormLabel>
                            <FormDescription className="text-xs">
                              Aparecerá em destaque na lista
                            </FormDescription>
                          </div>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className="flex justify-end mt-2">
                  <Button 
                    type="submit" 
                    className="flex items-center"
                    disabled={mutation.isPending}
                    size="sm"
                  >
                    {mutation.isPending ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                        Salvando...
                      </>
                    ) : (
                      <>
                        <Save className="h-3.5 w-3.5 mr-1.5" />
                        {isEditing ? "Atualizar Recurso" : "Criar Recurso"}
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}