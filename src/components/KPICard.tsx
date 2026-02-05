import { Card, CardContent } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Info } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import type { UserCohort } from '@/lib/types';

interface KPICardProps {
  label: string;
  value: number | string;
  subvalue?: string;
  tooltip: string;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  onClick?: () => void;
  cohort?: UserCohort;
  index?: number;
}

const variantStyles = {
  default: 'bg-card border-border',
  success: 'bg-card border-l-4 border-l-copilot-green border-t-border border-r-border border-b-border',
  warning: 'bg-card border-l-4 border-l-warning-amber border-t-border border-r-border border-b-border',
  danger: 'bg-card border-l-4 border-l-dormant-coral border-t-border border-r-border border-b-border',
  info: 'bg-card border-l-4 border-l-info-blue border-t-border border-r-border border-b-border',
};

const valueStyles = {
  default: 'text-foreground',
  success: 'text-copilot-green',
  warning: 'text-warning-amber',
  danger: 'text-dormant-coral',
  info: 'text-info-blue',
};

export function KPICard({
  label,
  value,
  subvalue,
  tooltip,
  variant = 'default',
  onClick,
  index = 0,
}: KPICardProps) {
  return (
    <TooltipProvider>
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: index * 0.05 }}
      >
        <Card
          className={cn(
            'transition-all duration-150',
            variantStyles[variant],
            onClick && 'cursor-pointer hover:shadow-sm hover:border-muted-foreground/30'
          )}
          onClick={onClick}
        >
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-medium text-muted-foreground">
                {label}
              </p>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button className="text-muted-foreground/50 hover:text-muted-foreground transition-colors">
                    <Info className="w-3.5 h-3.5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-[220px] text-xs">
                  <p>{tooltip}</p>
                </TooltipContent>
              </Tooltip>
            </div>
            <p className={cn('text-2xl font-semibold mt-1 tracking-tight', valueStyles[variant])}>
              {typeof value === 'number' ? value.toLocaleString() : value}
            </p>
            {subvalue && (
              <p className="text-xs text-muted-foreground mt-0.5">{subvalue}</p>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </TooltipProvider>
  );
}

interface KPIGridProps {
  children: React.ReactNode;
}

export function KPIGrid({ children }: KPIGridProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
      {children}
    </div>
  );
}
