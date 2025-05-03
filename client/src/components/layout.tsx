import { ReactNode } from "react";
import { useAuth } from "@/hooks/use-auth";
import { SidebarWithNotifications } from "@/components/ui/sidebar-clean";
import { Loader2 } from "lucide-react";
import { useLocation } from "wouter";

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { user, isLoading } = useAuth();
  const [location, setLocation] = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-border" />
      </div>
    );
  }

  if (!user) {
    // Redirecionar para a página de login se não estiver autenticado
    setLocation("/auth");
    return null;
  }

  return (
    <div className="flex flex-col min-h-screen lg:flex-row">
      <SidebarWithNotifications />
      <main className="flex-1 overflow-y-auto pb-10 pt-2 lg:pt-0 w-full h-full md:ml-64 lg:ml-72">
        {children}
      </main>
    </div>
  );
}