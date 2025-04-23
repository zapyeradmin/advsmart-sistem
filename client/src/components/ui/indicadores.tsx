import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface IndicadorMudancaProps {
  nome: string;
  valor: string;
  percentual: number;
  direcao?: "up" | "down";
  indicador?: string;
  destaque?: boolean;
  negativo?: boolean;
}

export function IndicadorMudanca({ 
  nome, 
  valor, 
  percentual, 
  direcao, 
  indicador = "%", 
  destaque = false, 
  negativo = false 
}: IndicadorMudancaProps) {
  return (
    <div className={cn(
      "p-3 rounded-lg",
      destaque ? 'bg-accent/10' : 
      negativo ? 'bg-red-500/10' : 
      'bg-secondary'
    )}>
      <p className="text-xs text-muted-foreground">{nome}</p>
      <div className="flex items-center justify-between mt-1">
        <p className="font-medium">{valor}</p>
        <div className={cn(
          "flex items-center",
          negativo ? 'text-red-500' : 
          destaque ? 'text-accent' : 
          'text-muted-foreground'
        )}>
          {direcao === 'up' && <TrendingUp className="h-4 w-4 mr-1" />}
          {direcao === 'down' && <TrendingDown className="h-4 w-4 mr-1" />}
          <span>{percentual}{indicador}</span>
        </div>
      </div>
    </div>
  );
}

interface AreaDesempenhoCardProps {
  area: string;
  valor: number;
  processos: number;
  ticketMedio: number;
  crescimento: number;
  cor: string;
}

export function AreaDesempenhoCard({ 
  area, 
  valor, 
  processos, 
  ticketMedio, 
  crescimento, 
  cor 
}: AreaDesempenhoCardProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <div 
            className="h-8 w-8 rounded-full flex items-center justify-center" 
            style={{ backgroundColor: `${cor}20`, color: cor }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
              <path d="M16 6h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3"/>
              <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/>
            </svg>
          </div>
          <span className="text-lg font-medium ml-2">{area}</span>
        </div>
        <div className="rounded-full bg-secondary px-3 py-1 text-xs font-medium">
          {processos} processos
        </div>
      </div>
      
      <div className="space-y-1">
        <p className="text-3xl font-bold">
          {new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
          }).format(valor)}
        </p>
        <div className="flex items-center text-sm">
          <TrendingUp className="h-4 w-4 mr-1 text-emerald-500" />
          <span className="text-emerald-500">+{crescimento}% vs. ano anterior</span>
        </div>
      </div>
      
      <div className="pt-2 grid grid-cols-2 gap-2">
        <div className="p-2 rounded-md bg-secondary">
          <p className="text-xs text-muted-foreground">Ticket Médio</p>
          <p className="font-medium">
            {new Intl.NumberFormat('pt-BR', {
              style: 'currency',
              currency: 'BRL',
              minimumFractionDigits: 0,
              maximumFractionDigits: 0
            }).format(ticketMedio)}
          </p>
        </div>
        <div className="p-2 rounded-md bg-secondary">
          <p className="text-xs text-muted-foreground">Valor/Processo</p>
          <p className="font-medium">
            {new Intl.NumberFormat('pt-BR', {
              style: 'currency',
              currency: 'BRL',
              minimumFractionDigits: 0,
              maximumFractionDigits: 0
            }).format(valor / processos)}
          </p>
        </div>
      </div>
    </div>
  );
}

interface AreaRentabilidadeBarProps {
  area: string;
  receita: number;
  margem: number;
  cor: string;
}

export function AreaRentabilidadeBar({ 
  area, 
  receita, 
  margem, 
  cor 
}: AreaRentabilidadeBarProps) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: cor }}></div>
          <span className="font-medium">{area}</span>
        </div>
        <div className="flex items-center space-x-4">
          <span>
            {new Intl.NumberFormat('pt-BR', {
              style: 'currency',
              currency: 'BRL',
              minimumFractionDigits: 0,
              maximumFractionDigits: 0
            }).format(receita)}
          </span>
          <span className="bg-secondary px-2 py-1 rounded-md text-sm">{margem}%</span>
        </div>
      </div>
      
      <div className="w-full h-4 bg-secondary rounded-full overflow-hidden">
        <div 
          className="h-full rounded-full" 
          style={{ width: `${receita / 5350}%`, backgroundColor: cor }}
        ></div>
      </div>
      
      <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
        <div 
          className="h-full rounded-full bg-emerald-500" 
          style={{ width: `${margem}%` }}
        ></div>
      </div>
    </div>
  );
}

interface AdvogadoDesempenhoRowProps {
  nome: string;
  processos: number;
  faturamento: number;
  horas: number;
  txSucesso: number;
  txFaturamento: number;
  eficiencia: number;
}

export function AdvogadoDesempenhoRow({ 
  nome, 
  processos, 
  faturamento, 
  horas, 
  txSucesso, 
  txFaturamento, 
  eficiencia 
}: AdvogadoDesempenhoRowProps) {
  return (
    <div className="grid grid-cols-9 py-3 px-6 text-sm hover:bg-secondary/50">
      <div className="col-span-2 flex items-center">
        <div className="h-6 w-6 mr-2 rounded-full bg-accent/20 flex items-center justify-center text-accent text-xs">
          {nome.split(' ').map(n => n[0]).join('')}
        </div>
        <span>{nome}</span>
      </div>
      <div className="col-span-1 text-right">{processos}</div>
      <div className="col-span-2 text-right">
        {new Intl.NumberFormat('pt-BR', {
          style: 'currency',
          currency: 'BRL',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        }).format(faturamento)}
      </div>
      <div className="col-span-1 text-right">{horas}</div>
      <div className="col-span-1 text-right">{txSucesso}%</div>
      <div className="col-span-1 text-right">{txFaturamento}%</div>
      <div className="col-span-1 text-right">
        <div className={cn(
          "inline-block px-2 py-0.5 rounded-md text-xs font-medium",
          eficiencia >= 90 ? "bg-emerald-500/20 text-emerald-500" :
          eficiencia >= 80 ? "bg-secondary text-foreground" :
          "bg-muted text-muted-foreground"
        )}>
          {eficiencia}%
        </div>
      </div>
    </div>
  );
}

interface AnaliseComparativaRowProps {
  nome: string;
  anterior: number;
  atual: number;
}

export function AnaliseComparativaRow({ 
  nome, 
  anterior, 
  atual 
}: AnaliseComparativaRowProps) {
  const variacao = anterior === 0 ? 100 : ((atual - anterior) / anterior) * 100;
  const variacaoFormatada = variacao.toFixed(1);
  
  return (
    <div className="grid grid-cols-8 py-3 px-6 text-sm hover:bg-secondary/50">
      <div className="col-span-2">{nome}</div>
      <div className="col-span-2 text-right">
        {new Intl.NumberFormat('pt-BR', {
          style: 'currency',
          currency: 'BRL',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        }).format(anterior)}
      </div>
      <div className="col-span-2 text-right">
        {new Intl.NumberFormat('pt-BR', {
          style: 'currency',
          currency: 'BRL',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        }).format(atual)}
      </div>
      <div className="col-span-2 text-right">
        <div className={cn(
          "inline-block px-2 py-0.5 rounded-md text-xs font-medium",
          variacao > 0 ? "bg-emerald-500/20 text-emerald-500" :
          variacao < 0 ? "bg-red-500/20 text-red-500" :
          "bg-secondary text-foreground"
        )}>
          {variacao > 0 && "+"}{variacaoFormatada}%
        </div>
      </div>
    </div>
  );
}

interface LucratividadeCategoriaRowProps {
  categoria: string;
  receita: number;
  custos: number;
  negativo?: boolean;
}

export function LucratividadeCategoriaRow({ 
  categoria, 
  receita, 
  custos, 
  negativo = false 
}: LucratividadeCategoriaRowProps) {
  const lucro = receita - custos;
  const margem = receita === 0 ? 0 : (lucro / receita) * 100;
  const roi = custos === 0 ? 0 : (lucro / custos) * 100;
  
  return (
    <div className="grid grid-cols-9 py-3 px-6 text-sm hover:bg-secondary/50">
      <div className="col-span-2">{categoria}</div>
      <div className="col-span-1 text-right">
        {new Intl.NumberFormat('pt-BR', {
          style: 'currency',
          currency: 'BRL',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        }).format(receita)}
      </div>
      <div className="col-span-1 text-right">
        {new Intl.NumberFormat('pt-BR', {
          style: 'currency',
          currency: 'BRL',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        }).format(custos)}
      </div>
      <div className={cn("col-span-1 text-right", lucro < 0 ? 'text-red-500' : '')}>
        {new Intl.NumberFormat('pt-BR', {
          style: 'currency',
          currency: 'BRL',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        }).format(lucro)}
      </div>
      <div className="col-span-1 text-right">{margem.toFixed(1)}%</div>
      <div className="col-span-3 text-right">
        {negativo ? (
          <div className="inline-block bg-red-500/20 text-red-500 px-2 py-0.5 rounded-md">
            N/A
          </div>
        ) : (
          <div className="inline-block bg-emerald-500/20 text-emerald-500 px-2 py-0.5 rounded-md">
            {roi.toFixed(1)}%
          </div>
        )}
      </div>
    </div>
  );
}