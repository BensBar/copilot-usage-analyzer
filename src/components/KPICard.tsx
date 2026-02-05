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
  default: 'bg-card',
  success: 'bg-copilot-green-light border-copilot-green/30',
  warning: 'bg-warning-amber-light border-warning-amber/30',
  danger: 'bg-dormant-coral-light border-dormant-coral/30',
  info: 'bg-info-blue-light border-info-blue/30',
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
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: index * 0.1 }}
      >
        <Card
          className={cn(
            'border transition-all duration-200',
            variantStyles[variant],
            onClick && 'cursor-pointer hover:shadow-md hover:scale-[1.02]'
          )}
          onClick={onClick}
        >
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {label}
              </p>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button className="text-muted-foreground hover:text-foreground transition-colors">
                    <Info className="w-4 h-4" weight="duotone" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-[250px] text-xs">
                  <p>{tooltip}</p>
                </TooltipContent>
              </Tooltip>
            </div>
            <p className={cn('text-3xl font-bold mt-2 tracking-tight', valueStyles[variant])}>
              {typeof value === 'number' ? value.toLocaleString() : value}
            </p>
            {subvalue && (
              <p className="text-xs text-muted-foreground mt-1">{subvalue}</p>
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
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {children}
    </div>
  );
}
