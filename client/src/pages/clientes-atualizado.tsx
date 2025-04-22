import { useState } from "react";
import { Sidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Users, Plus, Search, Filter, Download, Phone, Upload, Calendar, User,
  Building2, Mail, MapPin, AtSign, Hash, FileText, Briefcase,
  BadgeCheck, Pencil, MessageCircle, MoreVertical, Archive, Trash2,
  Loader2
} from "lucide-react";
import ClienteFormEdit from "@/pages/clientes-form-edit";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Dialog, DialogContent, DialogDescription, DialogFooter, 
  DialogHeader, DialogTitle, DialogTrigger 
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { formatCurrency, formatCPF, formatCNPJ, formatPhone, formatCEP } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, getQueryFn, queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";

// Definição de interfaces para tipos de dados
interface EstadoCivil {
  id: number;
  nome: string;
}

interface Sexo {
  id: number;
  nome: string;
}

interface Origem {
  id: number;
  nome: string;
}

interface Parceiro {
  id: number;
  nome_completo: string;
  papel: string;
}

interface SelectOption {
  value: string;
  label: string;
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

interface ClienteListItemProps {
  nome: string;
  tipo: "PF" | "PJ";
  documento: string;
  telefone: string;
  origem: string;
  processos: number;
  status: string;
  parceiro?: string | null;
  id?: number;
  origens?: Origem[];
  parceiros?: Parceiro[];
  sexos?: Sexo[];
  estadosCivis?: EstadoCivil[];
}

// Componente principal da página
export default function ClientesAtualizadoPage() {
  const [activeTab, setActiveTab] = useState("todos");
  const [dialogNovoCliente, setDialogNovoCliente] = useState(false);
  const [tipoNovoCliente, setTipoNovoCliente] = useState<"PF" | "PJ">("PF");
  const { toast } = useToast();
  
  // Formulários com React Hook Form
  const formPF = useForm<Partial<ClientePF>>({
    defaultValues: {
      nome_completo: "",
      cpf: "",
      telefone_whatsapp: "",
      origem_id: null,
      parceiro_id: null,
    }
  });
  
  const formPJ = useForm<Partial<ClientePJ>>({
    defaultValues: {
      razao_social: "",
      cnpj: "",
      telefone_whatsapp: "",
      origem_id: null,
      parceiro_id: null,
    }
  });
  
  // Mutações para criar novos clientes
  const criarClientePFMutation = useMutation({
    mutationFn: async (data: Partial<ClientePF>) => {
      const res = await apiRequest("POST", "/api/clientes/pf", data);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Cliente cadastrado",
        description: "O novo cliente Pessoa Física foi cadastrado com sucesso.",
        variant: "default",
      });
      setDialogNovoCliente(false);
      formPF.reset();
      // Recarregar a lista de clientes
      queryClient.invalidateQueries({queryKey: ["/api/clientes/pf"]});
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao cadastrar cliente",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  const criarClientePJMutation = useMutation({
    mutationFn: async (data: Partial<ClientePJ>) => {
      const res = await apiRequest("POST", "/api/clientes/pj", data);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Cliente cadastrado",
        description: "O novo cliente Pessoa Jurídica foi cadastrado com sucesso.",
        variant: "default",
      });
      setDialogNovoCliente(false);
      formPJ.reset();
      // Recarregar a lista de clientes
      queryClient.invalidateQueries({queryKey: ["/api/clientes/pj"]});
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao cadastrar cliente",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // Funções para enviar os dados do formulário
  const onSubmitPF = formPF.handleSubmit((data) => {
    criarClientePFMutation.mutate(data);
  });
  
  const onSubmitPJ = formPJ.handleSubmit((data) => {
    criarClientePJMutation.mutate(data);
  });
  
  // Função para exportar lista de clientes para Excel
  const exportarClientesExcel = () => {
    // Importação dinâmica para não afetar performance inicial da página
    import('xlsx').then(XLSX => {
      // Preparar dados para exportação
      const dadosExportacao = [
        // Cabeçalho
        ["Tipo", "Nome/Razão Social", "CPF/CNPJ", "Telefone", "Email", "Origem", "Parceiro", "Status"],
        // Dados de pessoa física
        ...clientesPF.map(c => [
          "Pessoa Física",
          c.nome_completo,
          formatCPF(c.cpf),
          formatPhone(c.telefone_whatsapp),
          c.email || "",
          getNomeOrigem(c.origem_id) || "Não informado",
          getNomeParceiro(c.parceiro_id) || "Não informado",
          "Ativo"
        ]),
        // Dados de pessoa jurídica
        ...clientesPJ.map(c => [
          "Pessoa Jurídica",
          c.razao_social,
          formatCNPJ(c.cnpj),
          formatPhone(c.telefone_whatsapp),
          c.email || "",
          getNomeOrigem(c.origem_id) || "Não informado",
          getNomeParceiro(c.parceiro_id) || "Não informado",
          "Ativo"
        ])
      ];
      
      // Criar planilha
      const ws = XLSX.utils.aoa_to_sheet(dadosExportacao);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Clientes");
      
      // Ajustar largura das colunas
      const wscols = [
        { wch: 15 },  // Tipo
        { wch: 30 },  // Nome/Razão Social
        { wch: 20 },  // CPF/CNPJ
        { wch: 20 },  // Telefone
        { wch: 30 },  // Email
        { wch: 20 },  // Origem
        { wch: 20 },  // Parceiro
        { wch: 10 },  // Status
      ];
      ws['!cols'] = wscols;
      
      // Baixar arquivo
      XLSX.writeFile(wb, "clientes_advocacia_juridtech.xlsx");
      
      // Feedback ao usuário
      toast({
        title: "Exportação concluída",
        description: "A lista de clientes foi exportada para Excel com sucesso",
        variant: "default",
      });
    }).catch(error => {
      console.error("Erro ao exportar clientes:", error);
      toast({
        title: "Erro na exportação",
        description: "Não foi possível exportar a lista de clientes",
        variant: "destructive",
      });
    });
  };
  
  // Usar React Query para buscar as opções do banco de dados
  const { data: estadosCivis = [] } = useQuery<EstadoCivil[]>({
    queryKey: ["/api/referencias/estados-civis"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  const { data: sexos = [] } = useQuery<Sexo[]>({
    queryKey: ["/api/referencias/sexos"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  const { data: origens = [] } = useQuery<Origem[]>({
    queryKey: ["/api/referencias/origens"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  const { data: parceiros = [] } = useQuery<Parceiro[]>({
    queryKey: ["/api/referencias/parceiros"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  // Consultas para buscar listas de clientes ativos
  const { data: clientesPF = [] } = useQuery<ClientePF[]>({
    queryKey: ["/api/clientes/pf", { arquivados: false }],
    queryFn: () => fetch("/api/clientes/pf").then(res => res.json()),
  });
  
  const { data: clientesPJ = [] } = useQuery<ClientePJ[]>({
    queryKey: ["/api/clientes/pj", { arquivados: false }],
    queryFn: () => fetch("/api/clientes/pj").then(res => res.json()),
  });
  
  // Consultas para buscar listas de clientes arquivados
  const { data: clientesPFArquivados = [] } = useQuery<ClientePF[]>({
    queryKey: ["/api/clientes/pf", { arquivados: true }],
    queryFn: () => fetch("/api/clientes/pf?incluirArquivados=true").then(res => res.json()),
    enabled: activeTab === "arquivados", // Só busca quando a tab de arquivados estiver ativa
  });
  
  const { data: clientesPJArquivados = [] } = useQuery<ClientePJ[]>({
    queryKey: ["/api/clientes/pj", { arquivados: true }],
    queryFn: () => fetch("/api/clientes/pj?incluirArquivados=true").then(res => res.json()),
    enabled: activeTab === "arquivados", // Só busca quando a tab de arquivados estiver ativa
  });

  // Função para obter o nome do parceiro pelo ID
  const getNomeParceiro = (parceiroId: string | number | null | undefined) => {
    if (!parceiroId) return null;
    const parceiro = parceiros.find(p => p.id === Number(parceiroId));
    return parceiro ? parceiro.nome_completo : null;
  };
  
  // Função para obter o nome da origem pelo ID
  const getNomeOrigem = (origemId: string | number | null | undefined) => {
    if (!origemId) return null;
    const origem = origens.find(o => o.id === Number(origemId));
    return origem ? origem.nome : null;
  };
  
  // Função para obter o nome do estado civil pelo ID
  const getNomeEstadoCivil = (estadoCivilId: string | number | null | undefined) => {
    if (!estadoCivilId) return null;
    const estadoCivil = estadosCivis.find(e => e.id === Number(estadoCivilId));
    return estadoCivil ? estadoCivil.nome : null;
  };
  
  // Função para obter o nome do sexo pelo ID
  const getNomeSexo = (sexoId: string | number | null | undefined) => {
    if (!sexoId) return null;
    const sexo = sexos.find(s => s.id === Number(sexoId));
    return sexo ? sexo.nome : null;
  };

  // Lista dos estados brasileiros

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto pt-0 md:pt-0 pb-10 px-4 md:px-6">
        {/* Header */}
        <header className="sticky top-0 z-20 backdrop-blur-md bg-background/95 pt-16 md:pt-6 pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-sans font-bold flex items-center gap-2">
                <Users className="h-7 w-7 text-accent" />
                Clientes
              </h1>
              <p className="text-muted-foreground">Gerencie todos os seus clientes em um só lugar</p>
            </div>
            <div className="flex items-center gap-3">
              <Button 
                variant="outline" 
                className="flex items-center gap-2"
                onClick={exportarClientesExcel}
              >
                <Download className="h-4 w-4" />
                <span>Exportar</span>
              </Button>
              <Button 
                className="flex items-center gap-2"
                onClick={() => setDialogNovoCliente(true)}
              >
                <Plus className="h-4 w-4" />
                <span>Novo Cliente</span>
              </Button>
            </div>
          </div>
        </header>
        
        {/* Tabs e conteúdo */}
        <div className="mt-6">
          <Tabs defaultValue="todos" onValueChange={setActiveTab}>
            <div className="flex flex-col md:flex-row justify-between gap-4">
              <TabsList>
                <TabsTrigger value="todos">Todos</TabsTrigger>
                <TabsTrigger value="pessoa_fisica">Pessoa Física</TabsTrigger>
                <TabsTrigger value="pessoa_juridica">Pessoa Jurídica</TabsTrigger>
                <TabsTrigger value="arquivados">Arquivados</TabsTrigger>
              </TabsList>
              
              <div className="flex gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    type="text" 
                    placeholder="Buscar clientes..." 
                    className="pl-10"
                  />
                </div>
                <Button variant="outline" size="icon">
                  <Filter className="h-4 w-4" />
                </Button>
              </div>
            </div>
              
            {/* Tab Content: Todos */}
            <TabsContent value="todos" className="mt-6 space-y-4">
              <Card className="overflow-hidden">
                <CardHeader className="py-4">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg font-sans">Listagem de Clientes</CardTitle>
                    <div className="text-sm text-muted-foreground">
                      Mostrando {clientesPF.length + clientesPJ.length} cliente(s)
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="grid grid-cols-1 divide-y divide-background">
                    {clientesPF.length === 0 && clientesPJ.length === 0 && (
                      <div className="p-8 text-center">
                        <p className="text-muted-foreground">Nenhum cliente cadastrado ainda.</p>
                      </div>
                    )}
                    
                    {/* Lista de clientes Pessoa Física */}
                    {clientesPF.map((cliente) => (
                      <ClienteListItem 
                        key={`pf-${cliente.id}`}
                        id={cliente.id}
                        nome={cliente.nome_completo}
                        tipo="PF"
                        documento={cliente.cpf}
                        telefone={formatPhone(cliente.telefone_whatsapp)}
                        origem={getNomeOrigem(cliente.origem_id) || "Não informado"}
                        parceiro={getNomeParceiro(cliente.parceiro_id)}
                        processos={0}
                        status="Ativo"
                        origens={origens}
                        parceiros={parceiros}
                        sexos={sexos}
                        estadosCivis={estadosCivis}
                      />
                    ))}
                    
                    {/* Lista de clientes Pessoa Jurídica */}
                    {clientesPJ.map((cliente) => (
                      <ClienteListItem 
                        key={`pj-${cliente.id}`}
                        id={cliente.id}
                        nome={cliente.razao_social}
                        tipo="PJ"
                        documento={cliente.cnpj}
                        telefone={formatPhone(cliente.telefone_whatsapp)}
                        origem={getNomeOrigem(cliente.origem_id) || "Não informado"}
                        parceiro={getNomeParceiro(cliente.parceiro_id)}
                        processos={0}
                        status="Ativo"
                        origens={origens}
                        parceiros={parceiros}
                        sexos={sexos}
                        estadosCivis={estadosCivis}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Tab Content: Pessoa Física */}
            <TabsContent value="pessoa_fisica" className="mt-6">
              <Card className="overflow-hidden">
                <CardHeader className="py-4">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg font-sans">Clientes Pessoa Física</CardTitle>
                    <div className="text-sm text-muted-foreground">
                      Mostrando {clientesPF.length} cliente(s)
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="grid grid-cols-1 divide-y divide-background">
                    {clientesPF.length === 0 ? (
                      <div className="p-8 text-center">
                        <p className="text-muted-foreground">Nenhum cliente pessoa física cadastrado ainda.</p>
                      </div>
                    ) : (
                      clientesPF.map((cliente) => (
                        <ClienteListItem 
                          key={`pf-tab-${cliente.id}`}
                          id={cliente.id}
                          nome={cliente.nome_completo}
                          tipo="PF"
                          documento={cliente.cpf}
                          telefone={formatPhone(cliente.telefone_whatsapp)}
                          origem={getNomeOrigem(cliente.origem_id) || "Não informado"}
                          parceiro={getNomeParceiro(cliente.parceiro_id)}
                          processos={0}
                          status="Ativo"
                          origens={origens}
                          parceiros={parceiros}
                          sexos={sexos}
                          estadosCivis={estadosCivis}
                        />
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Tab Content: Pessoa Jurídica */}
            <TabsContent value="pessoa_juridica" className="mt-6">
              <Card className="overflow-hidden">
                <CardHeader className="py-4">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg font-sans">Clientes Pessoa Jurídica</CardTitle>
                    <div className="text-sm text-muted-foreground">
                      Mostrando {clientesPJ.length} cliente(s)
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="grid grid-cols-1 divide-y divide-background">
                    {clientesPJ.length === 0 ? (
                      <div className="p-8 text-center">
                        <p className="text-muted-foreground">Nenhum cliente pessoa jurídica cadastrado ainda.</p>
                      </div>
                    ) : (
                      clientesPJ.map((cliente) => (
                        <ClienteListItem 
                          key={`pj-tab-${cliente.id}`}
                          id={cliente.id}
                          nome={cliente.razao_social}
                          tipo="PJ"
                          documento={cliente.cnpj}
                          telefone={formatPhone(cliente.telefone_whatsapp)}
                          origem={getNomeOrigem(cliente.origem_id) || "Não informado"}
                          parceiro={getNomeParceiro(cliente.parceiro_id)}
                          processos={0}
                          status="Ativo"
                          origens={origens}
                          parceiros={parceiros}
                          sexos={sexos}
                          estadosCivis={estadosCivis}
                        />
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Tab Content: Arquivados */}
            <TabsContent value="arquivados" className="mt-6">
              <Card className="overflow-hidden">
                <CardHeader className="py-4">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg font-sans">Clientes Arquivados</CardTitle>
                    <div className="text-sm text-muted-foreground">
                      Mostrando {
                        clientesPFArquivados.filter(c => c.arquivado).length + 
                        clientesPJArquivados.filter(c => c.arquivado).length
                      } cliente(s) arquivado(s)
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="grid grid-cols-1 divide-y divide-background">
                    {clientesPFArquivados.filter(c => c.arquivado).length === 0 && 
                     clientesPJArquivados.filter(c => c.arquivado).length === 0 ? (
                      <div className="p-8 text-center">
                        <p className="text-muted-foreground">Nenhum cliente arquivado no momento.</p>
                      </div>
                    ) : (
                      <>
                        {/* Lista de clientes PF arquivados */}
                        {clientesPFArquivados
                          .filter(cliente => cliente.arquivado)
                          .map((cliente) => (
                            <ClienteListItem 
                              key={`pf-arq-${cliente.id}`}
                              id={cliente.id}
                              nome={cliente.nome_completo}
                              tipo="PF"
                              documento={cliente.cpf}
                              telefone={formatPhone(cliente.telefone_whatsapp)}
                              origem={getNomeOrigem(cliente.origem_id) || "Não informado"}
                              parceiro={getNomeParceiro(cliente.parceiro_id)}
                              processos={0}
                              status="Arquivado"
                              origens={origens}
                              parceiros={parceiros}
                              sexos={sexos}
                              estadosCivis={estadosCivis}
                            />
                          ))
                        }
                        
                        {/* Lista de clientes PJ arquivados */}
                        {clientesPJArquivados
                          .filter(cliente => cliente.arquivado)
                          .map((cliente) => (
                            <ClienteListItem 
                              key={`pj-arq-${cliente.id}`}
                              id={cliente.id}
                              nome={cliente.razao_social}
                              tipo="PJ"
                              documento={cliente.cnpj}
                              telefone={formatPhone(cliente.telefone_whatsapp)}
                              origem={getNomeOrigem(cliente.origem_id) || "Não informado"}
                              parceiro={getNomeParceiro(cliente.parceiro_id)}
                              processos={0}
                              status="Arquivado"
                              origens={origens}
                              parceiros={parceiros}
                              sexos={sexos}
                              estadosCivis={estadosCivis}
                            />
                          ))
                        }
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
      
      {/* Diálogo para criar novo cliente */}
      <Dialog open={dialogNovoCliente} onOpenChange={setDialogNovoCliente}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <Plus className="h-5 w-5 text-accent" />
              Novo Cliente
            </DialogTitle>
            <DialogDescription>
              Cadastre um novo cliente no sistema
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="flex justify-center gap-4 mb-6">
              <Button
                type="button"
                variant={tipoNovoCliente === "PF" ? "default" : "outline"}
                className="flex items-center gap-2 w-40"
                onClick={() => setTipoNovoCliente("PF")}
              >
                <User className="h-4 w-4" />
                Pessoa Física
              </Button>
              
              <Button
                type="button"
                variant={tipoNovoCliente === "PJ" ? "default" : "outline"}
                className="flex items-center gap-2 w-40"
                onClick={() => setTipoNovoCliente("PJ")}
              >
                <Building2 className="h-4 w-4" />
                Pessoa Jurídica
              </Button>
            </div>
            
            <Tabs defaultValue="dados_cliente">
              <TabsList className="grid grid-cols-3">
                <TabsTrigger value="dados_cliente">
                  {tipoNovoCliente === "PF" ? "Dados Pessoais" : "Dados da Empresa"}
                </TabsTrigger>
                <TabsTrigger value="contato">Contato</TabsTrigger>
                <TabsTrigger value="outros">Outros Dados</TabsTrigger>
              </TabsList>
              
              <TabsContent value="dados_cliente" className="space-y-4 mt-4">
                {tipoNovoCliente === "PF" ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="new_nome">Nome Completo</Label>
                      <Input 
                        id="new_nome" 
                        placeholder="Nome completo do cliente" 
                        {...formPF.register("nome_completo")}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="new_cpf">CPF</Label>
                      <Input 
                        id="new_cpf" 
                        placeholder="000.000.000-00" 
                        {...formPF.register("cpf")}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="new_telefone_whatsapp">Telefone/WhatsApp</Label>
                      <Input 
                        id="new_telefone_whatsapp" 
                        placeholder="+55 (00) 00000-0000" 
                        {...formPF.register("telefone_whatsapp")}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="new_data_nascimento">Data de Nascimento</Label>
                      <Input 
                        id="new_data_nascimento" 
                        type="date" 
                        {...formPF.register("data_nascimento")}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="new_sexo">Sexo</Label>
                      <Select onValueChange={(value) => formPF.setValue("sexo_id", Number(value))}>
                        <SelectTrigger id="new_sexo">
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          {sexos.map((sexo) => (
                            <SelectItem key={sexo.id} value={sexo.id.toString()}>
                              {sexo.nome}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="new_estado_civil">Estado Civil</Label>
                      <Select onValueChange={(value) => formPF.setValue("estado_civil_id", Number(value))}>
                        <SelectTrigger id="new_estado_civil">
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          {estadosCivis.map((estado) => (
                            <SelectItem key={estado.id} value={estado.id.toString()}>
                              {estado.nome}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="new_profissao">Profissão</Label>
                      <Input id="new_profissao" placeholder="Profissão" {...formPF.register("profissao")} />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="new_origem">Origem do Cliente</Label>
                      <Select onValueChange={(value) => formPF.setValue("origem_id", Number(value))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          {origens.map((origem) => (
                            <SelectItem key={origem.id} value={origem.id.toString()}>
                              {origem.nome}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="new_parceiro">Parceiro</Label>
                      <Select onValueChange={(value) => formPF.setValue("parceiro_id", Number(value))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          {parceiros.map((parceiro) => (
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
                      <Label htmlFor="new_razao">Razão Social</Label>
                      <Input 
                        id="new_razao" 
                        placeholder="Razão social da empresa" 
                        {...formPJ.register("razao_social")}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="new_cnpj">CNPJ</Label>
                      <Input 
                        id="new_cnpj" 
                        placeholder="00.000.000/0000-00" 
                        {...formPJ.register("cnpj")}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="new_telefone_pj">Telefone/WhatsApp</Label>
                      <Input 
                        id="new_telefone_pj" 
                        placeholder="+55 (00) 00000-0000" 
                        {...formPJ.register("telefone_whatsapp")}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="new_nome_fantasia">Nome Fantasia</Label>
                      <Input id="new_nome_fantasia" placeholder="Nome fantasia (opcional)" 
                        {...formPJ.register("nome_fantasia")} />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="new_inscricao_estadual">Inscrição Estadual</Label>
                      <Input id="new_inscricao_estadual" placeholder="Inscrição estadual (opcional)" 
                        {...formPJ.register("inscricao_estadual")} />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="new_ramo_atividade">Ramo de Atividade</Label>
                      <Input id="new_ramo_atividade" placeholder="Ramo de atividade" 
                        {...formPJ.register("ramo_atividade")} />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="new_data_fundacao">Data de Fundação</Label>
                      <Input id="new_data_fundacao" type="date" 
                        {...formPJ.register("data_fundacao")} />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="new_origem">Origem do Cliente</Label>
                      <Select onValueChange={(value) => formPJ.setValue("origem_id", Number(value))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          {origens.map((origem) => (
                            <SelectItem key={origem.id} value={origem.id.toString()}>
                              {origem.nome}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="new_parceiro">Parceiro</Label>
                      <Select onValueChange={(value) => formPJ.setValue("parceiro_id", Number(value))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          {parceiros.map((parceiro) => (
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
                  {/* O telefone/whatsapp já está sendo definido na aba anterior */}
                  
                  <div className="space-y-2">
                    <Label htmlFor="new_email">E-mail</Label>
                    <Input 
                      id="new_email" 
                      type="email" 
                      placeholder="email@exemplo.com" 
                      {...(tipoNovoCliente === "PF" 
                        ? formPF.register("email") 
                        : formPJ.register("email"))}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="new_cep">CEP</Label>
                    <Input 
                      id="new_cep" 
                      placeholder="00000-000" 
                      {...(tipoNovoCliente === "PF" 
                        ? formPF.register("cep") 
                        : formPJ.register("cep"))}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="new_endereco">Endereço</Label>
                    <Input 
                      id="new_endereco" 
                      placeholder="Rua, número" 
                      {...(tipoNovoCliente === "PF" 
                        ? formPF.register("endereco") 
                        : formPJ.register("endereco"))}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="new_complemento">Complemento</Label>
                    <Input 
                      id="new_complemento" 
                      placeholder="Apto, sala, conjunto, etc." 
                      {...(tipoNovoCliente === "PF" 
                        ? formPF.register("complemento") 
                        : formPJ.register("complemento"))}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="new_bairro">Bairro</Label>
                    <Input 
                      id="new_bairro" 
                      placeholder="Bairro" 
                      {...(tipoNovoCliente === "PF" 
                        ? formPF.register("bairro") 
                        : formPJ.register("bairro"))}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="new_cidade">Cidade</Label>
                    <Input 
                      id="new_cidade" 
                      placeholder="Cidade" 
                      {...(tipoNovoCliente === "PF" 
                        ? formPF.register("cidade") 
                        : formPJ.register("cidade"))}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="new_estado">Estado</Label>
                    <Select onValueChange={(value) => {
                      if (tipoNovoCliente === "PF") {
                        formPF.setValue("estado", value);
                      } else {
                        formPJ.setValue("estado", value);
                      }
                    }}>
                      <SelectTrigger>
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
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="new_anotacoes">Anotações</Label>
                    <Textarea 
                      id="new_anotacoes" 
                      placeholder="Informações adicionais sobre o cliente" 
                      className="min-h-[150px]" 
                      {...(tipoNovoCliente === "PF" 
                        ? formPF.register("observacoes") 
                        : formPJ.register("observacoes"))}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="new_documento">Anexar Documento</Label>
                    <div className="border border-input rounded-md p-3">
                      <Input 
                        id="new_documento" 
                        type="file" 
                        className="border-0 p-0 shadow-none"
                        onChange={(e) => {
                          if (e.target.files && e.target.files.length > 0) {
                            const file = e.target.files[0];
                            if (file.size > 3 * 1024 * 1024) {
                              toast({
                                title: "Arquivo muito grande",
                                description: "O tamanho máximo permitido é 3MB",
                                variant: "destructive",
                              });
                              e.target.value = '';
                              return;
                            }
                            
                            // Em uma implementação completa, usaríamos um serviço para upload do arquivo
                            // Nesta demonstração, apenas notificamos que o arquivo foi selecionado
                          }
                        }}
                      />
                      <p className="text-xs text-muted-foreground mt-2">
                        Formatos aceitos: JPG, PNG, PDF (máx. 3MB)
                      </p>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
          
          <DialogFooter className="gap-2">
            <Button 
              variant="outline" 
              onClick={() => setDialogNovoCliente(false)}
            >
              Cancelar
            </Button>
            <Button 
              type="button"
              onClick={tipoNovoCliente === "PF" ? onSubmitPF : onSubmitPJ}
              disabled={criarClientePFMutation.isPending || criarClientePJMutation.isPending}
            >
              {(criarClientePFMutation.isPending || criarClientePJMutation.isPending) ? (
                <>
                  <span className="animate-spin mr-2">⏳</span>
                  Salvando...
                </>
              ) : (
                <>Cadastrar Cliente</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Componente para exibir cada cliente na lista
function ClienteListItem({ nome, tipo, documento, telefone, origem, processos, status, parceiro, id, origens, parceiros, sexos, estadosCivis }: ClienteListItemProps) {
  // Funções auxiliares locais para obtenção de nomes a partir de IDs
  const getNomeEstadoCivil = (estadoCivilId: string | number | null | undefined) => {
    if (!estadoCivilId || !estadosCivis) return null;
    const estadoCivil = estadosCivis.find(e => e.id === Number(estadoCivilId));
    return estadoCivil ? estadoCivil.nome : null;
  };
  
  const getNomeSexo = (sexoId: string | number | null | undefined) => {
    if (!sexoId || !sexos) return null;
    const sexo = sexos.find(s => s.id === Number(sexoId));
    return sexo ? sexo.nome : null;
  };
  
  const getNomeOrigem = (origemId: string | number | null | undefined) => {
    if (!origemId || !origens) return null;
    const origem = origens.find(o => o.id === Number(origemId));
    return origem ? origem.nome : null;
  };
  
  const getNomeParceiro = (parceiroId: string | number | null | undefined) => {
    if (!parceiroId || !parceiros) return null;
    const parceiro = parceiros.find(p => p.id === Number(parceiroId));
    return parceiro ? parceiro.nome_completo : null;
  };
  const [dialogDetalhes, setDialogDetalhes] = useState(false);
  const [dialogEditar, setDialogEditar] = useState(false);
  const [dialogConfirmacao, setDialogConfirmacao] = useState(false);
  const [acaoConfirmacao, setAcaoConfirmacao] = useState<"excluir" | "arquivar" | null>(null);
  const { toast } = useToast();
  
  // Carregar dados detalhados do cliente quando o modal é aberto
  const { data: clienteDetalhado, isLoading: isLoadingCliente } = useQuery({
    queryKey: [tipo === "PF" ? "/api/clientes/pf" : "/api/clientes/pj", id],
    queryFn: () => fetch(`${tipo === "PF" ? "/api/clientes/pf" : "/api/clientes/pj"}/${id}`).then(res => {
      if (!res.ok) {
        throw new Error("Erro ao carregar dados do cliente");
      }
      return res.json();
    }),
    enabled: (dialogDetalhes || dialogEditar) && !!id, // Só carrega quando um dos modais estiver aberto
  });
  
  // Função para formatar o documento com pontuação
  const formatarDocumento = (doc: string, tipoDoc: "PF" | "PJ") => {
    if (tipoDoc === "PF" && doc.length === 11) {
      return doc.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
    } else if (tipoDoc === "PJ" && doc.length === 14) {
      return doc.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
    }
    return doc;
  };

  // Função para abrir link do WhatsApp
  const abrirWhatsApp = () => {
    // Remover todos os caracteres não numéricos
    const numeroLimpo = telefone.replace(/\D/g, '');
    // Se começar com 0, remover
    const numeroFormatado = numeroLimpo.startsWith('0') ? numeroLimpo.substring(1) : numeroLimpo;
    // Adicionar o código do país (Brasil = 55) se ainda não tiver
    const numeroCompleto = numeroFormatado.startsWith('55') ? numeroFormatado : `55${numeroFormatado}`;
    
    // Abrir em nova aba
    window.open(`https://wa.me/${numeroCompleto}`, '_blank');
  };

  // Mutações para ações nos clientes
  const excluirClienteMutation = useMutation({
    mutationFn: async () => {
      if (!id) throw new Error("ID do cliente não especificado");
      const endpoint = tipo === "PF" ? `/api/clientes/pf/${id}` : `/api/clientes/pj/${id}`;
      const res = await apiRequest("DELETE", endpoint);
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Erro ao excluir cliente");
      }
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Cliente excluído",
        description: `O cliente ${nome} foi excluído com sucesso.`,
        variant: "default",
      });
      setDialogConfirmacao(false);
      
      // Recarregar a lista de clientes
      if (tipo === "PF") {
        queryClient.invalidateQueries({queryKey: ["/api/clientes/pf"]});
      } else {
        queryClient.invalidateQueries({queryKey: ["/api/clientes/pj"]});
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao excluir cliente",
        description: error.message,
        variant: "destructive",
      });
      setDialogConfirmacao(false);
    }
  });
  
  const arquivarClienteMutation = useMutation({
    mutationFn: async () => {
      if (!id) throw new Error("ID do cliente não especificado");
      const endpoint = tipo === "PF" ? `/api/clientes/pf/${id}/arquivo` : `/api/clientes/pj/${id}/arquivo`;
      const res = await apiRequest("PATCH", endpoint, { arquivar: true });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Erro ao arquivar cliente");
      }
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Cliente arquivado",
        description: `O cliente ${nome} foi arquivado com sucesso.`,
        variant: "default",
      });
      setDialogConfirmacao(false);
      
      // Recarregar a lista de clientes
      if (tipo === "PF") {
        queryClient.invalidateQueries({queryKey: ["/api/clientes/pf"]});
      } else {
        queryClient.invalidateQueries({queryKey: ["/api/clientes/pj"]});
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao arquivar cliente",
        description: error.message,
        variant: "destructive",
      });
      setDialogConfirmacao(false);
    }
  });
  
  const desarquivarClienteMutation = useMutation({
    mutationFn: async () => {
      if (!id) throw new Error("ID do cliente não especificado");
      const endpoint = tipo === "PF" ? `/api/clientes/pf/${id}/arquivo` : `/api/clientes/pj/${id}/arquivo`;
      const res = await apiRequest("PATCH", endpoint, { arquivar: false });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Erro ao desarquivar cliente");
      }
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Cliente desarquivado",
        description: `O cliente ${nome} foi desarquivado com sucesso.`,
        variant: "default",
      });
      
      // Recarregar a lista de clientes
      if (tipo === "PF") {
        queryClient.invalidateQueries({queryKey: ["/api/clientes/pf"]});
      } else {
        queryClient.invalidateQueries({queryKey: ["/api/clientes/pj"]});
      }
      
      // Recarregar a lista de clientes arquivados
      queryClient.invalidateQueries({queryKey: ["/api/clientes/pf", { arquivados: true }]});
      queryClient.invalidateQueries({queryKey: ["/api/clientes/pj", { arquivados: true }]});
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao desarquivar cliente",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // Funções para ações nos clientes
  const confirmarAcao = (acao: "excluir" | "arquivar") => {
    setAcaoConfirmacao(acao);
    setDialogConfirmacao(true);
  };
  
  const arquivarCliente = () => {
    arquivarClienteMutation.mutate();
  };
  
  const excluirCliente = () => {
    excluirClienteMutation.mutate();
  };
  
  return (
    <>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 hover:bg-secondary/50 transition-colors">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10 bg-accent/10">
            <AvatarFallback className="text-accent">
              {nome.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium">{nome}</div>
            <div className="text-sm text-muted-foreground flex flex-wrap items-center gap-2">
              <span>{tipo === "PF" ? "CPF" : "CNPJ"}: {formatarDocumento(documento, tipo)}</span>
              <span className="inline-block w-1 h-1 rounded-full bg-muted-foreground"></span>
              <span>Origem: {origem}</span>
              {parceiro && (
                <>
                  <span className="inline-block w-1 h-1 rounded-full bg-muted-foreground"></span>
                  <span>Parceiro: {parceiro}</span>
                </>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row items-start md:items-center gap-3 mt-3 md:mt-0">
          <div className="flex items-center gap-1">
            <Phone className="h-3 w-3 text-accent" />
            <span className="text-sm">{telefone}</span>
          </div>
          
          <div className="flex items-center gap-1 ml-0 md:ml-4">
            <span className="text-sm">Processos: {processos}</span>
          </div>
          
          <Badge 
            variant="outline" 
            className={
              status === "Ativo" 
                ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" 
                : status === "Inativo" 
                  ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                  : "bg-slate-500/10 text-slate-500 border-slate-500/20"
            }
          >
            {status}
          </Badge>
          
          <div className="grid grid-cols-5 gap-1 mt-2 md:mt-0 md:ml-4">
            <Button variant="ghost" size="sm" onClick={() => setDialogDetalhes(true)} className="text-xs h-8 px-2">
              <FileText className="h-3.5 w-3.5 mr-1" />
              Detalhes
            </Button>
            
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setDialogEditar(true)}
              className="text-xs h-8 px-2"
            >
              <Pencil className="h-3.5 w-3.5 mr-1" />
              Editar
            </Button>
            
            <Button 
              variant="ghost" 
              size="sm"
              onClick={abrirWhatsApp}
              className="text-xs h-8 px-2 text-green-600"
            >
              <MessageCircle className="h-3.5 w-3.5 mr-1" />
              WhatsApp
            </Button>
            
            {status === "Arquivado" ? (
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => desarquivarClienteMutation.mutate()}
                className="text-xs h-8 px-2 text-emerald-500"
              >
                <Archive className="h-3.5 w-3.5 mr-1" />
                Ativar
              </Button>
            ) : (
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => confirmarAcao("arquivar")}
                className="text-xs h-8 px-2 text-amber-500"
              >
                <Archive className="h-3.5 w-3.5 mr-1" />
                Arquivar
              </Button>
            )}
            
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => confirmarAcao("excluir")}
              className="text-xs h-8 px-2 text-red-500"
            >
              <Trash2 className="h-3.5 w-3.5 mr-1" />
              Excluir
            </Button>
          </div>
        </div>
      </div>
      
      {/* Dialog de detalhes do cliente */}
      <Dialog open={dialogDetalhes} onOpenChange={setDialogDetalhes}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <User className="h-5 w-5 text-accent" />
              Detalhes do Cliente
            </DialogTitle>
            <DialogDescription>
              Informações completas sobre {nome}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Cabeçalho com informações principais */}
            <div className="flex items-center gap-4 p-4 bg-secondary/30 rounded-lg">
              <Avatar className="h-16 w-16">
                <AvatarFallback className="text-lg bg-accent/20 text-accent">
                  {nome.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="text-lg font-medium">{nome}</h3>
                <div className="text-sm text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 mt-1">
                  <span className="flex items-center gap-1">
                    <FileText className="h-3.5 w-3.5" />
                    {tipo === "PF" ? "CPF" : "CNPJ"}: {formatarDocumento(documento, tipo)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5" />
                    {telefone}
                  </span>
                  <span className="flex items-center gap-1">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    {status}
                  </span>
                </div>
              </div>
              
              <div className="ml-auto flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="gap-1"
                  onClick={() => {
                    setDialogDetalhes(false);
                    setDialogEditar(true);
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Editar
                </Button>
                <Button 
                  size="sm" 
                  className="gap-1 bg-green-600 hover:bg-green-700"
                  onClick={abrirWhatsApp}
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </Button>
              </div>
            </div>
            
            {/* Abas de informações detalhadas */}
            <Tabs defaultValue="informacoes">
              <TabsList className="grid grid-cols-4">
                <TabsTrigger value="informacoes">Informações</TabsTrigger>
                <TabsTrigger value="processos">Processos</TabsTrigger>
                <TabsTrigger value="financeiro">Financeiro</TabsTrigger>
                <TabsTrigger value="documentos">Documentos</TabsTrigger>
              </TabsList>
              
              <TabsContent value="informacoes" className="space-y-4 mt-4">
                {isLoadingCliente ? (
                  <div className="flex justify-center items-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  </div>
                ) : clienteDetalhado ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Dados Pessoais */}
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base font-medium">Dados Pessoais</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          {tipo === "PF" ? (
                            <>
                              <span className="text-muted-foreground">Nome:</span>
                              <span>{clienteDetalhado.nome_completo}</span>
                              
                              <span className="text-muted-foreground">CPF:</span>
                              <span>{formatarDocumento(clienteDetalhado.cpf, "PF")}</span>
                              
                              <span className="text-muted-foreground">Data de Nascimento:</span>
                              <span>{clienteDetalhado.data_nascimento || "Não informado"}</span>
                              
                              <span className="text-muted-foreground">Estado Civil:</span>
                              <span>{clienteDetalhado.estado_civil_id && getNomeEstadoCivil(clienteDetalhado.estado_civil_id) || "Não informado"}</span>
                              
                              <span className="text-muted-foreground">Sexo:</span>
                              <span>{clienteDetalhado.sexo_id && getNomeSexo(clienteDetalhado.sexo_id) || "Não informado"}</span>
                              
                              <span className="text-muted-foreground">Profissão:</span>
                              <span>{clienteDetalhado.profissao || "Não informado"}</span>
                            </>
                          ) : (
                            <>
                              <span className="text-muted-foreground">Razão Social:</span>
                              <span>{clienteDetalhado.razao_social}</span>
                              
                              <span className="text-muted-foreground">CNPJ:</span>
                              <span>{formatarDocumento(clienteDetalhado.cnpj, "PJ")}</span>
                              
                              <span className="text-muted-foreground">Nome Fantasia:</span>
                              <span>{clienteDetalhado.nome_fantasia || "Não informado"}</span>
                              
                              <span className="text-muted-foreground">Ramo de Atividade:</span>
                              <span>{clienteDetalhado.ramo_atividade || "Não informado"}</span>
                              
                              <span className="text-muted-foreground">Inscrição Estadual:</span>
                              <span>{clienteDetalhado.inscricao_estadual || "Não informado"}</span>
                            </>
                          )}
                          
                          <span className="text-muted-foreground">Origem:</span>
                          <span>{clienteDetalhado.origem_id && getNomeOrigem(clienteDetalhado.origem_id) || "Não informado"}</span>
                          
                          <span className="text-muted-foreground">Parceiro:</span>
                          <span>{clienteDetalhado.parceiro_id && getNomeParceiro(clienteDetalhado.parceiro_id) || "Não informado"}</span>
                          
                          <span className="text-muted-foreground">Status:</span>
                          <span>{clienteDetalhado.arquivado ? "Arquivado" : "Ativo"}</span>
                        </div>
                      </CardContent>
                    </Card>
                    
                    {/* Contato */}
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base font-medium">Contato</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <span className="text-muted-foreground">Telefone:</span>
                          <span>{formatPhone(clienteDetalhado.telefone_whatsapp)}</span>
                          
                          <span className="text-muted-foreground">Email:</span>
                          <span>{clienteDetalhado.email || "Não informado"}</span>
                          
                          <span className="text-muted-foreground">Endereço:</span>
                          <span>{clienteDetalhado.endereco || "Não informado"}</span>
                          
                          <span className="text-muted-foreground">Complemento:</span>
                          <span>{clienteDetalhado.complemento || "Não informado"}</span>
                          
                          <span className="text-muted-foreground">Bairro:</span>
                          <span>{clienteDetalhado.bairro || "Não informado"}</span>
                          
                          <span className="text-muted-foreground">Cidade:</span>
                          <span>{clienteDetalhado.cidade || "Não informado"}</span>
                          
                          <span className="text-muted-foreground">Estado:</span>
                          <span>{clienteDetalhado.estado || "Não informado"}</span>
                          
                          <span className="text-muted-foreground">CEP:</span>
                          <span>{clienteDetalhado.cep ? formatCEP(clienteDetalhado.cep) : "Não informado"}</span>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ) : (
                  <Card className="p-6">
                    <p className="text-center text-muted-foreground">Erro ao carregar os dados do cliente.</p>
                  </Card>
                )}
                
                {/* Anotações */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-medium">Anotações</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {clienteDetalhado?.observacoes ? (
                      <p className="text-sm whitespace-pre-wrap">{clienteDetalhado.observacoes}</p>
                    ) : (
                      <p className="text-sm text-muted-foreground italic">
                        Não há anotações para este cliente.
                      </p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="processos" className="space-y-4 mt-4">
                <Card>
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-base font-medium">Processos</CardTitle>
                      <Button size="sm" variant="outline" className="h-8 gap-1">
                        <Plus className="h-3.5 w-3.5" />
                        Novo Processo
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground italic">
                      Não há processos para este cliente.
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="financeiro" className="space-y-4 mt-4">
                <Card>
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-base font-medium">Transações Financeiras</CardTitle>
                      <Button size="sm" variant="outline" className="h-8 gap-1">
                        <Plus className="h-3.5 w-3.5" />
                        Nova Transação
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground italic">
                      Não há transações financeiras para este cliente.
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="documentos" className="space-y-4 mt-4">
                <Card>
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-base font-medium">Documentos</CardTitle>
                      <Button size="sm" variant="outline" className="h-8 gap-1">
                        <Upload className="h-3.5 w-3.5" />
                        Anexar Documento
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground italic">
                      Não há documentos anexados para este cliente.
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogDetalhes(false)}>
              Fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Dialog de confirmação para excluir/arquivar */}
      <AlertDialog open={dialogConfirmacao} onOpenChange={setDialogConfirmacao}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {acaoConfirmacao === "excluir" ? "Excluir cliente" : "Arquivar cliente"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {acaoConfirmacao === "excluir" 
                ? `Tem certeza que deseja excluir o cliente ${nome}? Esta ação não pode ser desfeita.`
                : `Tem certeza que deseja arquivar o cliente ${nome}? Você poderá restaurar este cliente depois.`
              }
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={acaoConfirmacao === "excluir" ? excluirCliente : arquivarCliente}
              className={acaoConfirmacao === "excluir" ? "bg-red-500 hover:bg-red-600" : ""}
            >
              {acaoConfirmacao === "excluir" ? "Excluir" : "Arquivar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      {/* Usando o componente de edição refatorado */}
      <ClienteFormEdit 
        open={dialogEditar}
        onOpenChange={setDialogEditar}
        nome={nome}
        tipo={tipo}
        clienteDetalhado={clienteDetalhado}
        isLoading={isLoadingCliente}
        origens={origens}
        parceiros={parceiros}
        sexos={sexos}
        estadosCivis={estadosCivis}
        onSave={() => {
          // Aqui pode-se implementar uma lógica adicional após salvar
          queryClient.invalidateQueries({ 
            queryKey: [tipo === "PF" ? "/api/clientes/pf" : "/api/clientes/pj"]
          });
        }}
      />
    </>
  );
}