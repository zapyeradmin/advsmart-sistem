import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  Area,
  AreaChart as RechartsAreaChart,
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart as RechartsLineChart,
  Pie,
  PieChart as RechartsPieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

interface ChartCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function ChartCard({ title, description, children, className, ...props }: ChartCardProps) {
  return (
    <Card className={cn("", className)} {...props}>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-sans">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        {children}
      </CardContent>
    </Card>
  );
}

// Custom tooltip com cores claras
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="p-3 bg-popover border rounded-md shadow-md">
        <p className="text-sm font-medium mb-1">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={`item-${index}`} className="flex items-center gap-2 text-sm">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: entry.color || entry.stroke }}
            />
            <span>{entry.name || entry.dataKey}: </span>
            <span className="font-medium">
              {typeof entry.value === 'number' ? 
                new Intl.NumberFormat('pt-BR').format(entry.value) : 
                entry.value
              }
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

// Estilo de texto branco para eixos
const axisTextStyle = {
  fill: '#FFFFFF', // Branco puro para máximo contraste
  fontSize: '12px', // Um pouco maior para melhor legibilidade
  fontWeight: 500 // Semi-bold para destacar mais
};

// Area Chart
interface AreaConfig {
  dataKey: string;
  fill: string;
  stroke: string;
  strokeWidth?: number;
}

interface CustomAreaChartProps {
  data: any[];
  xAxisDataKey: string;
  areas: AreaConfig[];
  height?: number;
  showGrid?: boolean;
  showTooltip?: boolean;
}

export function CustomAreaChart({ 
  data, 
  xAxisDataKey, 
  areas, 
  height = 300,
  showGrid = true,
  showTooltip = true
}: CustomAreaChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsAreaChart data={data}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.3} />}
        <XAxis 
          dataKey={xAxisDataKey} 
          axisLine={false} 
          tickLine={false}
          tick={axisTextStyle}
          dy={10} // Afasta um pouco do gráfico para melhor espaço
        />
        <YAxis 
          axisLine={false} 
          tickLine={false} 
          tick={axisTextStyle}
          width={65}
          dx={-10} // Afasta um pouco para a esquerda
          tickFormatter={(value) => {
            if (value >= 1000) {
              return `${(value / 1000).toFixed(0)}k`;
            }
            return value;
          }}
        />
        {showTooltip && <Tooltip content={<CustomTooltip />} />}
        
        {areas.map((area, index) => (
          <Area
            key={index}
            type="monotone"
            dataKey={area.dataKey}
            fill={area.fill}
            stroke={area.stroke}
            strokeWidth={area.strokeWidth || 2}
          />
        ))}
      </RechartsAreaChart>
    </ResponsiveContainer>
  );
}

// Line Chart
interface LineConfig {
  dataKey: string;
  stroke: string;
  strokeWidth?: number;
  activeDot?: boolean | object;
  type?: "basis" | "basisClosed" | "basisOpen" | "linear" | "linearClosed" | "natural" | "monotoneX" | "monotoneY" | "monotone" | "step" | "stepBefore" | "stepAfter";
}

interface CustomLineChartProps {
  data: any[];
  xAxisDataKey: string;
  lines: LineConfig[];
  height?: number;
  showGrid?: boolean;
  showTooltip?: boolean;
}

export function CustomLineChart({ 
  data, 
  xAxisDataKey, 
  lines, 
  height = 300,
  showGrid = true,
  showTooltip = true
}: CustomLineChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsLineChart data={data}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.3} />}
        <XAxis 
          dataKey={xAxisDataKey} 
          axisLine={false} 
          tickLine={false}
          tick={axisTextStyle}
          dy={10} // Afasta um pouco do gráfico para melhor espaço
        />
        <YAxis 
          axisLine={false} 
          tickLine={false} 
          tick={axisTextStyle}
          width={65}
          dx={-10} // Afasta um pouco para a esquerda
          tickFormatter={(value) => {
            if (value >= 1000) {
              return `${(value / 1000).toFixed(0)}k`;
            }
            return value;
          }}
        />
        {showTooltip && <Tooltip content={<CustomTooltip />} />}
        
        {lines.map((line, index) => (
          <Line
            key={index}
            type={line.type || "monotone"}
            dataKey={line.dataKey}
            stroke={line.stroke}
            strokeWidth={line.strokeWidth || 2}
            activeDot={line.activeDot || { r: 6 }}
            dot={{ strokeWidth: 2, r: 4 }}
          />
        ))}
      </RechartsLineChart>
    </ResponsiveContainer>
  );
}

// Bar Chart
interface BarConfig {
  dataKey: string;
  fill: string;
  radius?: number | [number, number, number, number];
}

interface CategoryConfig {
  dataKey: string;
  name: string;
  color: string;
}

interface CustomBarChartProps {
  data: any[];
  xAxisDataKey: string;
  bars?: BarConfig[];
  categories?: CategoryConfig[];
  height?: number;
  showGrid?: boolean;
  showTooltip?: boolean;
}

export function CustomBarChart({ 
  data, 
  xAxisDataKey, 
  bars,
  categories,
  height = 300,
  showGrid = true,
  showTooltip = true
}: CustomBarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsBarChart data={data} barGap={8}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.3} />}
        <XAxis 
          dataKey={xAxisDataKey} 
          axisLine={false} 
          tickLine={false}
          tick={axisTextStyle}
          dy={10} // Afasta um pouco do gráfico para melhor espaço
        />
        <YAxis 
          axisLine={false} 
          tickLine={false} 
          tick={axisTextStyle}
          width={65}
          dx={-10} // Afasta um pouco para a esquerda
          tickFormatter={(value) => {
            if (value >= 1000) {
              return `${(value / 1000).toFixed(0)}k`;
            }
            return value;
          }}
        />
        {showTooltip && <Tooltip content={<CustomTooltip />} />}
        
        {/* Suporte para ambos os formatos: bars ou categories */}
        {bars && bars.map((bar, index) => (
          <Bar
            key={index}
            dataKey={bar.dataKey}
            fill={bar.fill}
            radius={bar.radius || [4, 4, 0, 0]}
          />
        ))}
        
        {categories && categories.map((category, index) => (
          <Bar
            key={index}
            dataKey={category.dataKey}
            name={category.name}
            fill={category.color}
            radius={[4, 4, 0, 0]}
          />
        ))}
      </RechartsBarChart>
    </ResponsiveContainer>
  );
}

// Pie Chart
interface CustomPieChartProps {
  data: any[];
  dataKey: string;
  nameKey: string;
  innerRadius?: number;
  outerRadius?: number;
  colors?: string[];
  height?: number;
}

export function CustomPieChart({ 
  data, 
  dataKey, 
  nameKey, 
  innerRadius = 0, 
  outerRadius = 100,
  colors = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'],
  height = 300
}: CustomPieChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsPieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          innerRadius={innerRadius}
          outerRadius={outerRadius}
          dataKey={dataKey}
          nameKey={nameKey}
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
      </RechartsPieChart>
    </ResponsiveContainer>
  );
}