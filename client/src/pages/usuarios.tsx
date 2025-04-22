import React, { useState } from "react";
import { Sidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Users as UsersIcon,
  UserPlus,
  Search,
  Filter,
  Edit,
  Trash2,
  ChevronDown,
  KeyRound,
  Shield,
  UserCog,
  ShieldCheck,
  Eye,
  EyeOff,
  Check,
  X,
  MoreHorizontal,
  ChevronUp,
  User,
  UserCircle
} from "lucide-react";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

// Tipos
type CargoTipo = "administrador" | "advogado" | "assistente" | "financeiro" | "estagiario" | "parceiro_advogado" | "captador";
type StatusUsuario = "ativo" | "inativo" | "suspenso" | "pendente";

interface Usuario {
  id: number;
  nome: string;
  email: string;
  cargo: CargoTipo;
  status: StatusUsuario;
  dataRegistro: string;
  ultimoAcesso: string | null;
  avatar?: string;
}

// Usuários de exemplo para demonstração
const usuariosExemplo: Usuario[] = [
  {
    id: 1,
    nome: "Admin",
    email: "admin@advocacia.com",
    cargo: "administrador",
    status: "ativo",
    dataRegistro: "2023-01-15",
    ultimoAcesso: "2023-04-22T10:35:00",
    avatar: ""
  },
  {
    id: 2,
    nome: "Carlos Pereira",
    email: "carlos.pereira@advocacia.com",
    cargo: "advogado",
    status: "ativo",
    dataRegistro: "2023-02-10",
    ultimoAcesso: "2023-04-21T14:20:00",
    avatar: ""
  },
  {
    id: 3,
    nome: "Ana Silva",
    email: "ana.silva@advocacia.com",
    cargo: "advogado",
    status: "ativo",
    dataRegistro: "2023-03-05",
    ultimoAcesso: "2023-04-20T16:45:00",
    avatar: ""
  },
  {
    id: 4,
    nome: "Roberto Almeida",
    email: "roberto.almeida@advocacia.com",
    cargo: "financeiro",
    status: "ativo",
    dataRegistro: "2023-03-12",
    ultimoAcesso: "2023-04-22T09:15:00",
    avatar: ""
  },
  {
    id: 5,
    nome: "Maria Oliveira",
    email: "maria.oliveira@advocacia.com",
    cargo: "assistente",
    status: "ativo",
    dataRegistro: "2023-03-20",
    ultimoAcesso: "2023-04-21T11:30:00",
    avatar: ""
  },
  {
    id: 6,
    nome: "Pedro Santos",
    email: "pedro.santos@advocacia.com",
    cargo: "estagiario",
    status: "ativo",
    dataRegistro: "2023-04-01",
    ultimoAcesso: "2023-04-20T13:10:00",
    avatar: ""
  },
  {
    id: 7,
    nome: "Juliana Costa",
    email: "juliana.costa@advocacia.com",
    cargo: "assistente",
    status: "pendente",
    dataRegistro: "2023-04-15",
    ultimoAcesso: null,
    avatar: ""
  },
  {
    id: 8,
    nome: "Fernando Gomes",
    email: "fernando.gomes@advocacia.com",
    cargo: "advogado",
    status: "suspenso",
    dataRegistro: "2023-01-20",
    ultimoAcesso: "2023-03-15T10:45:00",
    avatar: ""
  },
  {
    id: 9,
    nome: "Lucas Ribeiro",
    email: "lucas.ribeiro@advocacia.com",
    cargo: "estagiario",
    status: "inativo",
    dataRegistro: "2023-02-05",
    ultimoAcesso: "2023-03-10T14:20:00",
    avatar: ""
  }
];

// Utilidades para formatação de dados
const formatarData = (dataString: string | null): string => {
  if (!dataString) return "Nunca";
  
  const data = new Date(dataString);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(data);
};

// Componente para mostrar o cargo com um estilo específico
const CargoBadge: React.FC<{ cargo: CargoTipo }> = ({ cargo }) => {
  let badgeClass = "";
  let label = "";

  switch (cargo) {
    case "administrador":
      badgeClass = "bg-purple-500/10 text-purple-500 border-purple-500/20";
      label = "Administrador";
      break;
    case "advogado":
      badgeClass = "bg-blue-500/10 text-blue-500 border-blue-500/20";
      label = "Advogado";
      break;
    case "assistente":
      badgeClass = "bg-amber-500/10 text-amber-500 border-amber-500/20";
      label = "Assistente";
      break;
    case "financeiro":
      badgeClass = "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
      label = "Financeiro";
      break;
    case "estagiario":
      badgeClass = "bg-sky-500/10 text-sky-500 border-sky-500/20";
      label = "Estagiário";
      break;
    case "parceiro_advogado":
      badgeClass = "bg-indigo-500/10 text-indigo-500 border-indigo-500/20";
      label = "Parceiro Advogado";
      break;
    case "captador":
      badgeClass = "bg-rose-500/10 text-rose-500 border-rose-500/20";
      label = "Captador";
      break;
  }

  return <Badge variant="outline" className={badgeClass}>{label}</Badge>;
};

// Componente para mostrar o status com um estilo específico
const StatusBadge: React.FC<{ status: StatusUsuario }> = ({ status }) => {
  let badgeClass = "";
  let label = "";

  switch (status) {
    case "ativo":
      badgeClass = "bg-green-500/10 text-green-500 border-green-500/20";
      label = "Ativo";
      break;
    case "inativo":
      badgeClass = "bg-gray-500/10 text-gray-500 border-gray-500/20";
      label = "Inativo";
      break;
    case "suspenso":
      badgeClass = "bg-red-500/10 text-red-500 border-red-500/20";
      label = "Suspenso";
      break;
    case "pendente":
      badgeClass = "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      label = "Pendente";
      break;
  }

  return <Badge variant="outline" className={badgeClass}>{label}</Badge>;
};

// Componente principal da página
const UsuariosPage: React.FC = () => {
  const [usuarios, setUsuarios] = useState<Usuario[]>(usuariosExemplo);
  const [filtro, setFiltro] = useState("");
  const [cargoFiltro, setCargoFiltro] = useState<string>("todos_cargos");
  const [statusFiltro, setStatusFiltro] = useState<string>("todos_status");
  const [ordenarPor, setOrdenarPor] = useState<string>("nome");
  const [ordem, setOrdem] = useState<"asc" | "desc">("asc");
  const [dialogNovoUsuario, setDialogNovoUsuario] = useState(false);
  const [dialogEditarUsuario, setDialogEditarUsuario] = useState(false);
  const [dialogRedefinirSenha, setDialogRedefinirSenha] = useState(false);
  const [dialogPermissoes, setDialogPermissoes] = useState(false);
  const [usuarioSelecionado, setUsuarioSelecionado] = useState<Usuario | null>(null);
  
  // Campos de senha com visualização
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarNovaSenha, setMostrarNovaSenha] = useState(false);
  
  // Formulários
  const [novoUsuario, setNovoUsuario] = useState({
    nome: "",
    email: "",
    cargo: "assistente" as CargoTipo,
    senha: "",
    confirmarSenha: ""
  });
  
  const [redefinirSenhaForm, setRedefinirSenhaForm] = useState({
    novaSenha: "",
    confirmarNovaSenha: ""
  });
  
  // Estado para permissões
  type Permissoes = {
    gerenciarUsuarios: boolean;
    gerenciarClientes: boolean;
    gerenciarProcessos: boolean;
    gerenciarFinanceiro: boolean;
    gerenciarDocumentos: boolean;
    visualizarRelatorios: boolean;
    acessoAgenda: boolean;
    configurarSistema: boolean;
  };
  
  const [permissoes, setPermissoes] = useState<Permissoes>({
    gerenciarUsuarios: false,
    gerenciarClientes: false,
    gerenciarProcessos: false,
    gerenciarFinanceiro: false,
    gerenciarDocumentos: false,
    visualizarRelatorios: false,
    acessoAgenda: false,
    configurarSistema: false
  });

  // Funções para filtrar e ordenar usuários
  const usuariosFiltrados = () => {
    let resultado = [...usuarios];
    
    // Filtro de texto
    if (filtro) {
      const textoFiltro = filtro.toLowerCase();
      resultado = resultado.filter(usuario => 
        usuario.nome.toLowerCase().includes(textoFiltro) ||
        usuario.email.toLowerCase().includes(textoFiltro)
      );
    }
    
    // Filtro de cargo
    if (cargoFiltro && cargoFiltro !== "todos_cargos") {
      resultado = resultado.filter(usuario => usuario.cargo === cargoFiltro as CargoTipo);
    }
    
    // Filtro de status
    if (statusFiltro && statusFiltro !== "todos_status") {
      resultado = resultado.filter(usuario => usuario.status === statusFiltro as StatusUsuario);
    }
    
    // Ordenação
    resultado.sort((a, b) => {
      let valorA, valorB;
      
      switch (ordenarPor) {
        case "nome":
          valorA = a.nome;
          valorB = b.nome;
          break;
        case "email":
          valorA = a.email;
          valorB = b.email;
          break;
        case "cargo":
          valorA = a.cargo;
          valorB = b.cargo;
          break;
        case "status":
          valorA = a.status;
          valorB = b.status;
          break;
        case "dataRegistro":
          valorA = a.dataRegistro;
          valorB = b.dataRegistro;
          break;
        case "ultimoAcesso":
          valorA = a.ultimoAcesso || "";
          valorB = b.ultimoAcesso || "";
          break;
        default:
          valorA = a.nome;
          valorB = b.nome;
      }
      
      // Ordenação ascendente ou descendente
      if (ordem === "asc") {
        return valorA > valorB ? 1 : -1;
      } else {
        return valorA < valorB ? 1 : -1;
      }
    });
    
    return resultado;
  };

  // Alternar ordem de ordenação
  const alternarOrdem = (campo: string) => {
    if (ordenarPor === campo) {
      setOrdem(ordem === "asc" ? "desc" : "asc");
    } else {
      setOrdenarPor(campo);
      setOrdem("asc");
    }
  };

  // Renderizar seta de ordenação
  const renderizarSetaOrdenacao = (campo: string) => {
    if (ordenarPor !== campo) return null;
    
    return ordem === "asc" 
      ? <ChevronUp className="h-4 w-4 ml-1" /> 
      : <ChevronDown className="h-4 w-4 ml-1" />;
  };

  // Manipular envio do formulário de novo usuário
  const handleSubmitNovoUsuario = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Aqui você adicionaria a lógica para salvar o novo usuário
    // Simulando adição na lista local:
    const novoId = Math.max(...usuarios.map(u => u.id)) + 1;
    const hoje = new Date().toISOString().split("T")[0];
    
    setUsuarios([
      ...usuarios,
      {
        id: novoId,
        nome: novoUsuario.nome,
        email: novoUsuario.email,
        cargo: novoUsuario.cargo,
        status: "ativo",
        dataRegistro: hoje,
        ultimoAcesso: null
      }
    ]);
    
    // Limpar formulário e fechar dialog
    setNovoUsuario({
      nome: "",
      email: "",
      cargo: "assistente",
      senha: "",
      confirmarSenha: ""
    });
    setDialogNovoUsuario(false);
  };

  // Abrir dialog de edição com usuário selecionado
  const abrirDialogEdicao = (usuario: Usuario) => {
    setUsuarioSelecionado(usuario);
    setDialogEditarUsuario(true);
  };
  
  // Abrir dialog para redefinir senha
  const abrirDialogRedefinirSenha = (usuario: Usuario) => {
    setUsuarioSelecionado(usuario);
    setRedefinirSenhaForm({
      novaSenha: "",
      confirmarNovaSenha: ""
    });
    setDialogRedefinirSenha(true);
  };
  
  // Abrir dialog para gerenciar permissões
  const abrirDialogPermissoes = (usuario: Usuario) => {
    setUsuarioSelecionado(usuario);
    // Aqui em uma aplicação real você carregaria as permissões do usuário do backend
    // Simulando permissões padrão com base no cargo
    let permissoesIniciais = {
      gerenciarUsuarios: false,
      gerenciarClientes: false,
      gerenciarProcessos: false,
      gerenciarFinanceiro: false,
      gerenciarDocumentos: false,
      visualizarRelatorios: false,
      acessoAgenda: false,
      configurarSistema: false
    };
    
    if (usuario.cargo === "administrador") {
      // Administrador tem todas as permissões
      permissoesIniciais = {
        gerenciarUsuarios: true,
        gerenciarClientes: true,
        gerenciarProcessos: true,
        gerenciarFinanceiro: true,
        gerenciarDocumentos: true,
        visualizarRelatorios: true,
        acessoAgenda: true,
        configurarSistema: true
      };
    } else if (usuario.cargo === "advogado") {
      // Advogados têm algumas permissões específicas
      permissoesIniciais.gerenciarClientes = true;
      permissoesIniciais.gerenciarProcessos = true;
      permissoesIniciais.gerenciarDocumentos = true;
      permissoesIniciais.visualizarRelatorios = true;
      permissoesIniciais.acessoAgenda = true;
    } else if (usuario.cargo === "financeiro") {
      // Financeiro tem permissões financeiras
      permissoesIniciais.gerenciarFinanceiro = true;
      permissoesIniciais.visualizarRelatorios = true;
    }
    
    setPermissoes(permissoesIniciais);
    setDialogPermissoes(true);
  };
  
  // Salvar redefinição de senha
  const salvarRedefinicaoSenha = () => {
    if (redefinirSenhaForm.novaSenha !== redefinirSenhaForm.confirmarNovaSenha) {
      // Em uma aplicação real você mostraria um toast de erro aqui
      console.error("As senhas não coincidem");
      return;
    }
    
    if (redefinirSenhaForm.novaSenha.length < 6) {
      // Em uma aplicação real você mostraria um toast de erro aqui
      console.error("A senha deve ter pelo menos 6 caracteres");
      return;
    }
    
    // Aqui em uma aplicação real você enviaria a nova senha para o backend
    console.log(`Senha do usuário ${usuarioSelecionado?.nome} redefinida com sucesso`);
    
    // Limpar formulário e fechar dialog
    setRedefinirSenhaForm({
      novaSenha: "",
      confirmarNovaSenha: ""
    });
    setDialogRedefinirSenha(false);
  };
  
  // Salvar permissões
  const salvarPermissoes = () => {
    // Aqui em uma aplicação real você enviaria as permissões para o backend
    console.log(`Permissões do usuário ${usuarioSelecionado?.nome} atualizadas com sucesso`, permissoes);
    
    // Fechar dialog
    setDialogPermissoes(false);
  };

  // Simular alteração de status de um usuário
  const alterarStatusUsuario = (id: number, novoStatus: StatusUsuario) => {
    setUsuarios(
      usuarios.map(usuario => 
        usuario.id === id 
          ? { ...usuario, status: novoStatus } 
          : usuario
      )
    );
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
                <UsersIcon className="h-7 w-7 text-accent" />
                Usuários
              </h1>
              <p className="text-muted-foreground">Gerencie os usuários do sistema e suas permissões</p>
            </div>
            <div className="flex items-center gap-3">
              <Dialog open={dialogNovoUsuario} onOpenChange={setDialogNovoUsuario}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2">
                    <UserPlus className="h-4 w-4" />
                    <span>Novo Usuário</span>
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Adicionar novo usuário</DialogTitle>
                    <DialogDescription>
                      Preencha as informações para criar um novo usuário no sistema.
                    </DialogDescription>
                  </DialogHeader>
                  
                  <form onSubmit={handleSubmitNovoUsuario} className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <Label htmlFor="nome">Nome completo</Label>
                      <Input 
                        id="nome" 
                        value={novoUsuario.nome}
                        onChange={(e) => setNovoUsuario({...novoUsuario, nome: e.target.value})}
                        placeholder="Nome do usuário" 
                        required 
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input 
                        id="email" 
                        type="email"
                        value={novoUsuario.email}
                        onChange={(e) => setNovoUsuario({...novoUsuario, email: e.target.value})}
                        placeholder="email@exemplo.com" 
                        required 
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="cargo">Cargo</Label>
                      <Select 
                        value={novoUsuario.cargo}
                        onValueChange={(value) => setNovoUsuario({...novoUsuario, cargo: value as CargoTipo})}
                      >
                        <SelectTrigger id="cargo">
                          <SelectValue placeholder="Selecione um cargo" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="administrador">Administrador</SelectItem>
                          <SelectItem value="advogado">Advogado</SelectItem>
                          <SelectItem value="assistente">Assistente</SelectItem>
                          <SelectItem value="financeiro">Financeiro</SelectItem>
                          <SelectItem value="estagiario">Estagiário</SelectItem>
                          <SelectItem value="parceiro_advogado">Parceiro Advogado</SelectItem>
                          <SelectItem value="captador">Captador</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="senha">Senha</Label>
                      <div className="relative">
                        <Input 
                          id="senha" 
                          type={mostrarSenha ? "text" : "password"}
                          value={novoUsuario.senha}
                          onChange={(e) => setNovoUsuario({...novoUsuario, senha: e.target.value})}
                          placeholder="Digite a senha" 
                          required 
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground"
                          onClick={() => setMostrarSenha(!mostrarSenha)}
                        >
                          {mostrarSenha ? 
                            <EyeOff className="h-4 w-4" /> : 
                            <Eye className="h-4 w-4" />
                          }
                        </button>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="confirmarSenha">Confirmar senha</Label>
                      <Input 
                        id="confirmarSenha" 
                        type="password"
                        value={novoUsuario.confirmarSenha}
                        onChange={(e) => setNovoUsuario({...novoUsuario, confirmarSenha: e.target.value})}
                        placeholder="Confirme a senha" 
                        required 
                      />
                    </div>
                    
                    <DialogFooter className="mt-6">
                      <Button type="button" variant="outline" onClick={() => setDialogNovoUsuario(false)}>
                        Cancelar
                      </Button>
                      <Button type="submit">Criar usuário</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </header>
        
        {/* Ferramentas de filtragem */}
        <div className="mt-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Buscar usuários..." 
                className="pl-10"
                value={filtro}
                onChange={(e) => setFiltro(e.target.value)}
              />
            </div>
            
            <div className="flex flex-wrap gap-3">
              <Select
                value={cargoFiltro}
                onValueChange={setCargoFiltro}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filtrar por cargo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos_cargos">Todos os cargos</SelectItem>
                  <SelectItem value="administrador">Administrador</SelectItem>
                  <SelectItem value="advogado">Advogado</SelectItem>
                  <SelectItem value="assistente">Assistente</SelectItem>
                  <SelectItem value="financeiro">Financeiro</SelectItem>
                  <SelectItem value="estagiario">Estagiário</SelectItem>
                  <SelectItem value="parceiro_advogado">Parceiro Advogado</SelectItem>
                  <SelectItem value="captador">Captador</SelectItem>
                </SelectContent>
              </Select>
              
              <Select
                value={statusFiltro}
                onValueChange={setStatusFiltro}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filtrar por status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos_status">Todos os status</SelectItem>
                  <SelectItem value="ativo">Ativo</SelectItem>
                  <SelectItem value="inativo">Inativo</SelectItem>
                  <SelectItem value="suspenso">Suspenso</SelectItem>
                  <SelectItem value="pendente">Pendente</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        
        {/* Tabela de usuários */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[250px]">
                    <button 
                      onClick={() => alternarOrdem("nome")}
                      className="flex items-center font-medium text-left"
                    >
                      Nome {renderizarSetaOrdenacao("nome")}
                    </button>
                  </TableHead>
                  <TableHead>
                    <button 
                      onClick={() => alternarOrdem("email")}
                      className="flex items-center font-medium text-left"
                    >
                      Email {renderizarSetaOrdenacao("email")}
                    </button>
                  </TableHead>
                  <TableHead>
                    <button 
                      onClick={() => alternarOrdem("cargo")}
                      className="flex items-center font-medium text-left"
                    >
                      Cargo {renderizarSetaOrdenacao("cargo")}
                    </button>
                  </TableHead>
                  <TableHead>
                    <button 
                      onClick={() => alternarOrdem("status")}
                      className="flex items-center font-medium text-left"
                    >
                      Status {renderizarSetaOrdenacao("status")}
                    </button>
                  </TableHead>
                  <TableHead>
                    <button 
                      onClick={() => alternarOrdem("dataRegistro")}
                      className="flex items-center font-medium text-left"
                    >
                      Cadastro {renderizarSetaOrdenacao("dataRegistro")}
                    </button>
                  </TableHead>
                  <TableHead>
                    <button 
                      onClick={() => alternarOrdem("ultimoAcesso")}
                      className="flex items-center font-medium text-left"
                    >
                      Último acesso {renderizarSetaOrdenacao("ultimoAcesso")}
                    </button>
                  </TableHead>
                  <TableHead className="w-[80px]">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usuariosFiltrados().map((usuario) => (
                  <TableRow key={usuario.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center">
                        <div className="h-8 w-8 rounded-full bg-secondary text-foreground flex items-center justify-center mr-2 text-sm font-semibold">
                          {usuario.nome.charAt(0)}
                        </div>
                        {usuario.nome}
                      </div>
                    </TableCell>
                    <TableCell>{usuario.email}</TableCell>
                    <TableCell>
                      <CargoBadge cargo={usuario.cargo} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={usuario.status} />
                    </TableCell>
                    <TableCell>{formatarData(usuario.dataRegistro)}</TableCell>
                    <TableCell>{formatarData(usuario.ultimoAcesso)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Ações</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => abrirDialogEdicao(usuario)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => abrirDialogRedefinirSenha(usuario)}>
                            <KeyRound className="h-4 w-4 mr-2" />
                            Redefinir senha
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => abrirDialogPermissoes(usuario)}>
                            <Shield className="h-4 w-4 mr-2" />
                            Permissões
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          
                          {usuario.status === "ativo" ? (
                            <>
                              <DropdownMenuItem onClick={() => alterarStatusUsuario(usuario.id, "suspenso")}>
                                <X className="h-4 w-4 mr-2 text-amber-500" />
                                Suspender acesso
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => alterarStatusUsuario(usuario.id, "inativo")}>
                                <X className="h-4 w-4 mr-2 text-red-500" />
                                Desativar conta
                              </DropdownMenuItem>
                            </>
                          ) : (
                            <DropdownMenuItem onClick={() => alterarStatusUsuario(usuario.id, "ativo")}>
                              <Check className="h-4 w-4 mr-2 text-green-500" />
                              Ativar conta
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                
                {usuariosFiltrados().length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">
                      Nenhum usuário encontrado com os filtros selecionados.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
          <CardFooter className="flex items-center justify-between p-4 pt-2">
            <div className="text-sm text-muted-foreground">
              Mostrando {usuariosFiltrados().length} de {usuarios.length} usuários
            </div>
          </CardFooter>
        </Card>
      </main>

      {/* Dialog para editar usuário */}
      <Dialog open={dialogEditarUsuario} onOpenChange={setDialogEditarUsuario}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar usuário</DialogTitle>
            <DialogDescription>
              Edite as informações do usuário selecionado.
            </DialogDescription>
          </DialogHeader>
          
          {usuarioSelecionado && (
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="nome-edit">Nome completo</Label>
                <Input 
                  id="nome-edit" 
                  defaultValue={usuarioSelecionado.nome}
                  placeholder="Nome do usuário" 
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email-edit">Email</Label>
                <Input 
                  id="email-edit" 
                  type="email"
                  defaultValue={usuarioSelecionado.email}
                  placeholder="email@exemplo.com" 
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="cargo-edit">Cargo</Label>
                <Select defaultValue={usuarioSelecionado.cargo}>
                  <SelectTrigger id="cargo-edit">
                    <SelectValue placeholder="Selecione um cargo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="administrador">Administrador</SelectItem>
                    <SelectItem value="advogado">Advogado</SelectItem>
                    <SelectItem value="assistente">Assistente</SelectItem>
                    <SelectItem value="financeiro">Financeiro</SelectItem>
                    <SelectItem value="estagiario">Estagiário</SelectItem>
                    <SelectItem value="parceiro_advogado">Parceiro Advogado</SelectItem>
                    <SelectItem value="captador">Captador</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="status-edit">Status</Label>
                <Select defaultValue={usuarioSelecionado.status}>
                  <SelectTrigger id="status-edit">
                    <SelectValue placeholder="Selecione um status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ativo">Ativo</SelectItem>
                    <SelectItem value="inativo">Inativo</SelectItem>
                    <SelectItem value="suspenso">Suspenso</SelectItem>
                    <SelectItem value="pendente">Pendente</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <DialogFooter className="mt-6">
                <Button type="button" variant="outline" onClick={() => setDialogEditarUsuario(false)}>
                  Cancelar
                </Button>
                <Button onClick={() => setDialogEditarUsuario(false)}>
                  Salvar alterações
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
      
      {/* Dialog para redefinir senha */}
      <Dialog open={dialogRedefinirSenha} onOpenChange={setDialogRedefinirSenha}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Redefinir senha</DialogTitle>
            <DialogDescription>
              {usuarioSelecionado && `Defina uma nova senha para ${usuarioSelecionado.nome}.`}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="novaSenha">Nova senha</Label>
              <div className="relative">
                <Input 
                  id="novaSenha" 
                  type={mostrarNovaSenha ? "text" : "password"}
                  value={redefinirSenhaForm.novaSenha}
                  onChange={(e) => setRedefinirSenhaForm({...redefinirSenhaForm, novaSenha: e.target.value})}
                  placeholder="Digite a nova senha" 
                  required 
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground"
                  onClick={() => setMostrarNovaSenha(!mostrarNovaSenha)}
                >
                  {mostrarNovaSenha ? 
                    <EyeOff className="h-4 w-4" /> : 
                    <Eye className="h-4 w-4" />
                  }
                </button>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="confirmarNovaSenha">Confirmar nova senha</Label>
              <Input 
                id="confirmarNovaSenha" 
                type="password"
                value={redefinirSenhaForm.confirmarNovaSenha}
                onChange={(e) => setRedefinirSenhaForm({...redefinirSenhaForm, confirmarNovaSenha: e.target.value})}
                placeholder="Confirme a nova senha" 
                required 
              />
            </div>
            
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setDialogRedefinirSenha(false)}>
                Cancelar
              </Button>
              <Button onClick={salvarRedefinicaoSenha}>
                Redefinir senha
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Dialog para permissões */}
      <Dialog open={dialogPermissoes} onOpenChange={setDialogPermissoes}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Permissões de usuário</DialogTitle>
            <DialogDescription>
              {usuarioSelecionado && `Configure as permissões de acesso para ${usuarioSelecionado.nome}.`}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <div className="grid gap-3">
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="gerenciarUsuarios" 
                  checked={permissoes.gerenciarUsuarios}
                  onCheckedChange={(checked) => 
                    setPermissoes({...permissoes, gerenciarUsuarios: checked as boolean})
                  }
                />
                <Label htmlFor="gerenciarUsuarios">Gerenciar usuários</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="gerenciarClientes" 
                  checked={permissoes.gerenciarClientes}
                  onCheckedChange={(checked) => 
                    setPermissoes({...permissoes, gerenciarClientes: checked as boolean})
                  }
                />
                <Label htmlFor="gerenciarClientes">Gerenciar clientes</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="gerenciarProcessos" 
                  checked={permissoes.gerenciarProcessos}
                  onCheckedChange={(checked) => 
                    setPermissoes({...permissoes, gerenciarProcessos: checked as boolean})
                  }
                />
                <Label htmlFor="gerenciarProcessos">Gerenciar processos</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="gerenciarFinanceiro" 
                  checked={permissoes.gerenciarFinanceiro}
                  onCheckedChange={(checked) => 
                    setPermissoes({...permissoes, gerenciarFinanceiro: checked as boolean})
                  }
                />
                <Label htmlFor="gerenciarFinanceiro">Gerenciar financeiro</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="gerenciarDocumentos" 
                  checked={permissoes.gerenciarDocumentos}
                  onCheckedChange={(checked) => 
                    setPermissoes({...permissoes, gerenciarDocumentos: checked as boolean})
                  }
                />
                <Label htmlFor="gerenciarDocumentos">Gerenciar documentos</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="visualizarRelatorios" 
                  checked={permissoes.visualizarRelatorios}
                  onCheckedChange={(checked) => 
                    setPermissoes({...permissoes, visualizarRelatorios: checked as boolean})
                  }
                />
                <Label htmlFor="visualizarRelatorios">Visualizar relatórios</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="acessoAgenda" 
                  checked={permissoes.acessoAgenda}
                  onCheckedChange={(checked) => 
                    setPermissoes({...permissoes, acessoAgenda: checked as boolean})
                  }
                />
                <Label htmlFor="acessoAgenda">Acesso à agenda</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="configurarSistema" 
                  checked={permissoes.configurarSistema}
                  onCheckedChange={(checked) => 
                    setPermissoes({...permissoes, configurarSistema: checked as boolean})
                  }
                />
                <Label htmlFor="configurarSistema">Configurar sistema</Label>
              </div>
            </div>
            
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setDialogPermissoes(false)}>
                Cancelar
              </Button>
              <Button onClick={salvarPermissoes}>
                Salvar permissões
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UsuariosPage;