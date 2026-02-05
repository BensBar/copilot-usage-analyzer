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
    description: 'Team or department grouping for trend comparison',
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
    return value?.substring(0, 30) || '—';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-2xl mx-auto"
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <WarningCircle className="w-5 h-5 text-warning-amber" weight="duotone" />
            Column Mapping Required
          </CardTitle>
          <CardDescription>
            We couldn't auto-detect all required columns. Please map your CSV columns to the expected fields.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4">
            {(Object.keys(FIELD_LABELS) as Array<keyof ColumnMapping>).map((field) => {
              const { label, required, description } = FIELD_LABELS[field];
              const currentValue = mapping[field];
              const hasValue = currentValue !== null;

              return (
                <div key={field} className="grid gap-2">
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium">
                      {label}
                      {required && <span className="text-destructive ml-1">*</span>}
                    </label>
                    {hasValue && (
                      <CheckCircle className="w-4 h-4 text-copilot-green" weight="fill" />
                    )}
                    {!required && (
                      <Badge variant="secondary" className="text-[10px]">Optional</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{description}</p>
                  <div className="flex items-center gap-3">
                    <Select
                      value={currentValue || '__none__'}
                      onValueChange={(val) => handleFieldChange(field, val)}
                    >
                      <SelectTrigger className="w-full">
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
                      <div className="flex-shrink-0 text-xs text-muted-foreground font-mono bg-muted px-2 py-1 rounded max-w-[150px] truncate">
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
              {csv.rows.length} rows detected
            </p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={onCancel}>
                Cancel
              </Button>
              <Button onClick={() => onConfirm(mapping)} disabled={!isValid}>
                Continue
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
