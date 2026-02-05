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
    <Alert className="bg-warning-amber-light border-warning-amber/30">
      <WarningCircle className="w-4 h-4 text-warning-amber" weight="duotone" />
      <AlertDescription className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-warning-amber">Data quality warnings:</span>
        {warnings.map((warning, index) => (
          <Badge key={index} variant="outline" className="text-xs bg-background">
            {warning.message}
          </Badge>
        ))}
      </AlertDescription>
    </Alert>
  );
}
