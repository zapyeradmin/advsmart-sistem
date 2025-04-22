import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./card";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell } from "recharts";
import { cn } from "@/lib/utils";

interface ChartCardProps {
  title: string;
  description?: string;
  className?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}

export function ChartCard({ title, description, className, children, action }: ChartCardProps) {
  return (
    <Card className={cn("bg-secondary shadow-lg", className)}>
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-lg font-sans font-bold">{title}</CardTitle>
            {description && <CardDescription>{description}</CardDescription>}
          </div>
          {action}
        </div>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

interface DataPoint {
  [key: string]: any;
}

interface LineChartProps {
  data: DataPoint[];
  lines: {
    dataKey: string;
    stroke: string;
    strokeWidth?: number;
    activeDot?: boolean;
    type?: "monotone" | "linear" | "step" | "stepBefore" | "stepAfter" | "basis" | "basisOpen" | "basisClosed" | "natural";
  }[];
  xAxisDataKey: string;
  grid?: boolean;
  height?: number;
  customTooltip?: React.FC<any>;
  className?: string;
}

export function CustomLineChart({ data, lines, xAxisDataKey, grid = true, height = 300, customTooltip, className }: LineChartProps) {
  return (
    <div className={cn("w-full", className)}>
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
          {grid && <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />}
          <XAxis 
            dataKey={xAxisDataKey} 
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
            stroke="rgba(255, 255, 255, 0.1)"
          />
          <YAxis 
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
            stroke="rgba(255, 255, 255, 0.1)"
          />
          <Tooltip content={customTooltip} />
          <Legend />
          {lines.map((line, index) => (
            <Line
              key={index}
              type={line.type || "monotone"}
              dataKey={line.dataKey}
              stroke={line.stroke}
              strokeWidth={line.strokeWidth || 2}
              activeDot={line.activeDot !== false ? { r: 4 } : false}
              dot={{ r: 3, fill: line.stroke }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

interface AreaChartProps {
  data: DataPoint[];
  areas: {
    dataKey: string;
    fill: string;
    stroke: string;
    strokeWidth?: number;
    type?: "monotone" | "linear" | "step" | "stepBefore" | "stepAfter" | "basis" | "basisOpen" | "basisClosed" | "natural";
  }[];
  xAxisDataKey: string;
  grid?: boolean;
  height?: number;
  customTooltip?: React.FC<any>;
  className?: string;
}

export function CustomAreaChart({ data, areas, xAxisDataKey, grid = true, height = 300, customTooltip, className }: AreaChartProps) {
  return (
    <div className={cn("w-full", className)}>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
          {grid && <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />}
          <XAxis 
            dataKey={xAxisDataKey} 
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
            stroke="rgba(255, 255, 255, 0.1)"
          />
          <YAxis 
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
            stroke="rgba(255, 255, 255, 0.1)"
          />
          <Tooltip content={customTooltip} />
          <Legend />
          {areas.map((area, index) => (
            <Area
              key={index}
              type={area.type || "monotone"}
              dataKey={area.dataKey}
              fill={area.fill}
              stroke={area.stroke}
              strokeWidth={area.strokeWidth || 2}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

interface BarChartProps {
  data: DataPoint[];
  bars: {
    dataKey: string;
    fill: string;
    background?: { fill: string };
  }[];
  xAxisDataKey: string;
  grid?: boolean;
  height?: number;
  customTooltip?: React.FC<any>;
  className?: string;
}

export function CustomBarChart({ data, bars, xAxisDataKey, grid = true, height = 300, customTooltip, className }: BarChartProps) {
  return (
    <div className={cn("w-full", className)}>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
          {grid && <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />}
          <XAxis 
            dataKey={xAxisDataKey} 
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
            stroke="rgba(255, 255, 255, 0.1)"
          />
          <YAxis 
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
            stroke="rgba(255, 255, 255, 0.1)"
          />
          <Tooltip content={customTooltip} />
          <Legend />
          {bars.map((bar, index) => (
            <Bar
              key={index}
              dataKey={bar.dataKey}
              fill={bar.fill}
              background={bar.background}
              radius={[4, 4, 0, 0]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

interface PieChartProps {
  data: DataPoint[];
  dataKey: string;
  nameKey: string;
  colors: string[];
  height?: number;
  customTooltip?: React.FC<any>;
  innerRadius?: number;
  outerRadius?: number;
  className?: string;
}

export function CustomPieChart({ data, dataKey, nameKey, colors, height = 300, customTooltip, innerRadius = 0, outerRadius = 80, className }: PieChartProps) {
  return (
    <div className={cn("w-full", className)}>
      <ResponsiveContainer width="100%" height={height}>
        <PieChart margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
          <Pie
            data={data}
            dataKey={dataKey}
            nameKey={nameKey}
            cx="50%"
            cy="50%"
            innerRadius={innerRadius}
            outerRadius={outerRadius}
            paddingAngle={2}
            labelLine={false}
            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
          >
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
            ))}
          </Pie>
          <Tooltip content={customTooltip} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
