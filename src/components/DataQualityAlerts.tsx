import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { WarningCircle } from '@phosphor-icons/react';
import type { DataQualityWarning } from '@/lib/types';

interface DataQualityAlertsProps {
  warnings: DataQualityWarning[];
}

export function DataQualityAlerts({ warnings }: DataQualityAlertsProps) {
  if (warnings.length === 0) return null;

  return (
    <Alert className="bg-gradient-to-r from-warning-amber-light/40 to-warning-amber-light/20 border-l-[3px] border-l-warning-amber border-r-warning-amber/20 border-t-warning-amber/20 border-b-warning-amber/20 shadow-sm">
      <WarningCircle className="w-5 h-5 text-warning-amber" weight="duotone" />
      <AlertDescription className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-warning-amber">Data Quality Issues:</span>
        {warnings.map((warning, index) => (
          <Badge key={index} variant="outline" className="text-xs bg-background/80 font-medium border-warning-amber/30">
            {warning.message}
          </Badge>
        ))}
      </AlertDescription>
    </Alert>
  );
}
