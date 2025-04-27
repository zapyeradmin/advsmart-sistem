import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  trend?: {
    value: number;
    direction: "up" | "down" | "neutral";
  };
  variant?: "default" | "success" | "warning" | "danger";
  description?: string;
  footer?: React.ReactNode;
}

export function StatCard({ 
  title, 
  value, 
  icon, 
  trend, 
  variant = "default",
  description,
  footer
}: StatCardProps) {
  const variantStyles = {
    default: {
      card: "border-border hover:border-accent/50",
      icon: "bg-accent/10 text-accent",
      trend: {
        up: "text-emerald-500",
        down: "text-red-500"
      }
    },
    success: {
      card: "border-emerald-500/30 hover:border-emerald-500/50",
      icon: "bg-emerald-500/10 text-emerald-500",
      trend: {
        up: "text-emerald-500",
        down: "text-emerald-500"
      }
    },
    warning: {
      card: "border-amber-500/30 hover:border-amber-500/50",
      icon: "bg-amber-500/10 text-amber-500",
      trend: {
        up: "text-amber-500",
        down: "text-amber-500"
      }
    },
    danger: {
      card: "border-red-500/30 hover:border-red-500/50",
      icon: "bg-red-500/10 text-red-500",
      trend: {
        up: "text-red-500",
        down: "text-red-500"
      }
    }
  };

  const styles = variantStyles[variant];

  return (
    <Card className={cn("transition-all", styles.card)}>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-sans">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-3xl font-bold">{value}</p>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
          <div className={cn("h-10 w-10 rounded-full flex items-center justify-center", styles.icon)}>
            {icon}
          </div>
        </div>
        
        {trend && trend.direction !== "neutral" && (
          <div className="mt-4">
            <div className={cn(
              "flex items-center py-1 px-2 rounded-md text-sm font-medium w-fit",
              trend.direction === "up" 
                ? "bg-emerald-500/10" 
                : "bg-red-500/10"
            )}>
              {trend.direction === "up" ? (
                <TrendingUp className="h-4 w-4 mr-1" />
              ) : (
                <TrendingDown className="h-4 w-4 mr-1" />
              )}
              <span className={cn(
                trend.direction === "up"
                  ? styles.trend.up
                  : styles.trend.down
              )}>
                {trend.direction === "up" ? "+" : "-"}{trend.value}%
              </span>
            </div>
          </div>
        )}
        
        {footer && (
          <div className="mt-4 pt-3 border-t border-border">
            {footer}
          </div>
        )}
      </CardContent>
    </Card>
  );
}