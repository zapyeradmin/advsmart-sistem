import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Pencil, Loader2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Dialog, DialogContent, DialogDescription, DialogFooter, 
  DialogHeader, DialogTitle 
} from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";

// Tipos para as tabelas de referência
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

// Interface para as propriedades do componente
interface ClienteFormEditProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  nome: string;
  tipo: "PF" | "PJ";
  clienteDetalhado: any; // Idealmente seria o tipo específico ClientePF | ClientePJ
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
                        <Input id="edit_nome" defaultValue={clienteDetalhado.nome_completo} />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit_cpf">CPF</Label>
                        <Input id="edit_cpf" defaultValue={clienteDetalhado.cpf} disabled />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit_data_nascimento">Data de Nascimento</Label>
                        <Input id="edit_data_nascimento" defaultValue={clienteDetalhado.data_nascimento || ""} />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit_sexo">Sexo</Label>
                        <Select defaultValue={clienteDetalhado.sexo_id?.toString()}>
                          <SelectTrigger>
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
                        <Select defaultValue={clienteDetalhado.estado_civil_id?.toString()}>
                          <SelectTrigger>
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
                        <Input id="edit_profissao" defaultValue={clienteDetalhado.profissao || ""} />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit_origem">Origem do Cliente</Label>
                        <Select defaultValue={clienteDetalhado.origem_id?.toString()}>
                          <SelectTrigger>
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
                        <Select defaultValue={clienteDetalhado.parceiro_id?.toString()}>
                          <SelectTrigger>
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
                        <Input id="edit_razao" defaultValue={clienteDetalhado.razao_social} />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit_cnpj">CNPJ</Label>
                        <Input id="edit_cnpj" defaultValue={clienteDetalhado.cnpj} disabled />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit_nome_fantasia">Nome Fantasia</Label>
                        <Input id="edit_nome_fantasia" defaultValue={clienteDetalhado.nome_fantasia || ""} />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit_inscricao_estadual">Inscrição Estadual</Label>
                        <Input id="edit_inscricao_estadual" defaultValue={clienteDetalhado.inscricao_estadual || ""} />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit_ramo_atividade">Ramo de Atividade</Label>
                        <Input id="edit_ramo_atividade" defaultValue={clienteDetalhado.ramo_atividade || ""} />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit_data_fundacao">Data de Fundação</Label>
                        <Input id="edit_data_fundacao" defaultValue={clienteDetalhado.data_fundacao || ""} />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="edit_origem">Origem do Cliente</Label>
                        <Select defaultValue={clienteDetalhado.origem_id?.toString()}>
                          <SelectTrigger>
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
                        <Select defaultValue={clienteDetalhado.parceiro_id?.toString()}>
                          <SelectTrigger>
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
                      <Input id="edit_telefone" defaultValue={clienteDetalhado.telefone_whatsapp} />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="edit_email">E-mail</Label>
                      <Input id="edit_email" type="email" defaultValue={clienteDetalhado.email || ""} />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="edit_cep">CEP</Label>
                      <Input id="edit_cep" defaultValue={clienteDetalhado.cep || ""} />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="edit_endereco">Endereço</Label>
                      <Input id="edit_endereco" defaultValue={clienteDetalhado.endereco || ""} />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="edit_complemento">Complemento</Label>
                      <Input id="edit_complemento" defaultValue={clienteDetalhado.complemento || ""} />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="edit_bairro">Bairro</Label>
                      <Input id="edit_bairro" defaultValue={clienteDetalhado.bairro || ""} />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="edit_cidade">Cidade</Label>
                      <Input id="edit_cidade" defaultValue={clienteDetalhado.cidade || ""} />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="edit_estado">Estado</Label>
                      <Input id="edit_estado" defaultValue={clienteDetalhado.estado || ""} />
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="outros" className="space-y-4 mt-4">
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor="edit_observacoes">Observações</Label>
                      <Textarea 
                        id="edit_observacoes" 
                        placeholder="Adicione notas ou observações sobre este cliente" 
                        className="min-h-[150px]"
                        defaultValue={clienteDetalhado.observacoes || ""}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="edit_status">Status</Label>
                      <Select defaultValue="Ativo">
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Ativo">Ativo</SelectItem>
                          <SelectItem value="Inativo">Inativo</SelectItem>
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
                onClick={() => {
                  // Aqui seria a lógica de salvar as alterações
                  // Por hora, apenas mostrando um toast e fechando o diálogo
                  toast({
                    title: "Cliente atualizado",
                    description: `Os dados do cliente ${nome} foram atualizados com sucesso.`,
                    variant: "default",
                  });
                  onOpenChange(false);
                  if (onSave) onSave();
                }}
              >
                Salvar Alterações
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