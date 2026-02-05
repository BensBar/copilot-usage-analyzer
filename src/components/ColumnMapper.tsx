import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, WarningCircle } from '@phosphor-icons/react';
import type { ColumnMapping, ParsedCSV } from '@/lib/types';
import { motion } from 'framer-motion';

interface ColumnMapperProps {
  csv: ParsedCSV;
  initialMapping: ColumnMapping;
  onConfirm: (mapping: ColumnMapping) => void;
  onCancel: () => void;
}

const FIELD_LABELS: Record<keyof ColumnMapping, { label: string; required: boolean; description: string }> = {
  identifier: {
    label: 'User Identifier',
    required: true,
    description: 'GitHub login, email, or user ID',
  },
  lastActivity: {
    label: 'Last Activity Date',
    required: true,
    description: 'When user last used Copilot',
  },
  lastAuthenticated: {
    label: 'Last Authenticated',
    required: false,
    description: 'When user last signed in',
  },
  lastSurface: {
    label: 'Last Surface Used',
    required: false,
    description: 'Which Copilot product was used',
  },
  department: {
    label: 'Department / Team',
    required: false,
    description: 'Team grouping for comparison',
  },
};

export function ColumnMapper({ csv, initialMapping, onConfirm, onCancel }: ColumnMapperProps) {
  const [mapping, setMapping] = useState<ColumnMapping>(initialMapping);

  const isValid = mapping.identifier !== null && mapping.lastActivity !== null;

  const handleFieldChange = (field: keyof ColumnMapping, value: string) => {
    setMapping(prev => ({
      ...prev,
      [field]: value === '__none__' ? null : value,
    }));
  };

  const getPreviewValue = (column: string | null): string => {
    if (!column || csv.rows.length === 0) return '—';
    const value = csv.rows[0][column];
    return value?.substring(0, 25) || '—';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-xl mx-auto"
    >
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base flex items-center gap-2 text-foreground">
            <WarningCircle className="w-5 h-5 text-warning-amber" weight="duotone" />
            Column Mapping Required
          </CardTitle>
          <CardDescription className="text-sm">
            Map your CSV columns to the expected fields
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-4">
            {(Object.keys(FIELD_LABELS) as Array<keyof ColumnMapping>).map((field) => {
              const { label, required, description } = FIELD_LABELS[field];
              const currentValue = mapping[field];
              const hasValue = currentValue !== null;

              return (
                <div key={field} className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-foreground">
                      {label}
                      {required && <span className="text-destructive ml-0.5">*</span>}
                    </label>
                    {hasValue && (
                      <CheckCircle className="w-3.5 h-3.5 text-copilot-green" weight="fill" />
                    )}
                    {!required && (
                      <Badge variant="secondary" className="text-[9px] font-normal">Optional</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{description}</p>
                  <div className="flex items-center gap-2">
                    <Select
                      value={currentValue || '__none__'}
                      onValueChange={(val) => handleFieldChange(field, val)}
                    >
                      <SelectTrigger className="flex-1 text-sm">
                        <SelectValue placeholder="Select column..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__none__">— None —</SelectItem>
                        {csv.headers.map((header) => (
                          <SelectItem key={header} value={header}>
                            {header}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {hasValue && (
                      <div className="flex-shrink-0 text-xs text-muted-foreground font-mono bg-muted px-2 py-1.5 rounded max-w-[130px] truncate">
                        {getPreviewValue(currentValue)}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-4 border-t">
            <p className="text-xs text-muted-foreground">
              {csv.rows.length.toLocaleString()} rows
            </p>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={onCancel}>
                Cancel
              </Button>
              <Button size="sm" onClick={() => onConfirm(mapping)} disabled={!isValid}>
                Continue
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
