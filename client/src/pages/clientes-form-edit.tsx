import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Loader2, Pencil } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

// Interfaces para os dados de referência
interface Origem {
  id: number;
  nome: string;
}

interface Parceiro {
  id: number;
  nome_completo: string;
  papel: string;
}

interface Sexo {
  id: number;
  nome: string;
}

interface EstadoCivil {
  id: number;
  nome: string;
}

// Interfaces para os clientes
interface ClientePF {
  id: number;
  cpf: string;
  nome_completo: string;
  origem_id: number | null;
  parceiro_id: number | null;
  telefone_whatsapp: string;
  email?: string;
  data_nascimento?: string;
  sexo_id?: number;
  estado_civil_id?: number;
  profissao?: string;
  cep?: string;
  endereco?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  estado?: string;
  observacoes?: string;
  arquivado?: boolean;
}

interface ClientePJ {
  id: number;
  cnpj: string;
  razao_social: string;
  origem_id: number | null;
  parceiro_id: number | null;
  telefone_whatsapp: string;
  email?: string;
  nome_fantasia?: string;
  inscricao_estadual?: string;
  ramo_atividade?: string;
  data_fundacao?: string;
  cep?: string;
  endereco?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  estado?: string;
  observacoes?: string;
  arquivado?: boolean;
}

// Interface para as propriedades do componente
interface ClienteFormEditProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  nome: string;
  tipo: "PF" | "PJ";
  clienteDetalhado: ClientePF | ClientePJ | any; // Idealmente seria o tipo específico ClientePF | ClientePJ
  isLoading: boolean;
  origens?: Origem[];
  parceiros?: Parceiro[];
  sexos?: Sexo[];
  estadosCivis?: EstadoCivil[];
  onSave?: () => void;
}

// O componente principal de edição de cliente
export default function ClienteFormEdit({
  open,
  onOpenChange,
  nome,
  tipo,
  clienteDetalhado,
  isLoading,
  origens = [],
  parceiros = [],
  sexos = [],
  estadosCivis = [],
  onSave
}: ClienteFormEditProps) {
  const { toast } = useToast();
  
  // Formulários para PF e PJ
  const formPF = useForm<Partial<ClientePF>>({
    defaultValues: clienteDetalhado && tipo === "PF" ? {
      ...clienteDetalhado,
      // Converter valores para o formato correto
      cpf: clienteDetalhado.cpf, // Garantir que o CPF seja mantido
      data_nascimento: clienteDetalhado.data_nascimento || "",
      sexo_id: clienteDetalhado.sexo_id || undefined,
      estado_civil_id: clienteDetalhado.estado_civil_id || undefined,
      profissao: clienteDetalhado.profissao || "",
      email: clienteDetalhado.email || "",
      cep: clienteDetalhado.cep || "",
      endereco: clienteDetalhado.endereco || "",
      complemento: clienteDetalhado.complemento || "",
      bairro: clienteDetalhado.bairro || "",
      cidade: clienteDetalhado.cidade || "",
      estado: clienteDetalhado.estado || "",
      observacoes: clienteDetalhado.observacoes || ""
    } : {}
  });
  
  const formPJ = useForm<Partial<ClientePJ>>({
    defaultValues: clienteDetalhado && tipo === "PJ" ? {
      ...clienteDetalhado,
      // Converter valores para o formato correto
      cnpj: clienteDetalhado.cnpj, // Garantir que o CNPJ seja mantido
      nome_fantasia: clienteDetalhado.nome_fantasia || "",
      inscricao_estadual: clienteDetalhado.inscricao_estadual || "",
      ramo_atividade: clienteDetalhado.ramo_atividade || "",
      data_fundacao: clienteDetalhado.data_fundacao || "",
      email: clienteDetalhado.email || "",
      cep: clienteDetalhado.cep || "",
      endereco: clienteDetalhado.endereco || "",
      complemento: clienteDetalhado.complemento || "",
      bairro: clienteDetalhado.bairro || "",
      cidade: clienteDetalhado.cidade || "",
      estado: clienteDetalhado.estado || "",
      observacoes: clienteDetalhado.observacoes || ""
    } : {}
  });
  
  // Mutação para atualizar cliente
  const updateClienteMutation = useMutation({
    mutationFn: async (data: Partial<ClientePF> | Partial<ClientePJ>) => {
      if (!clienteDetalhado?.id) {
        throw new Error("ID do cliente não especificado");
      }
      
      const endpoint = tipo === "PF" 
        ? `/api/clientes/pf/${clienteDetalhado.id}` 
        : `/api/clientes/pj/${clienteDetalhado.id}`;
      
      const res = await apiRequest("PATCH", endpoint, data);
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Erro ao atualizar cliente");
      }
      
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Cliente atualizado",
        description: `Os dados do cliente ${nome} foram atualizados com sucesso.`,
        variant: "default",
      });
      
      // Invalidar queries para atualizar listas
      queryClient.invalidateQueries({
        queryKey: [tipo === "PF" ? "/api/clientes/pf" : "/api/clientes/pj"]
      });
      
      // Se cliente específico foi carregado, invalidar essa query também
      if (clienteDetalhado?.id) {
        queryClient.invalidateQueries({
          queryKey: [
            tipo === "PF" 
              ? `/api/clientes/pf/${clienteDetalhado.id}` 
              : `/api/clientes/pj/${clienteDetalhado.id}`
          ]
        });
      }
      
      onOpenChange(false);
      if (onSave) onSave();
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao atualizar cliente",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // Funções para submeter formulários
  const onSubmitPF = formPF.handleSubmit((data) => {
    updateClienteMutation.mutate(data);
  });
  
  const onSubmitPJ = formPJ.handleSubmit((data) => {
    updateClienteMutation.mutate(data);
  });
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            <Pencil className="h-5 w-5 text-accent" />
            Editar Cliente
          </DialogTitle>
          <DialogDescription>
            Altere as informações do cliente {nome}
          </DialogDescription>
        </DialogHeader>
        
        {isLoading ? (
          <div className="flex justify-center items-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : clienteDetalhado ? (
          <>
            <div className="space-y-4 py-4">
              <Tabs defaultValue={tipo === "PF" ? "dados_pessoais" : "dados_empresa"}>
                <TabsList className="grid grid-cols-3">
                  <TabsTrigger value={tipo === "PF" ? "dados_pessoais" : "dados_empresa"}>
                    {tipo === "PF" ? "Dados Pessoais" : "Dados da Empresa"}
                  </TabsTrigger>
                  <TabsTrigger value="contato">Contato</TabsTrigger>
                  <TabsTrigger value="outros">Outros Dados</TabsTrigger>
                </TabsList>
              
                <TabsContent value={tipo === "PF" ? "dados_pessoais" : "dados_empresa"} className="space-y-4 mt-4">
                  {tipo === "PF" ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="edit_nome">Nome Completo</Label>
                        <Input id="edit_nome" 
                          {...formPF.register("nome_completo")} />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit_cpf">CPF</Label>
                        <Input id="edit_cpf" 
                          {...formPF.register("cpf")} 
                          disabled />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit_data_nascimento">Data de Nascimento</Label>
                        <Input id="edit_data_nascimento" type="date"
                          {...formPF.register("data_nascimento")} />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit_sexo">Sexo</Label>
                        <Select 
                          defaultValue={clienteDetalhado.sexo_id?.toString()}
                          onValueChange={(value) => formPF.setValue("sexo_id", Number(value))}
                        >
                          <SelectTrigger id="edit_sexo">
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                          <SelectContent>
                            {sexos.map(sexo => (
                              <SelectItem key={sexo.id} value={sexo.id.toString()}>{sexo.nome}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit_estado_civil">Estado Civil</Label>
                        <Select 
                          defaultValue={clienteDetalhado.estado_civil_id?.toString()}
                          onValueChange={(value) => formPF.setValue("estado_civil_id", Number(value))}
                        >
                          <SelectTrigger id="edit_estado_civil">
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                          <SelectContent>
                            {estadosCivis.map(estado => (
                              <SelectItem key={estado.id} value={estado.id.toString()}>{estado.nome}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit_profissao">Profissão</Label>
                        <Input id="edit_profissao" 
                          {...formPF.register("profissao")} />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit_origem">Origem do Cliente</Label>
                        <Select 
                          defaultValue={clienteDetalhado.origem_id?.toString()}
                          onValueChange={(value) => formPF.setValue("origem_id", Number(value))}
                        >
                          <SelectTrigger id="edit_origem">
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                          <SelectContent>
                            {origens.map(origem => (
                              <SelectItem key={origem.id} value={origem.id.toString()}>{origem.nome}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit_parceiro">Parceiro</Label>
                        <Select 
                          defaultValue={clienteDetalhado.parceiro_id?.toString()}
                          onValueChange={(value) => formPF.setValue("parceiro_id", Number(value))}
                        >
                          <SelectTrigger id="edit_parceiro">
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                          <SelectContent>
                            {parceiros.map(parceiro => (
                              <SelectItem key={parceiro.id} value={parceiro.id.toString()}>
                                {parceiro.nome_completo}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="edit_razao">Razão Social</Label>
                        <Input id="edit_razao" 
                          {...formPJ.register("razao_social")} />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit_cnpj">CNPJ</Label>
                        <Input id="edit_cnpj" 
                          {...formPJ.register("cnpj")} 
                          disabled />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit_nome_fantasia">Nome Fantasia</Label>
                        <Input id="edit_nome_fantasia" 
                          {...formPJ.register("nome_fantasia")} />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit_inscricao_estadual">Inscrição Estadual</Label>
                        <Input id="edit_inscricao_estadual" 
                          {...formPJ.register("inscricao_estadual")} />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit_ramo_atividade">Ramo de Atividade</Label>
                        <Input id="edit_ramo_atividade" 
                          {...formPJ.register("ramo_atividade")} />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit_data_fundacao">Data de Fundação</Label>
                        <Input id="edit_data_fundacao" type="date" 
                          {...formPJ.register("data_fundacao")} />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit_origem">Origem do Cliente</Label>
                        <Select 
                          defaultValue={clienteDetalhado.origem_id?.toString()}
                          onValueChange={(value) => formPJ.setValue("origem_id", Number(value))}
                        >
                          <SelectTrigger id="edit_origem_pj">
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                          <SelectContent>
                            {origens.map(origem => (
                              <SelectItem key={origem.id} value={origem.id.toString()}>{origem.nome}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit_parceiro">Parceiro</Label>
                        <Select 
                          defaultValue={clienteDetalhado.parceiro_id?.toString()}
                          onValueChange={(value) => formPJ.setValue("parceiro_id", Number(value))}
                        >
                          <SelectTrigger id="edit_parceiro_pj">
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                          <SelectContent>
                            {parceiros.map(parceiro => (
                              <SelectItem key={parceiro.id} value={parceiro.id.toString()}>
                                {parceiro.nome_completo}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="contato" className="space-y-4 mt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="edit_telefone">Telefone/WhatsApp</Label>
                      <Input id="edit_telefone" 
                        {...(tipo === "PF" 
                          ? formPF.register("telefone_whatsapp")
                          : formPJ.register("telefone_whatsapp"))} />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="edit_email">E-mail</Label>
                      <Input id="edit_email" type="email"
                        {...(tipo === "PF" 
                          ? formPF.register("email")
                          : formPJ.register("email"))} />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="edit_cep">CEP</Label>
                      <Input id="edit_cep" 
                        {...(tipo === "PF" 
                          ? formPF.register("cep")
                          : formPJ.register("cep"))} />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="edit_endereco">Endereço</Label>
                      <Input id="edit_endereco" 
                        {...(tipo === "PF" 
                          ? formPF.register("endereco")
                          : formPJ.register("endereco"))} />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="edit_complemento">Complemento</Label>
                      <Input id="edit_complemento" 
                        {...(tipo === "PF" 
                          ? formPF.register("complemento")
                          : formPJ.register("complemento"))} />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="edit_bairro">Bairro</Label>
                      <Input id="edit_bairro" 
                        {...(tipo === "PF" 
                          ? formPF.register("bairro")
                          : formPJ.register("bairro"))} />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="edit_cidade">Cidade</Label>
                      <Input id="edit_cidade" 
                        {...(tipo === "PF" 
                          ? formPF.register("cidade")
                          : formPJ.register("cidade"))} />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="edit_estado">Estado</Label>
                      <Select 
                        defaultValue={clienteDetalhado.estado || ""}
                        onValueChange={(value) => {
                          if (tipo === "PF") {
                            formPF.setValue("estado", value);
                          } else {
                            formPJ.setValue("estado", value);
                          }
                        }}
                      >
                        <SelectTrigger id="edit_estado">
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="AC">Acre</SelectItem>
                          <SelectItem value="AL">Alagoas</SelectItem>
                          <SelectItem value="AP">Amapá</SelectItem>
                          <SelectItem value="AM">Amazonas</SelectItem>
                          <SelectItem value="BA">Bahia</SelectItem>
                          <SelectItem value="CE">Ceará</SelectItem>
                          <SelectItem value="DF">Distrito Federal</SelectItem>
                          <SelectItem value="ES">Espírito Santo</SelectItem>
                          <SelectItem value="GO">Goiás</SelectItem>
                          <SelectItem value="MA">Maranhão</SelectItem>
                          <SelectItem value="MT">Mato Grosso</SelectItem>
                          <SelectItem value="MS">Mato Grosso do Sul</SelectItem>
                          <SelectItem value="MG">Minas Gerais</SelectItem>
                          <SelectItem value="PA">Pará</SelectItem>
                          <SelectItem value="PB">Paraíba</SelectItem>
                          <SelectItem value="PR">Paraná</SelectItem>
                          <SelectItem value="PE">Pernambuco</SelectItem>
                          <SelectItem value="PI">Piauí</SelectItem>
                          <SelectItem value="RJ">Rio de Janeiro</SelectItem>
                          <SelectItem value="RN">Rio Grande do Norte</SelectItem>
                          <SelectItem value="RS">Rio Grande do Sul</SelectItem>
                          <SelectItem value="RO">Rondônia</SelectItem>
                          <SelectItem value="RR">Roraima</SelectItem>
                          <SelectItem value="SC">Santa Catarina</SelectItem>
                          <SelectItem value="SP">São Paulo</SelectItem>
                          <SelectItem value="SE">Sergipe</SelectItem>
                          <SelectItem value="TO">Tocantins</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="outros" className="space-y-4 mt-4">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="edit_observacoes">Anotações</Label>
                      <Textarea id="edit_observacoes" className="min-h-[150px]" 
                        {...(tipo === "PF" 
                          ? formPF.register("observacoes")
                          : formPJ.register("observacoes"))} />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="edit_status">Status</Label>
                      <Select 
                        defaultValue={clienteDetalhado.arquivado ? "Arquivado" : "Ativo"}
                        onValueChange={(value) => {
                          const arquivado = value === "Arquivado";
                          if (tipo === "PF") {
                            formPF.setValue("arquivado", arquivado);
                          } else {
                            formPJ.setValue("arquivado", arquivado);
                          }
                        }}
                      >
                        <SelectTrigger id="edit_status">
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Ativo">Ativo</SelectItem>
                          <SelectItem value="Arquivado">Arquivado</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
            
            <DialogFooter className="gap-2">
              <Button 
                variant="outline" 
                onClick={() => onOpenChange(false)}
              >
                Cancelar
              </Button>
              <Button 
                type="button"
                onClick={tipo === "PF" ? onSubmitPF : onSubmitPJ}
                disabled={updateClienteMutation.isPending}
              >
                {updateClienteMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  "Salvar Alterações"
                )}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <div className="p-6 text-center text-muted-foreground">
            Erro ao carregar os dados do cliente.
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}