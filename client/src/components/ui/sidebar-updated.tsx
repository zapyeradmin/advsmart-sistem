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
        <div className="flex items-center gap-3">
          {icon}
          <span>{children}</span>
        </div>
      </div>
    </Link>
  );
};

export function SidebarWithNotifications() {
  const [location, setLocation] = useLocation();
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const { user, logoutMutation } = useAuth();
  const { unreadCount, togglePanel, isNotificationPanelOpen } = useNotifications();
  
  if (!user) return null;  
 
  return (
    <>
      {/* Mobile menu */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-14 flex items-center justify-between px-4 bg-card z-30 border-b">
        <div className="flex items-center">
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" onClick={() => setShowMobileMenu(true)}>
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <div className="ml-3 font-bold">ADVSMART IA</div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={togglePanel}
            className="relative"
          >
            <Bell className="h-5 w-5 text-muted-foreground" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] flex items-center justify-center text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Button>
          
          <Button 
            variant="ghost" 
            size="icon"
            className="rounded-full border"
          >
            <img 
              src={user.foto || "https://ui-avatars.com/api/?name=" + user.username}
              alt={user.username}
              className="w-8 h-8 rounded-full"
            />
          </Button>
        </div>
      </div>
      
      <Sheet open={showMobileMenu} onOpenChange={setShowMobileMenu}>
        <SheetContent side="left" className="p-0 w-72 h-full">
          <div className="flex items-center justify-between p-4 border-b">
            <div className="font-bold">ADVSMART IA</div>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setShowMobileMenu(false)}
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
                    onClick={() => setShowMobileMenu(false)}
                  >
                    Dashboard Financeiro
                  </SidebarLink>
                </li>
                <li>
                  <SidebarLink 
                    href="/clientes" 
                    icon={<Users className="h-5 w-5" />} 
                    active={location.startsWith("/clientes")}
                    onClick={() => setShowMobileMenu(false)}
                  >
                    Clientes
                  </SidebarLink>
                </li>
                <li>
                  <SidebarLink 
                    href="/processos" 
                    icon={<Briefcase className="h-5 w-5" />} 
                    active={location.startsWith("/processos") && !location.startsWith("/gestao-processos")}
                    onClick={() => setShowMobileMenu(false)}
                  >
                    Processos
                  </SidebarLink>
                </li>
                <li>
                  <SidebarLink 
                    href="/gestao-processos" 
                    icon={<ClipboardList className="h-5 w-5" />} 
                    active={location.startsWith("/gestao-processos")}
                    onClick={() => setShowMobileMenu(false)}
                  >
                    Gestão de Processos
                  </SidebarLink>
                </li>
                <li>
                  <SidebarLink 
                    href="/financeiro" 
                    icon={<BanknoteIcon className="h-5 w-5" />} 
                    active={location.startsWith("/financeiro") && location !== "/cobrancas"}
                    onClick={() => setShowMobileMenu(false)}
                  >
                    Financeiro
                  </SidebarLink>
                </li>
                
                <li>
                  <SidebarLink 
                    href="/cobrancas" 
                    icon={<CircleDollarSign className="h-5 w-5" />} 
                    active={location === "/cobrancas"}
                    onClick={() => setShowMobileMenu(false)}
                  >
                    Cobranças
                  </SidebarLink>
                </li>

                <li>
                  <SidebarLink 
                    href="/relatorios" 
                    icon={<PieChart className="h-5 w-5" />} 
                    active={location === "/relatorios"}
                    onClick={() => setShowMobileMenu(false)}
                  >
                    Relatórios
                  </SidebarLink>
                </li>
                
                <li>
                  <SidebarLink 
                    href="/relatorios-financeiros" 
                    icon={<FileBarChart className="h-5 w-5" />} 
                    active={location === "/relatorios-financeiros"}
                    onClick={() => setShowMobileMenu(false)}
                  >
                    Relatórios Financeiros
                  </SidebarLink>
                </li>
                
                <li>
                  <SidebarLink 
                    href="/agenda" 
                    icon={<Calendar className="h-5 w-5" />} 
                    active={location === "/agenda"}
                    onClick={() => setShowMobileMenu(false)}
                  >
                    Agenda
                  </SidebarLink>
                </li>
                
                <li>
                  <SidebarLink 
                    href="/documentos" 
                    icon={<FileText className="h-5 w-5" />} 
                    active={location === "/documentos"}
                    onClick={() => setShowMobileMenu(false)}
                  >
                    Documentos
                  </SidebarLink>
                </li>

                <li>
                  <SidebarLink 
                    href="/assistente-ia" 
                    icon={<MessageCircle className="h-5 w-5" />} 
                    active={location === "/assistente-ia"}
                    onClick={() => setShowMobileMenu(false)}
                  >
                    Assistente Jurídico IA
                  </SidebarLink>
                </li>
                <li>
                  <SidebarLink 
                    href="/recursos-legais" 
                    icon={<BookOpen className="h-5 w-5" />} 
                    active={location.startsWith("/recursos-legais")}
                    onClick={() => setShowMobileMenu(false)}
                  >
                    Recursos Legais
                  </SidebarLink>
                </li>
                <li>
                  <SidebarLink 
                    href="/comunicacao" 
                    icon={<MessagesSquare className="h-5 w-5" />} 
                    active={location.startsWith("/comunicacao")}
                    onClick={() => setShowMobileMenu(false)}
                  >
                    Comunicação Interna
                  </SidebarLink>
                </li>
                
                <li>
                  <SidebarLink 
                    href="/notificacoes" 
                    icon={<Bell className="h-5 w-5" />} 
                    active={location === "/notificacoes"}
                    onClick={() => setShowMobileMenu(false)}
                  >
                    Central de Notificações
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
                    onClick={() => setShowMobileMenu(false)}
                  >
                    Preferências
                  </SidebarLink>
                </li>
                
                <li>
                  <SidebarLink 
                    href="/usuarios" 
                    icon={<UserCog className="h-5 w-5" />} 
                    active={location === "/usuarios"}
                    onClick={() => setShowMobileMenu(false)}
                  >
                    Usuários
                  </SidebarLink>
                </li>
              </ul>
            </nav>
          </ScrollArea>
                        
          {/* Mobile Footer */}
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center">
                  <img 
                    src={user.foto || "https://ui-avatars.com/api/?name=" + user.username}
                    alt={user.username}
                    className="w-8 h-8 rounded-full"
                  />
                </div>
                <div className="ml-2">
                  <p className="text-sm font-medium">{user.username}</p>
                  <p className="text-xs text-muted-foreground">Administrador</p>
                </div>
              </div>
              
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => logoutMutation.mutate()}
                className="text-muted-foreground"
              >
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
      
      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:w-60 lg:flex-col lg:fixed lg:inset-y-0 z-10">
        <div className="flex-1 flex flex-col min-h-0 bg-card border-r">
          <div className="flex items-center h-14 border-b px-4">
            <div className="flex-1 font-bold">ADVSMART IA</div>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={togglePanel}
              className="relative"
            >
              <Bell className="h-5 w-5 text-muted-foreground" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] flex items-center justify-center text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Button>
          </div>
          
          <ScrollArea className="h-full sidebar-scrollbar">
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
                    active={location.startsWith("/financeiro") && location !== "/financeiro/cobrancas"}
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
                    Relatórios Financeiros
                  </SidebarLink>
                </li>
                
                <li>
                  <SidebarLink 
                    href="/agenda" 
                    icon={<Calendar className="h-5 w-5" />} 
                    active={location === "/agenda"}
                  >
                    Agenda
                  </SidebarLink>
                </li>
                
                <li>
                  <SidebarLink 
                    href="/documentos" 
                    icon={<FileText className="h-5 w-5" />} 
                    active={location === "/documentos"}
                  >
                    Documentos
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
                
                <li>
                  <SidebarLink 
                    href="/notificacoes" 
                    icon={<Bell className="h-5 w-5" />} 
                    active={location === "/notificacoes"}
                  >
                    Central de Notificações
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
          
          {/* Desktop Footer */}
          <div className="p-4 border-t">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center">
                  <img 
                    src={user.foto || "https://ui-avatars.com/api/?name=" + user.username}
                    alt={user.username}
                    className="w-8 h-8 rounded-full"
                  />
                </div>
                <div className="ml-2">
                  <p className="text-sm font-medium">{user.username}</p>
                  <p className="text-xs text-muted-foreground">Administrador</p>
                </div>
              </div>
              
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => logoutMutation.mutate()}
                className="text-muted-foreground"
              >
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Notification panel overlay */}
      {isNotificationPanelOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-40 lg:ml-60" 
          onClick={togglePanel}
        />
      )}
      
      {/* Notification panel */}
      <NotificationPanel />
    </>
  );
}