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
  BadgeCheck, Pencil, MessageCircle, MoreVertical, Archive, Trash2
} from "lucide-react";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

// Converter origens para o formato esperado pelos componentes Select
const opcoesOrigemCliente: SelectOption[] = origens.map((origem) => ({
  value: String(origem.id),
  label: origem.nome
}));

const { data: parceiros = [] } = useQuery<Parceiro[]>({
  queryKey: ["/api/referencias/parceiros"],
  queryFn: getQueryFn({ on401: "returnNull" }),
});

// Converter parceiros (usuários) para o formato esperado pelos componentes Select
const opcoesParceiros: SelectOption[] = parceiros.map((parceiro) => ({
  value: String(parceiro.id),
  label: `${parceiro.nome_completo} (${parceiro.papel})`
}));

// Lista dos estados brasileiros
const estadosBrasileiros = [
  { valor: "AC", nome: "Acre" },
  { valor: "AL", nome: "Alagoas" },
  { valor: "AP", nome: "Amapá" },
  { valor: "AM", nome: "Amazonas" },
  { valor: "BA", nome: "Bahia" },
  { valor: "CE", nome: "Ceará" },
  { valor: "DF", nome: "Distrito Federal" },
  { valor: "ES", nome: "Espírito Santo" },
  { valor: "GO", nome: "Goiás" },
  { valor: "MA", nome: "Maranhão" },
  { valor: "MT", nome: "Mato Grosso" },
  { valor: "MS", nome: "Mato Grosso do Sul" },
  { valor: "MG", nome: "Minas Gerais" },
  { valor: "PA", nome: "Pará" },
  { valor: "PB", nome: "Paraíba" },
  { valor: "PR", nome: "Paraná" },
  { valor: "PE", nome: "Pernambuco" },
  { valor: "PI", nome: "Piauí" },
  { valor: "RJ", nome: "Rio de Janeiro" },
  { valor: "RN", nome: "Rio Grande do Norte" },
  { valor: "RS", nome: "Rio Grande do Sul" },
  { valor: "RO", nome: "Rondônia" },
  { valor: "RR", nome: "Roraima" },
  { valor: "SC", nome: "Santa Catarina" },
  { valor: "SP", nome: "São Paulo" },
  { valor: "SE", nome: "Sergipe" },
  { valor: "TO", nome: "Tocantins" }
];

export default function ClientesPage() {
  const [activeTab, setActiveTab] = useState("todos");
  
  // Estados para os diálogos de cadastro
  const [dialogNovoClientePF, setDialogNovoClientePF] = useState(false);
  const [dialogNovoClientePJ, setDialogNovoClientePJ] = useState(false);
  const [tipoClienteEscolhido, setTipoClienteEscolhido] = useState<"PF" | "PJ" | null>(null);
  
  // Estado para o formulário de pessoa física
  const [formPF, setFormPF] = useState({
    foto: "",
    cpf: "",
    nome_completo: "",
    origem_id: "",
    parceiro_id: "",
    renda: "",
    nome_mae: "",
    naturalidade: "",
    documentos: "",
    anotacoes: "",
    rg: "",
    data_nascimento: "",
    estado_civil_id: "",
    profissao: "",
    sexo_id: "",
    nacionalidade: "",
    telefone_whatsapp: "",
    email: "",
    cep: "",
    pais: "Brasil",
    endereco: "",
    cidade: "",
    estado: ""
  });
  
  // Estado para o formulário de pessoa jurídica
  const [formPJ, setFormPJ] = useState({
    foto: "",
    cnpj: "",
    razao_social: "",
    nome_fantasia: "",
    nome_empresario: "",
    cpf_empresario: "",
    ramo_atividade: "",
    origem_id: "",
    parceiro_id: "",
    faturamento: "",
    data_constituicao: "",
    documentos: "",
    anotacoes: "",
    telefone_whatsapp: "",
    email: "",
    cep: "",
    pais: "Brasil",
    endereco: "",
    cidade: "",
    estado: ""
  });
  
  // Função para abrir o diálogo de novo cliente
  const abrirDialogNovoCliente = () => {
    setTipoClienteEscolhido(null);
  };
  
  // Função para selecionar o tipo de cliente e abrir o formulário adequado
  const selecionarTipoCliente = (tipo: "PF" | "PJ") => {
    setTipoClienteEscolhido(tipo);
    if (tipo === "PF") {
      setDialogNovoClientePF(true);
    } else {
      setDialogNovoClientePJ(true);
    }
  };
  
  // React Query mutations para cadastrar clientes
  const { toast } = useToast();
  const { mutate: cadastrarClientePF, isPending: isPendingPF } = useMutation({
    mutationFn: async (clienteData: typeof formPF) => {
      const res = await apiRequest("POST", "/api/clientes/pf", clienteData);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Cliente cadastrado com sucesso",
        description: "O cliente pessoa física foi registrado no sistema",
        variant: "default",
      });
      setDialogNovoClientePF(false);
      // Limpar o formulário
      setFormPF({
        foto: "",
        cpf: "",
        nome_completo: "",
        origem_id: "",
        parceiro_id: "",
        renda: "",
        nome_mae: "",
        naturalidade: "",
        documentos: "",
        anotacoes: "",
        rg: "",
        data_nascimento: "",
        estado_civil_id: "",
        profissao: "",
        sexo_id: "",
        nacionalidade: "",
        telefone_whatsapp: "",
        email: "",
        cep: "",
        pais: "Brasil",
        endereco: "",
        cidade: "",
        estado: ""
      });
      // Atualizar a lista de clientes
      queryClient.invalidateQueries({ queryKey: ["/api/clientes/pf"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao cadastrar cliente",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  const { mutate: cadastrarClientePJ, isPending: isPendingPJ } = useMutation({
    mutationFn: async (clienteData: typeof formPJ) => {
      const res = await apiRequest("POST", "/api/clientes/pj", clienteData);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Cliente cadastrado com sucesso",
        description: "O cliente pessoa jurídica foi registrado no sistema",
        variant: "default",
      });
      setDialogNovoClientePJ(false);
      // Limpar o formulário
      setFormPJ({
        foto: "",
        cnpj: "",
        razao_social: "",
        nome_fantasia: "",
        nome_empresario: "",
        cpf_empresario: "",
        ramo_atividade: "",
        origem_id: "",
        parceiro_id: "",
        faturamento: "",
        data_constituicao: "",
        documentos: "",
        anotacoes: "",
        telefone_whatsapp: "",
        email: "",
        cep: "",
        pais: "Brasil",
        endereco: "",
        cidade: "",
        estado: ""
      });
      // Atualizar a lista de clientes
      queryClient.invalidateQueries({ queryKey: ["/api/clientes/pj"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao cadastrar cliente",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  // Interfaces para os clientes
  interface ClientePF {
    id: number;
    cpf: string;
    nome_completo: string;
    origem_id: number | null;
    parceiro_id: number | null;
    telefone_whatsapp: string;
    // outros campos...
  }

  interface ClientePJ {
    id: number;
    cnpj: string;
    razao_social: string;
    origem_id: number | null;
    parceiro_id: number | null;
    telefone_whatsapp: string;
    // outros campos...
  }

  // Consultas para buscar listas de clientes
  const { data: clientesPF = [] } = useQuery<ClientePF[]>({
    queryKey: ["/api/clientes/pf"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });
  
  const { data: clientesPJ = [] } = useQuery<ClientePJ[]>({
    queryKey: ["/api/clientes/pj"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });
  
  // Função para obter o nome do parceiro pelo ID
  const getNomeParceiro = (parceiroId: string | number | null | undefined) => {
    if (!parceiroId) return null;
    const parceiro = parceiros.find((p: any) => p.id === Number(parceiroId));
    return parceiro ? parceiro.nome_completo : null;
  };
  
  // Função para obter o nome da origem pelo ID
  const getNomeOrigem = (origemId: string | number | null | undefined) => {
    if (!origemId) return null;
    const origem = origens.find((o: any) => o.id === Number(origemId));
    return origem ? origem.nome : null;
  };
  
  // Função para lidar com o envio do formulário de pessoa física
  const handleSubmitPF = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validar CPF (deve ter 11 dígitos)
    if (formPF.cpf.length !== 11) {
      toast({
        title: "CPF inválido",
        description: "O CPF deve ter 11 dígitos",
        variant: "destructive",
      });
      return;
    }
    
    // Validar e-mail
    if (!formPF.email.includes('@') || !formPF.email.includes('.')) {
      toast({
        title: "E-mail inválido",
        description: "Informe um endereço de e-mail válido",
        variant: "destructive",
      });
      return;
    }
    
    // Enviar para o backend
    cadastrarClientePF(formPF);
  };
  
  // Função para lidar com o envio do formulário de pessoa jurídica
  const handleSubmitPJ = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validar CNPJ (deve ter 14 dígitos)
    if (formPJ.cnpj.length !== 14) {
      toast({
        title: "CNPJ inválido",
        description: "O CNPJ deve ter 14 dígitos",
        variant: "destructive",
      });
      return;
    }
    
    // Validar e-mail
    if (!formPJ.email.includes('@') || !formPJ.email.includes('.')) {
      toast({
        title: "E-mail inválido",
        description: "Informe um endereço de e-mail válido",
        variant: "destructive",
      });
      return;
    }
    
    // Enviar para o backend
    cadastrarClientePJ(formPJ);
  };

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
              <Button variant="outline" className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                <span>Exportar</span>
              </Button>
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2" onClick={abrirDialogNovoCliente}>
                    <Plus className="h-4 w-4" />
                    <span>Novo Cliente</span>
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Adicionar Novo Cliente</DialogTitle>
                    <DialogDescription>
                      Selecione o tipo de cliente que deseja cadastrar
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                    <Button 
                      onClick={() => selecionarTipoCliente("PF")} 
                      variant="outline" 
                      className="h-auto py-8 flex flex-col gap-4 hover:bg-accent/10"
                    >
                      <User className="h-10 w-10 text-accent" />
                      <span className="font-medium text-lg">Pessoa Física</span>
                      <span className="text-sm text-muted-foreground">Cadastrar um cliente pessoa física</span>
                    </Button>
                    
                    <Button 
                      onClick={() => selecionarTipoCliente("PJ")} 
                      variant="outline" 
                      className="h-auto py-8 flex flex-col gap-4 hover:bg-accent/10"
                    >
                      <Building2 className="h-10 w-10 text-accent" />
                      <span className="font-medium text-lg">Pessoa Jurídica</span>
                      <span className="text-sm text-muted-foreground">Cadastrar um cliente pessoa jurídica</span>
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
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
                    {clientesPF.map((cliente: any) => (
                      <ClienteListItem 
                        key={`pf-${cliente.id}`}
                        id={cliente.id}
                        nome={cliente.nome_completo}
                        tipo="PF"
                        documento={cliente.cpf}
                        telefone={formatPhone(cliente.telefone_whatsapp)}
                        origem={getNomeOrigem(cliente.origem_id) || "Não informado"}
                        parceiro={getNomeParceiro(cliente.parceiro_id)}
                        processos={0} // Será implementado na função de processos
                        status="Ativo" // Status padrão para novos clientes
                      />
                    ))}
                    
                    {/* Lista de clientes Pessoa Jurídica */}
                    {clientesPJ.map((cliente: any) => (
                      <ClienteListItem 
                        key={`pj-${cliente.id}`}
                        id={cliente.id}
                        nome={cliente.razao_social}
                        tipo="PJ"
                        documento={cliente.cnpj}
                        telefone={formatPhone(cliente.telefone_whatsapp)}
                        origem={getNomeOrigem(cliente.origem_id) || "Não informado"}
                        parceiro={getNomeParceiro(cliente.parceiro_id)}
                        processos={0} // Será implementado na função de processos
                        status="Ativo" // Status padrão para novos clientes
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>
              
              <div className="flex justify-center mt-6">
                <nav className="flex items-center space-x-2">
                  <Button variant="outline" size="icon" disabled>
                    &lt;
                  </Button>
                  <Button variant="outline" size="sm" className="bg-accent text-accent-foreground">1</Button>
                  <Button variant="outline" size="sm">2</Button>
                  <Button variant="outline" size="sm">3</Button>
                  <Button variant="outline" size="icon">
                    &gt;
                  </Button>
                </nav>
              </div>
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
                      clientesPF.map((cliente: any) => (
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
                      clientesPJ.map((cliente: any) => (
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
                      Mostrando 0 cliente(s) arquivado(s)
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="grid grid-cols-1 divide-y divide-background">
                    <div className="p-8 text-center">
                      <p className="text-muted-foreground">Nenhum cliente arquivado no momento.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
      
      {/* Modal para cadastro de Pessoa Física */}
      <Dialog open={dialogNovoClientePF} onOpenChange={setDialogNovoClientePF}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Cadastro de Cliente - Pessoa Física</DialogTitle>
            <DialogDescription>
              Preencha os dados do cliente pessoa física para cadastro
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmitPF} className="space-y-6 py-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Coluna 1 - Dados Pessoais */}
              <div className="space-y-4">
                <div className="font-medium text-base mb-4 flex items-center gap-2">
                  <User className="h-5 w-5 text-accent" />
                  <span>Dados Pessoais</span>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="foto">Foto (jpg, png - até 3MB)</Label>
                  <Input 
                    id="foto" 
                    type="file" 
                    accept=".jpg,.jpeg,.png" 
                    onChange={(e) => {
                      // Em um caso real, você enviaria a imagem para um servidor
                      // e armazenaria a URL da imagem
                      const file = e.target.files?.[0];
                      if (file && file.size <= 3 * 1024 * 1024) {
                        console.log("Arquivo selecionado:", file.name);
                      } else if (file) {
                        alert("O arquivo deve ter no máximo 3MB");
                      }
                    }}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="cpf">CPF (apenas números)</Label>
                  <Input 
                    id="cpf" 
                    placeholder="00000000000" 
                    maxLength={11}
                    value={formPF.cpf}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '');
                      setFormPF({...formPF, cpf: value});
                    }}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="nome_completo">Nome Completo</Label>
                  <Input 
                    id="nome_completo" 
                    placeholder="Nome completo" 
                    value={formPF.nome_completo}
                    onChange={(e) => setFormPF({...formPF, nome_completo: e.target.value})}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="data_nascimento">Data de Nascimento</Label>
                  <Input 
                    id="data_nascimento" 
                    type="date" 
                    value={formPF.data_nascimento}
                    onChange={(e) => setFormPF({...formPF, data_nascimento: e.target.value})}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="sexo_id">Sexo</Label>
                  <Select 
                    value={formPF.sexo_id}
                    onValueChange={(value) => setFormPF({...formPF, sexo_id: value})}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {sexos.map((opcao) => (
                        <SelectItem key={opcao.id} value={String(opcao.id)}>
                          {opcao.nome}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="estado_civil_id">Estado Civil</Label>
                  <Select 
                    value={formPF.estado_civil_id}
                    onValueChange={(value) => setFormPF({...formPF, estado_civil_id: value})}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {estadosCivis.map((opcao) => (
                        <SelectItem key={opcao.id} value={String(opcao.id)}>
                          {opcao.nome}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="rg">Número do RG</Label>
                  <Input 
                    id="rg" 
                    placeholder="Número do RG" 
                    value={formPF.rg}
                    onChange={(e) => setFormPF({...formPF, rg: e.target.value})}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="nome_mae">Nome da Mãe</Label>
                  <Input 
                    id="nome_mae" 
                    placeholder="Nome completo da mãe" 
                    value={formPF.nome_mae}
                    onChange={(e) => setFormPF({...formPF, nome_mae: e.target.value})}
                  />
                </div>
              </div>
              
              {/* Coluna 2 - Informações Adicionais */}
              <div className="space-y-4">
                <div className="font-medium text-base mb-4 flex items-center gap-2">
                  <FileText className="h-5 w-5 text-accent" />
                  <span>Informações Adicionais</span>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="naturalidade">Naturalidade</Label>
                  <Input 
                    id="naturalidade" 
                    placeholder="Cidade de nascimento" 
                    value={formPF.naturalidade}
                    onChange={(e) => setFormPF({...formPF, naturalidade: e.target.value})}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="nacionalidade">Nacionalidade</Label>
                  <Input 
                    id="nacionalidade" 
                    placeholder="País de origem" 
                    value={formPF.nacionalidade}
                    onChange={(e) => setFormPF({...formPF, nacionalidade: e.target.value})}
                    defaultValue="Brasileira"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="profissao">Profissão</Label>
                  <Input 
                    id="profissao" 
                    placeholder="Profissão atual" 
                    value={formPF.profissao}
                    onChange={(e) => setFormPF({...formPF, profissao: e.target.value})}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="origem_id">Origem do Cliente</Label>
                  <Select 
                    value={formPF.origem_id}
                    onValueChange={(value) => setFormPF({...formPF, origem_id: value})}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {opcoesOrigemCliente.map((opcao) => (
                        <SelectItem key={opcao.value} value={opcao.value}>
                          {opcao.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="parceiro_id">Parceiro</Label>
                  <Select 
                    value={formPF.parceiro_id}
                    onValueChange={(value) => setFormPF({...formPF, parceiro_id: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {opcoesParceiros.map((opcao) => (
                        <SelectItem key={opcao.value} value={opcao.value}>
                          {opcao.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="renda">Renda do Cliente (R$)</Label>
                  <Input 
                    id="renda" 
                    placeholder="0,00" 
                    value={formPF.renda}
                    onChange={(e) => {
                      // Formatação para moeda
                      const value = e.target.value.replace(/\D/g, '');
                      const valueFormatted = (Number(value) / 100).toFixed(2);
                      setFormPF({...formPF, renda: valueFormatted});
                    }}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="documentos">Anexar Documentos</Label>
                  <Input 
                    id="documentos" 
                    type="file" 
                    accept=".jpg,.jpeg,.png,.pdf,.doc,.docx" 
                    multiple
                    onChange={(e) => {
                      // Em um caso real, você enviaria os documentos para um servidor
                      const files = e.target.files;
                      if (files) {
                        console.log("Documentos selecionados:", files.length);
                      }
                    }}
                  />
                  <p className="text-xs text-muted-foreground">
                    Permitidos: JPG, PNG, PDF ou Word. Máximo 5MB cada.
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="anotacoes">Anotações Gerais</Label>
                  <Textarea 
                    id="anotacoes" 
                    placeholder="Informações adicionais sobre o cliente" 
                    className="min-h-[120px]"
                    value={formPF.anotacoes}
                    onChange={(e) => setFormPF({...formPF, anotacoes: e.target.value})}
                  />
                </div>
              </div>
              
              {/* Coluna 3 - Contato e Endereço */}
              <div className="space-y-4">
                <div className="font-medium text-base mb-4 flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-accent" />
                  <span>Contato e Endereço</span>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="telefone_whatsapp">Telefone/WhatsApp</Label>
                  <Input 
                    id="telefone_whatsapp" 
                    placeholder="+5500000000000" 
                    value={formPF.telefone_whatsapp}
                    onChange={(e) => {
                      // Formatar para o formato +55XX9XXXXYYYY
                      const value = e.target.value.replace(/\D/g, '');
                      setFormPF({...formPF, telefone_whatsapp: value});
                    }}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="email@exemplo.com" 
                    value={formPF.email}
                    onChange={(e) => setFormPF({...formPF, email: e.target.value})}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="cep">CEP</Label>
                  <Input 
                    id="cep" 
                    placeholder="00000-000" 
                    value={formPF.cep}
                    onChange={(e) => {
                      // Formatar para o formato XXXXX-XXX
                      const value = e.target.value.replace(/\D/g, '');
                      setFormPF({...formPF, cep: value});
                    }}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="pais">País</Label>
                  <Input 
                    id="pais" 
                    placeholder="País" 
                    value={formPF.pais}
                    onChange={(e) => setFormPF({...formPF, pais: e.target.value})}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="endereco">Endereço</Label>
                  <Input 
                    id="endereco" 
                    placeholder="Rua, número, complemento" 
                    value={formPF.endereco}
                    onChange={(e) => setFormPF({...formPF, endereco: e.target.value})}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="cidade">Cidade</Label>
                  <Input 
                    id="cidade" 
                    placeholder="Cidade" 
                    value={formPF.cidade}
                    onChange={(e) => setFormPF({...formPF, cidade: e.target.value})}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="estado">Estado (UF)</Label>
                  <Select 
                    value={formPF.estado}
                    onValueChange={(value) => setFormPF({...formPF, estado: value})}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {estadosBrasileiros.map((estado) => (
                        <SelectItem key={estado.valor} value={estado.valor}>
                          {estado.nome} ({estado.valor})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogNovoClientePF(false)} disabled={isPendingPF}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isPendingPF}>
                {isPendingPF ? (
                  <>
                    <span className="mr-2">Cadastrando...</span>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent"></span>
                  </>
                ) : (
                  "Cadastrar Cliente"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      
      {/* Modal para cadastro de Pessoa Jurídica */}
      <Dialog open={dialogNovoClientePJ} onOpenChange={setDialogNovoClientePJ}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Cadastro de Cliente - Pessoa Jurídica</DialogTitle>
            <DialogDescription>
              Preencha os dados da empresa para cadastro
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmitPJ} className="space-y-6 py-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Coluna 1 - Dados da Empresa */}
              <div className="space-y-4">
                <div className="font-medium text-base mb-4 flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-accent" />
                  <span>Dados da Empresa</span>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="foto_pj">Logo (jpg, png - até 3MB)</Label>
                  <Input 
                    id="foto_pj" 
                    type="file" 
                    accept=".jpg,.jpeg,.png" 
                    onChange={(e) => {
                      // Em um caso real, você enviaria a imagem para um servidor
                      const file = e.target.files?.[0];
                      if (file && file.size <= 3 * 1024 * 1024) {
                        console.log("Arquivo selecionado:", file.name);
                      } else if (file) {
                        alert("O arquivo deve ter no máximo 3MB");
                      }
                    }}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="cnpj">CNPJ (apenas números)</Label>
                  <Input 
                    id="cnpj" 
                    placeholder="00000000000000" 
                    maxLength={14}
                    value={formPJ.cnpj}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '');
                      setFormPJ({...formPJ, cnpj: value});
                    }}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="razao_social">Razão Social</Label>
                  <Input 
                    id="razao_social" 
                    placeholder="Razão social completa" 
                    value={formPJ.razao_social}
                    onChange={(e) => setFormPJ({...formPJ, razao_social: e.target.value})}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="nome_fantasia">Nome Fantasia</Label>
                  <Input 
                    id="nome_fantasia" 
                    placeholder="Nome fantasia" 
                    value={formPJ.nome_fantasia}
                    onChange={(e) => setFormPJ({...formPJ, nome_fantasia: e.target.value})}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="data_constituicao">Data de Constituição</Label>
                  <Input 
                    id="data_constituicao" 
                    type="date" 
                    value={formPJ.data_constituicao}
                    onChange={(e) => setFormPJ({...formPJ, data_constituicao: e.target.value})}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="ramo_atividade">Ramo de Atividade</Label>
                  <Input 
                    id="ramo_atividade" 
                    placeholder="Segmento de atuação" 
                    value={formPJ.ramo_atividade}
                    onChange={(e) => setFormPJ({...formPJ, ramo_atividade: e.target.value})}
                  />
                </div>
              </div>
              
              {/* Coluna 2 - Informações Adicionais */}
              <div className="space-y-4">
                <div className="font-medium text-base mb-4 flex items-center gap-2">
                  <FileText className="h-5 w-5 text-accent" />
                  <span>Informações Adicionais</span>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="nome_empresario">Nome do Empresário</Label>
                  <Input 
                    id="nome_empresario" 
                    placeholder="Nome completo do responsável" 
                    value={formPJ.nome_empresario}
                    onChange={(e) => setFormPJ({...formPJ, nome_empresario: e.target.value})}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="cpf_empresario">CPF do Empresário</Label>
                  <Input 
                    id="cpf_empresario" 
                    placeholder="00000000000" 
                    maxLength={11}
                    value={formPJ.cpf_empresario}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '');
                      setFormPJ({...formPJ, cpf_empresario: value});
                    }}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="origem_id_pj">Origem do Cliente</Label>
                  <Select 
                    value={formPJ.origem_id}
                    onValueChange={(value) => setFormPJ({...formPJ, origem_id: value})}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {opcoesOrigemCliente.map((opcao) => (
                        <SelectItem key={opcao.value} value={opcao.value}>
                          {opcao.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="parceiro_id_pj">Parceiro</Label>
                  <Select 
                    value={formPJ.parceiro_id}
                    onValueChange={(value) => setFormPJ({...formPJ, parceiro_id: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {opcoesParceiros.map((opcao) => (
                        <SelectItem key={opcao.value} value={opcao.value}>
                          {opcao.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="faturamento">Faturamento (R$)</Label>
                  <Input 
                    id="faturamento" 
                    placeholder="0,00" 
                    value={formPJ.faturamento}
                    onChange={(e) => {
                      // Formatação para moeda
                      const value = e.target.value.replace(/\D/g, '');
                      const valueFormatted = (Number(value) / 100).toFixed(2);
                      setFormPJ({...formPJ, faturamento: valueFormatted});
                    }}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="documentos_pj">Anexar Documentos</Label>
                  <Input 
                    id="documentos_pj" 
                    type="file" 
                    accept=".jpg,.jpeg,.png,.pdf,.doc,.docx" 
                    multiple
                    onChange={(e) => {
                      // Em um caso real, você enviaria os documentos para um servidor
                      const files = e.target.files;
                      if (files) {
                        console.log("Documentos selecionados:", files.length);
                      }
                    }}
                  />
                  <p className="text-xs text-muted-foreground">
                    Permitidos: JPG, PNG, PDF ou Word. Máximo 5MB cada.
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="anotacoes_pj">Anotações Gerais</Label>
                  <Textarea 
                    id="anotacoes_pj" 
                    placeholder="Informações adicionais sobre a empresa" 
                    className="min-h-[120px]"
                    value={formPJ.anotacoes}
                    onChange={(e) => setFormPJ({...formPJ, anotacoes: e.target.value})}
                  />
                </div>
              </div>
              
              {/* Coluna 3 - Contato e Endereço */}
              <div className="space-y-4">
                <div className="font-medium text-base mb-4 flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-accent" />
                  <span>Contato e Endereço</span>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="telefone_whatsapp_pj">Telefone/WhatsApp</Label>
                  <Input 
                    id="telefone_whatsapp_pj" 
                    placeholder="+5500000000000" 
                    value={formPJ.telefone_whatsapp}
                    onChange={(e) => {
                      // Formatar para o formato +55XX9XXXXYYYY
                      const value = e.target.value.replace(/\D/g, '');
                      setFormPJ({...formPJ, telefone_whatsapp: value});
                    }}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email_pj">E-mail</Label>
                  <Input 
                    id="email_pj" 
                    type="email" 
                    placeholder="empresa@exemplo.com" 
                    value={formPJ.email}
                    onChange={(e) => setFormPJ({...formPJ, email: e.target.value})}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="cep_pj">CEP</Label>
                  <Input 
                    id="cep_pj" 
                    placeholder="00000-000" 
                    value={formPJ.cep}
                    onChange={(e) => {
                      // Formatar para o formato XXXXX-XXX
                      const value = e.target.value.replace(/\D/g, '');
                      setFormPJ({...formPJ, cep: value});
                    }}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="pais_pj">País</Label>
                  <Input 
                    id="pais_pj" 
                    placeholder="País" 
                    value={formPJ.pais}
                    onChange={(e) => setFormPJ({...formPJ, pais: e.target.value})}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="endereco_pj">Endereço</Label>
                  <Input 
                    id="endereco_pj" 
                    placeholder="Rua, número, complemento" 
                    value={formPJ.endereco}
                    onChange={(e) => setFormPJ({...formPJ, endereco: e.target.value})}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="cidade_pj">Cidade</Label>
                  <Input 
                    id="cidade_pj" 
                    placeholder="Cidade" 
                    value={formPJ.cidade}
                    onChange={(e) => setFormPJ({...formPJ, cidade: e.target.value})}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="estado_pj">Estado (UF)</Label>
                  <Select 
                    value={formPJ.estado}
                    onValueChange={(value) => setFormPJ({...formPJ, estado: value})}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {estadosBrasileiros.map((estado) => (
                        <SelectItem key={estado.valor} value={estado.valor}>
                          {estado.nome} ({estado.valor})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogNovoClientePJ(false)} disabled={isPendingPJ}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isPendingPJ}>
                {isPendingPJ ? (
                  <>
                    <span className="mr-2">Cadastrando...</span>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent"></span>
                  </>
                ) : (
                  "Cadastrar Cliente"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Componente de item de cliente para a listagem
interface ClienteListItemProps {
  nome: string;
  tipo: "PF" | "PJ";
  documento: string;
  telefone: string;
  origem: string;
  processos: number;
  status: string;
  parceiro?: string | null; // Novo campo para o parceiro
  id?: number; // ID do cliente para abrir os detalhes
}

function ClienteListItem({ nome, tipo, documento, telefone, origem, processos, status, parceiro, id }: ClienteListItemProps) {
  const [dialogDetalhes, setDialogDetalhes] = useState(false);
  const [dialogEditar, setDialogEditar] = useState(false);
  const [dialogConfirmacao, setDialogConfirmacao] = useState(false);
  const [acaoConfirmacao, setAcaoConfirmacao] = useState<"excluir" | "arquivar" | null>(null);
  const { toast } = useToast();
  
  // Função para formatar o documento com pontuação
  const formatarDocumento = (doc: string, tipoDOc: "PF" | "PJ") => {
    if (tipoDOc === "PF" && doc.length === 11) {
      return doc.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
    } else if (tipoDOc === "PJ" && doc.length === 14) {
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

  // Funções para ações nos clientes
  const confirmarAcao = (acao: "excluir" | "arquivar") => {
    setAcaoConfirmacao(acao);
    setDialogConfirmacao(true);
  };
  
  const arquivarCliente = () => {
    // Em uma implementação real, faríamos uma chamada para API
    toast({
      title: "Cliente arquivado",
      description: `O cliente ${nome} foi arquivado com sucesso.`,
      variant: "default",
    });
    setDialogConfirmacao(false);
  };
  
  const excluirCliente = () => {
    // Em uma implementação real, faríamos uma chamada para API
    toast({
      title: "Cliente excluído",
      description: `O cliente ${nome} foi excluído com sucesso.`,
      variant: "destructive",
    });
    setDialogConfirmacao(false);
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
        
        <div className="flex flex-wrap md:flex-nowrap items-center gap-4 mt-3 md:mt-0">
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
          
          <div className="flex items-center gap-2 ml-0 md:ml-4">
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => setDialogDetalhes(true)}>Detalhes</Button>
              
              <Button 
                variant="ghost" 
                size="sm" 
                className="flex items-center gap-1"
                onClick={() => setDialogEditar(true)}
              >
                <Pencil className="h-3.5 w-3.5" />
                Editar
              </Button>
              
              <Button 
                variant="ghost" 
                size="sm" 
                className="flex items-center gap-1 bg-green-600/10 text-green-600 hover:bg-green-600/20 hover:text-green-700"
                onClick={abrirWhatsApp}
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </Button>
              
              <Button 
                variant="ghost" 
                size="sm" 
                className="flex items-center gap-1 bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 hover:text-amber-600"
                onClick={() => confirmarAcao("arquivar")}
              >
                <Archive className="h-3.5 w-3.5" />
                Arquivar
              </Button>
              
              <Button 
                variant="ghost" 
                size="sm" 
                className="flex items-center gap-1 bg-red-500/10 text-red-500 hover:bg-red-500/20 hover:text-red-600"
                onClick={() => confirmarAcao("excluir")}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Excluir
              </Button>
            </div>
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
                <Button variant="outline" size="sm" className="gap-1">
                  <Pencil className="h-3.5 w-3.5" />
                  Editar
                </Button>
                <Button size="sm" className="gap-1 bg-green-600 hover:bg-green-700">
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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Dados Pessoais */}
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base font-medium">Dados Pessoais</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <span className="text-muted-foreground">Nome:</span>
                        <span>{nome}</span>
                        
                        <span className="text-muted-foreground">{tipo === "PF" ? "CPF" : "CNPJ"}:</span>
                        <span>{formatarDocumento(documento, tipo)}</span>
                        
                        <span className="text-muted-foreground">Origem:</span>
                        <span>{origem}</span>
                        
                        <span className="text-muted-foreground">Parceiro:</span>
                        <span>{parceiro || "Não informado"}</span>
                        
                        <span className="text-muted-foreground">Status:</span>
                        <span>{status}</span>
                        
                        {tipo === "PF" && (
                          <>
                            <span className="text-muted-foreground">Data de Nascimento:</span>
                            <span>01/01/1990</span>
                            
                            <span className="text-muted-foreground">Estado Civil:</span>
                            <span>Não informado</span>
                          </>
                        )}
                        
                        {tipo === "PJ" && (
                          <>
                            <span className="text-muted-foreground">Razão Social:</span>
                            <span>{nome}</span>
                            
                            <span className="text-muted-foreground">Nome Fantasia:</span>
                            <span>Não informado</span>
                          </>
                        )}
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
                        <span>{telefone}</span>
                        
                        <span className="text-muted-foreground">Email:</span>
                        <span>cliente@exemplo.com</span>
                        
                        <span className="text-muted-foreground">Endereço:</span>
                        <span>Rua Exemplo, 123</span>
                        
                        <span className="text-muted-foreground">Cidade:</span>
                        <span>São Paulo</span>
                        
                        <span className="text-muted-foreground">Estado:</span>
                        <span>SP</span>
                        
                        <span className="text-muted-foreground">CEP:</span>
                        <span>00000-000</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
                
                {/* Anotações */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-medium">Anotações</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-muted-foreground italic">
                      Não há anotações para este cliente.
                    </p>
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
                    {processos > 0 ? (
                      <div className="space-y-4">
                        <div className="p-3 border rounded-md flex justify-between items-center hover:bg-secondary/50 transition-colors">
                          <div>
                            <div className="font-medium text-sm">Processo nº 1234567-89.2023.8.26.0100</div>
                            <div className="text-xs text-muted-foreground">Vara Cível - São Paulo - SP</div>
                          </div>
                          <Badge>Em andamento</Badge>
                          <Button variant="ghost" size="sm">Detalhes</Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground italic">
                        Não há processos para este cliente.
                      </p>
                    )}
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
      
      {/* Dialog de edição do cliente */}
      <Dialog open={dialogEditar} onOpenChange={setDialogEditar}>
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
                      <Input id="edit_nome" defaultValue={nome} />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="edit_cpf">CPF</Label>
                      <Input id="edit_cpf" defaultValue={documento} disabled />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="edit_origem">Origem do Cliente</Label>
                      <Select defaultValue="1">
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          {origens.map((origem) => (
                            <SelectItem key={origem.id} value={String(origem.id)}>
                              {origem.nome}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="edit_parceiro">Parceiro</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          {parceiros.map((parceiro) => (
                            <SelectItem key={parceiro.id} value={String(parceiro.id)}>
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
                      <Input id="edit_razao" defaultValue={nome} />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="edit_cnpj">CNPJ</Label>
                      <Input id="edit_cnpj" defaultValue={documento} disabled />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="edit_origem">Origem do Cliente</Label>
                      <Select defaultValue="1">
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          {origens.map((origem) => (
                            <SelectItem key={origem.id} value={String(origem.id)}>
                              {origem.nome}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="edit_parceiro">Parceiro</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          {parceiros.map((parceiro) => (
                            <SelectItem key={parceiro.id} value={String(parceiro.id)}>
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
                    <Input id="edit_telefone" defaultValue={telefone} />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="edit_email">E-mail</Label>
                    <Input id="edit_email" type="email" defaultValue="cliente@exemplo.com" />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="edit_cep">CEP</Label>
                    <Input id="edit_cep" defaultValue="00000-000" />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="edit_endereco">Endereço</Label>
                    <Input id="edit_endereco" defaultValue="Rua Exemplo, 123" />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="edit_cidade">Cidade</Label>
                    <Input id="edit_cidade" defaultValue="São Paulo" />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="edit_estado">Estado</Label>
                    <Select defaultValue="SP">
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        {estadosBrasileiros.map((estado) => (
                          <SelectItem key={estado.valor} value={estado.valor}>
                            {estado.nome}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="outros" className="space-y-4 mt-4">
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="edit_anotacoes">Anotações</Label>
                    <Textarea id="edit_anotacoes" placeholder="Informações adicionais sobre o cliente" className="min-h-[150px]" />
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
              onClick={() => setDialogEditar(false)}
            >
              Cancelar
            </Button>
            <Button 
              type="button"
              onClick={() => {
                toast({
                  title: "Cliente atualizado",
                  description: `Os dados do cliente ${nome} foram atualizados com sucesso.`,
                  variant: "default",
                });
                setDialogEditar(false);
              }}
            >
              Salvar Alterações
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}