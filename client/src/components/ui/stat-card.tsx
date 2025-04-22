import { cn } from "@/lib/utils";
import { Card, CardContent } from "./card";
import { cva, type VariantProps } from "class-variance-authority";

const statCardVariants = cva("flex flex-col", {
  variants: {
    variant: {
      default: "",
      success: "text-emerald-500",
      danger: "text-red-500",
      warning: "text-amber-500",
      info: "text-sky-500",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export interface StatCardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof statCardVariants> {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    direction: "up" | "down" | "neutral";
  };
  progress?: {
    current: number;
    max: number;
    label?: string;
  };
  footer?: React.ReactNode;
}

export function StatCard({
  title,
  value,
  icon,
  trend,
  progress,
  footer,
  variant,
  className,
  ...props
}: StatCardProps) {
  return (
    <Card className={cn("bg-secondary shadow-lg", className)} {...props}>
      <CardContent className="p-5">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-muted-foreground text-sm mb-1 flex items-center">
              {icon && <span className="mr-2">{icon}</span>}
              <span>{title}</span>
            </p>
            <h3 className="text-3xl font-sans font-bold">{value}</h3>
          </div>
          {trend && (
            <div
              className={cn(
                "flex items-center text-xs font-medium",
                trend.direction === "up" && "text-emerald-500",
                trend.direction === "down" && "text-red-500",
                trend.direction === "neutral" && "text-amber-500"
              )}
            >
              {trend.direction === "up" ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 mr-1"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              ) : trend.direction === "down" ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 mr-1"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 10.293a1 1 0 010 1.414l-6 6a1 1 0 01-1.414 0l-6-6a1 1 0 111.414-1.414L9 14.586V3a1 1 0 012 0v11.586l4.293-4.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 mr-1"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a1 1 0 01-1 1H3a1 1 0 110-2h14a1 1 0 011 1z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
              <span>{trend.value}%</span>
            </div>
          )}
        </div>

        {progress && (
          <>
            <div className="mt-4 flex justify-between items-center text-sm">
              {progress.label && (
                <span className="text-muted-foreground">{progress.label}</span>
              )}
              <span>
                {Math.round((progress.current / progress.max) * 100)}% alcançado
              </span>
            </div>
            <div className="mt-2 h-1.5 bg-background rounded-full overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full",
                  variant === "success" && "bg-emerald-500",
                  variant === "danger" && "bg-red-500",
                  variant === "warning" && "bg-amber-500",
                  variant === "info" && "bg-sky-500",
                  variant === "default" && "bg-accent"
                )}
                style={{
                  width: `${Math.min(
                    (progress.current / progress.max) * 100,
                    100
                  )}%`,
                }}
              ></div>
            </div>
          </>
        )}

        {footer && <div className="mt-4">{footer}</div>}
      </CardContent>
    </Card>
  );
}
