import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { useNotifications } from "@/hooks/use-notifications";
import { Button } from "./button";
import { ScrollArea } from "./scroll-area";
import { Sheet, SheetContent, SheetTrigger } from "./sheet";
import { NotificationPanel } from "./notification-panel";
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  BanknoteIcon, 
  FileText, 
  Calendar, 
  PieChart,
  FileBarChart,
  Settings,
  UserCog,
  Bell,
  Search,
  Menu,
  X, 
  LogOut,
  ClipboardList,
  CircleDollarSign,
  MessageCircle,
  BookOpen,
  GitBranchPlus,
  MessagesSquare,
  Bell
} from "lucide-react";

interface SidebarLinkProps {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
}

const SidebarLink = ({ href, icon, children, active, onClick }: SidebarLinkProps) => {
  return (
    <Link href={href}>
      <div
        className={cn(
          "flex items-center px-4 py-3 hover:bg-background rounded-r-lg font-medium transition-colors cursor-pointer",
          active ? "bg-accent text-accent-foreground" : "text-foreground"
        )}
        onClick={onClick}
      >
        <div className="w-5 text-center mr-3">{icon}</div>
        <span>{children}</span>
      </div>
    </Link>
  );
};

function MobileSidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();
  const { state } = useNotifications();

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  // Close the sidebar when changing routes on mobile
  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  return (
    <>
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 inset-x-0 bg-secondary z-30 border-b border-background/30">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-3">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setIsOpen(true)}
              className="text-muted-foreground"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <img 
              src="/advsmart-logo-new.png" 
              alt="ADVSMART IA" 
              className="h-8" 
            />
          </div>
          <div className="flex items-center space-x-2">
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative text-muted-foreground hover:text-foreground"
                  aria-label="Notificações"
                >
                  <Bell className="h-5 w-5" />
                  {state.unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {state.unreadCount > 9 ? '9+' : state.unreadCount}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="p-0 w-full sm:max-w-md">
                <NotificationPanel />
              </SheetContent>
            </Sheet>
            
            <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent">
              <span className="text-sm font-semibold">
                {user?.nome_completo ? user.nome_completo.charAt(0) : "U"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 md:hidden w-72 bg-secondary shadow-xl transition-transform duration-300 ease-in-out",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex items-center justify-between p-4 border-b border-background/30">
          <div className="flex justify-center w-full mr-4">
            <img 
              src="/advsmart-logo-new.png" 
              alt="ADVSMART IA" 
              className="h-[45px]" 
            />
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setIsOpen(false)}
            className="text-muted-foreground"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <ScrollArea className="h-[calc(100%-8rem)] sidebar-scrollbar">
          <nav className="flex-1 py-2">
            <ul className="space-y-1 px-2">
              <li>
                <SidebarLink 
                  href="/" 
                  icon={<LayoutDashboard className="h-5 w-5" />} 
                  active={location === "/" || location === "/dashboard"}
                >
                  Dashboard Financeiro
                </SidebarLink>
              </li>
              <li>
                <SidebarLink 
                  href="/clientes" 
                  icon={<Users className="h-5 w-5" />} 
                  active={location.startsWith("/clientes")}
                >
                  Clientes
                </SidebarLink>
              </li>
              <li>
                <SidebarLink 
                  href="/processos" 
                  icon={<Briefcase className="h-5 w-5" />} 
                  active={location.startsWith("/processos") && !location.startsWith("/gestao-processos")}
                >
                  Processos
                </SidebarLink>
              </li>
              <li>
                <SidebarLink 
                  href="/gestao-processos" 
                  icon={<ClipboardList className="h-5 w-5" />} 
                  active={location.startsWith("/gestao-processos")}
                >
                  Gestão de Processos
                </SidebarLink>
              </li>
              <li>
                <SidebarLink 
                  href="/financeiro" 
                  icon={<BanknoteIcon className="h-5 w-5" />} 
                  active={location.startsWith("/financeiro") && location !== "/cobrancas"}
                >
                  Financeiro
                </SidebarLink>
              </li>
              <li>
                <SidebarLink 
                  href="/cobrancas" 
                  icon={<CircleDollarSign className="h-5 w-5" />} 
                  active={location === "/cobrancas"}
                >
                  Cobranças
                </SidebarLink>
              </li>
              <li>
                <SidebarLink 
                  href="/documentos" 
                  icon={<FileText className="h-5 w-5" />} 
                  active={location.startsWith("/documentos")}
                >
                  Documentos
                </SidebarLink>
              </li>
              <li>
                <SidebarLink 
                  href="/agenda" 
                  icon={<Calendar className="h-5 w-5" />} 
                  active={location.startsWith("/agenda")}
                >
                  Agenda
                </SidebarLink>
              </li>
              <li>
                <SidebarLink 
                  href="/relatorios" 
                  icon={<PieChart className="h-5 w-5" />} 
                  active={location === "/relatorios"}
                >
                  Relatórios
                </SidebarLink>
              </li>
              <li>
                <SidebarLink 
                  href="/relatorios-financeiros" 
                  icon={<FileBarChart className="h-5 w-5" />} 
                  active={location === "/relatorios-financeiros"}
                >
                  Análise Financeira
                </SidebarLink>
              </li>
              <li>
                <SidebarLink 
                  href="/assistente-ia" 
                  icon={<MessageCircle className="h-5 w-5" />} 
                  active={location === "/assistente-ia"}
                >
                  Assistente Jurídico IA
                </SidebarLink>
              </li>
              <li>
                <SidebarLink 
                  href="/recursos-legais" 
                  icon={<BookOpen className="h-5 w-5" />} 
                  active={location.startsWith("/recursos-legais")}
                >
                  Recursos Legais
                </SidebarLink>
              </li>
              <li>
                <SidebarLink 
                  href="/comunicacao" 
                  icon={<MessagesSquare className="h-5 w-5" />} 
                  active={location.startsWith("/comunicacao")}
                >
                  Comunicação Interna
                </SidebarLink>
              </li>
              
              <li className="mt-6 px-4">
                <h3 className="text-xs uppercase font-semibold text-muted-foreground tracking-wider">
                  Configurações
                </h3>
              </li>
              
              <li>
                <SidebarLink 
                  href="/configuracoes" 
                  icon={<Settings className="h-5 w-5" />} 
                  active={location === "/configuracoes"}
                >
                  Preferências
                </SidebarLink>
              </li>
              
              <li>
                <SidebarLink 
                  href="/usuarios" 
                  icon={<UserCog className="h-5 w-5" />} 
                  active={location === "/usuarios"}
                >
                  Usuários
                </SidebarLink>
              </li>
            </ul>
          </nav>
        </ScrollArea>

        <div className="p-4 border-t border-background/30">
          <div className="flex items-center">
            <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center text-accent">
              <span className="text-lg font-semibold">
                {user?.nome_completo ? user.nome_completo.charAt(0) : "U"}
              </span>
            </div>
            <div className="ml-3 flex-1">
              <p className="font-medium">{user?.nome_completo || "Usuário"}</p>
              <p className="text-xs text-muted-foreground">{user?.papel || "Advogado"}</p>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleLogout}
              className="text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

export function SidebarWithNotifications() {
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();
  const { state } = useNotifications();

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <>
      <MobileSidebar />
      
      <aside className="hidden md:flex md:w-64 lg:w-72 flex-col bg-secondary shadow-xl z-10 h-screen">
        <div className="flex justify-center p-4 border-b border-background/30">
          <img 
            src="/advsmart-logo-new.png" 
            alt="ADVSMART IA" 
            className="h-[45px]" 
          />
        </div>
        
        <ScrollArea className="flex-1 sidebar-scrollbar">
          <nav className="flex-1 py-2">
            <ul className="space-y-1 px-2">
              <li>
                <SidebarLink 
                  href="/" 
                  icon={<LayoutDashboard className="h-5 w-5" />} 
                  active={location === "/" || location === "/dashboard"}
                >
                  Dashboard Financeiro
                </SidebarLink>
              </li>
              <li>
                <SidebarLink 
                  href="/clientes" 
                  icon={<Users className="h-5 w-5" />} 
                  active={location.startsWith("/clientes")}
                >
                  Clientes
                </SidebarLink>
              </li>
              <li>
                <SidebarLink 
                  href="/processos" 
                  icon={<Briefcase className="h-5 w-5" />} 
                  active={location.startsWith("/processos") && !location.startsWith("/gestao-processos")}
                >
                  Processos
                </SidebarLink>
              </li>
              <li>
                <SidebarLink 
                  href="/gestao-processos" 
                  icon={<ClipboardList className="h-5 w-5" />} 
                  active={location.startsWith("/gestao-processos")}
                >
                  Gestão de Processos
                </SidebarLink>
              </li>
              <li>
                <SidebarLink 
                  href="/financeiro" 
                  icon={<BanknoteIcon className="h-5 w-5" />} 
                  active={location.startsWith("/financeiro") && location !== "/cobrancas"}
                >
                  Financeiro
                </SidebarLink>
              </li>
              <li>
                <SidebarLink 
                  href="/cobrancas" 
                  icon={<CircleDollarSign className="h-5 w-5" />} 
                  active={location === "/cobrancas"}
                >
                  Cobranças
                </SidebarLink>
              </li>
              <li>
                <SidebarLink 
                  href="/documentos" 
                  icon={<FileText className="h-5 w-5" />} 
                  active={location.startsWith("/documentos")}
                >
                  Documentos
                </SidebarLink>
              </li>
              <li>
                <SidebarLink 
                  href="/agenda" 
                  icon={<Calendar className="h-5 w-5" />} 
                  active={location.startsWith("/agenda")}
                >
                  Agenda
                </SidebarLink>
              </li>
              <li>
                <SidebarLink 
                  href="/relatorios" 
                  icon={<PieChart className="h-5 w-5" />} 
                  active={location === "/relatorios"}
                >
                  Relatórios
                </SidebarLink>
              </li>
              <li>
                <SidebarLink 
                  href="/relatorios-financeiros" 
                  icon={<FileBarChart className="h-5 w-5" />} 
                  active={location === "/relatorios-financeiros"}
                >
                  Análise Financeira
                </SidebarLink>
              </li>
              <li>
                <SidebarLink 
                  href="/assistente-ia" 
                  icon={<MessageCircle className="h-5 w-5" />} 
                  active={location === "/assistente-ia"}
                >
                  Assistente Jurídico IA
                </SidebarLink>
              </li>
              <li>
                <SidebarLink 
                  href="/recursos-legais" 
                  icon={<BookOpen className="h-5 w-5" />} 
                  active={location.startsWith("/recursos-legais")}
                >
                  Recursos Legais
                </SidebarLink>
              </li>
              <li>
                <SidebarLink 
                  href="/comunicacao" 
                  icon={<MessagesSquare className="h-5 w-5" />} 
                  active={location.startsWith("/comunicacao")}
                >
                  Comunicação Interna
                </SidebarLink>
              </li>
              
              <li className="mt-6 px-4">
                <h3 className="text-xs uppercase font-semibold text-muted-foreground tracking-wider">
                  Configurações
                </h3>
              </li>
              
              <li>
                <SidebarLink 
                  href="/configuracoes" 
                  icon={<Settings className="h-5 w-5" />} 
                  active={location === "/configuracoes"}
                >
                  Preferências
                </SidebarLink>
              </li>
              
              <li>
                <SidebarLink 
                  href="/usuarios" 
                  icon={<UserCog className="h-5 w-5" />} 
                  active={location === "/usuarios"}
                >
                  Usuários
                </SidebarLink>
              </li>
            </ul>
          </nav>
        </ScrollArea>
        
        <div className="p-4 border-t border-background/30">
          <div className="flex items-center">
            <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center text-accent">
              <span className="text-lg font-semibold">
                {user?.nome_completo ? user.nome_completo.charAt(0) : "U"}
              </span>
            </div>
            <div className="ml-3 flex-1">
              <p className="font-medium">{user?.nome_completo || "Usuário"}</p>
              <p className="text-xs text-muted-foreground">{user?.papel || "Advogado"}</p>
            </div>
            
            {/* Botão de Notificações */}
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative text-muted-foreground hover:text-foreground mr-1"
                  aria-label="Notificações"
                >
                  <Bell className="h-5 w-5" />
                  {state.unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {state.unreadCount > 9 ? '9+' : state.unreadCount}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="p-0 w-full sm:max-w-md">
                <NotificationPanel />
              </SheetContent>
            </Sheet>
            
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleLogout}
              className="text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </aside>
    </>
  );
}