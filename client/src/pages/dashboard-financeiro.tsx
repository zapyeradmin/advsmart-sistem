import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/ui/sidebar";
import { BanknoteIcon, Download, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FinancialDashboard } from "@/components/ui/financial-dashboard";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";

export default function DashboardFinanceiroPage() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  
  const { data: kpisData, isLoading: loadingKPIs } = useQuery({
    queryKey: ['/api/financeiro/kpis'],
    queryFn: async () => {
      const res = await fetch('/api/financeiro/kpis');
      if (!res.ok) throw new Error('Erro ao carregar KPIs financeiros');
      return res.json();
    }
  });
  
  const { data: distribuicaoData, isLoading: loadingDistribuicao } = useQuery({
    queryKey: ['/api/financeiro/distribuicao-especies'],
    queryFn: async () => {
      const res = await fetch('/api/financeiro/distribuicao-especies');
      if (!res.ok) throw new Error('Erro ao carregar distribuição financeira');
      return res.json();
    }
  });
  
  const { data: eficienciaData, isLoading: loadingEficiencia } = useQuery({
    queryKey: ['/api/financeiro/eficiencia-especialidade'],
    queryFn: async () => {
      const res = await fetch('/api/financeiro/eficiencia-especialidade');
      if (!res.ok) throw new Error('Erro ao carregar análise de eficiência');
      return res.json();
    }
  });
  
  const { data: metricasData, isLoading: loadingMetricas } = useQuery({
    queryKey: ['/api/financeiro/metricas-comparativas'],
    queryFn: async () => {
      const res = await fetch('/api/financeiro/metricas-comparativas');
      if (!res.ok) throw new Error('Erro ao carregar métricas comparativas');
      return res.json();
    }
  });
  
  const { data: custoBeneficioData, isLoading: loadingCustoBeneficio } = useQuery({
    queryKey: ['/api/financeiro/analise-custo-beneficio'],
    queryFn: async () => {
      const res = await fetch('/api/financeiro/analise-custo-beneficio');
      if (!res.ok) throw new Error('Erro ao carregar análise de custo-benefício');
      return res.json();
    }
  });
  
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto pt-0 md:pt-0 pb-10 px-4 md:px-6">
        {/* Header */}
        <header className="sticky top-0 z-20 backdrop-blur-md bg-background/95 pt-16 md:pt-6 pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-sans font-bold flex items-center gap-2">
                <BanknoteIcon className="h-7 w-7 text-accent" />
                Dashboard Financeiro 
              </h1>
              <p className="text-muted-foreground">
                Análise avançada de desempenho financeiro com KPIs, distribuição por área e previsões
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                <span>Exportar Relatório</span>
              </Button>
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                <span>Nova Transação</span>
              </Button>
            </div>
          </div>
        </header>
        
        {/* Dashboard Content */}
        <div className="mt-6">
          {loadingKPIs || loadingDistribuicao || loadingEficiencia ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Skeleton className="h-[120px] w-full" />
                <Skeleton className="h-[120px] w-full" />
                <Skeleton className="h-[120px] w-full" />
                <Skeleton className="h-[120px] w-full" />
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <Skeleton className="h-[300px] w-full lg:col-span-1" />
                <Skeleton className="h-[300px] w-full lg:col-span-2" />
              </div>
            </div>
          ) : (
            <FinancialDashboard />
          )}
        </div>
      </main>
    </div>
  );
}