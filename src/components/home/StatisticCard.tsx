import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import { cva } from "class-variance-authority";
import type { LucideProps } from "lucide-react";

type StatisticVariantConfig = {
  variant: {
    total: string;
    salesToday: string;
    alert: string;
  };
};

const cardVariant = cva<StatisticVariantConfig>(
  "border backdrop-blur-sm transition-colors duration-300",
  {
    variants: {
      variant: {
        total: "border-purple-200 dark:border-purple-500/20",
        salesToday: "border-cyan-200 dark:border-cyan-500/20",
        alert: "border-red-200 dark:border-red-500/20",
      },
    },
    defaultVariants: {
      variant: "total",
    },
  },
);

const iconVariant = cva<StatisticVariantConfig>("mx-auto size-6 md:mb-2 md:size-8", {
  variants: {
    variant: {
      total: "text-purple-500 dark:text-purple-400",
      salesToday: "text-cyan-500 dark:text-cyan-400",
      alert: "text-red-500 dark:text-red-400",
    },
  },
  defaultVariants: {
    variant: "total",
  },
});

const valueVariant = cva<StatisticVariantConfig>("text-lg font-bold md:text-2xl", {
  variants: {
    variant: {
      total: "text-purple-800 dark:text-purple-300",
      salesToday: "text-cyan-800 dark:text-cyan-300",
      alert: "text-red-800 dark:text-red-300",
    },
  },
  defaultVariants: {
    variant: "total",
  },
});

const labelVariant = cva<StatisticVariantConfig>("text-xs md:text-sm", {
  variants: {
    variant: {
      total: "text-purple-600 dark:text-purple-400",
      salesToday: "text-cyan-600 dark:text-cyan-400",
      alert: "text-red-600 dark:text-red-400",
    },
  },
  defaultVariants: {
    variant: "total",
  },
});

export interface StatisticCardProps {
  title: string;
  Icon: React.ForwardRefExoticComponent<
    Omit<LucideProps, "ref"> & React.RefAttributes<SVGSVGElement>
  >;
  value?: number;
  variant: keyof StatisticVariantConfig["variant"];
  className?: string;
}

function StatisticCard({ Icon, value, title, variant, className }: StatisticCardProps) {
  return (
    <Card className={cn("lg:grid lg:h-full", cardVariant({ variant }), className)}>
      <CardContent className="p-3 text-center lg:flex lg:flex-col lg:justify-center lg:p-4">
        <Icon className={iconVariant({ variant })} />
        <div className={valueVariant({ variant })}>{value ?? "--"}</div>
        <div className={labelVariant({ variant })}>{title}</div>
      </CardContent>
    </Card>
  );
}

export default StatisticCard;
