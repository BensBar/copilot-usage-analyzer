import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Sliders, ArrowCounterClockwise } from '@phosphor-icons/react';
import type { ThresholdSettings as ThresholdSettingsType } from '@/lib/types';
import { DEFAULT_THRESHOLDS } from '@/lib/types';

interface ThresholdSettingsProps {
  thresholds: ThresholdSettingsType;
  onChange: (thresholds: ThresholdSettingsType) => void;
}

export function ThresholdSettings({ thresholds, onChange }: ThresholdSettingsProps) {
  const [open, setOpen] = useState(false);
  const [localThresholds, setLocalThresholds] = useState(thresholds);

  const handleChange = (key: keyof ThresholdSettingsType, value: string) => {
    const numValue = parseInt(value, 10);
    if (!isNaN(numValue) && numValue > 0) {
      setLocalThresholds(prev => ({ ...prev, [key]: numValue }));
    }
  };

  const handleApply = () => {
    if (localThresholds.activeMaxDays >= localThresholds.atRiskMaxDays) {
      setLocalThresholds(prev => ({
        ...prev,
        atRiskMaxDays: prev.activeMaxDays + 30,
      }));
    }
    onChange(localThresholds);
    setOpen(false);
  };

  const handleReset = () => {
    setLocalThresholds(DEFAULT_THRESHOLDS);
    onChange(DEFAULT_THRESHOLDS);
  };

  const hasChanges = 
    thresholds.activeMaxDays !== DEFAULT_THRESHOLDS.activeMaxDays ||
    thresholds.atRiskMaxDays !== DEFAULT_THRESHOLDS.atRiskMaxDays ||
    thresholds.recentAuthDays !== DEFAULT_THRESHOLDS.recentAuthDays;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="relative text-foreground">
          <Sliders className="w-4 h-4 mr-2" />
          Thresholds
          {hasChanges && (
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-copilot-green rounded-full" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="space-y-4">
          <div className="space-y-1">
            <h4 className="font-medium text-sm">Activity Thresholds</h4>
            <p className="text-xs text-muted-foreground">
              Customize how active, at-risk, and dormant users are defined.
            </p>
          </div>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="active-days" className="text-xs">
                Active threshold (days)
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="active-days"
                  type="number"
                  min={1}
                  max={90}
                  value={localThresholds.activeMaxDays}
                  onChange={(e) => handleChange('activeMaxDays', e.target.value)}
                  className="h-8 text-sm"
                />
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  ≤ {localThresholds.activeMaxDays}d = Active
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="atrisk-days" className="text-xs">
                At-risk threshold (days)
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="atrisk-days"
                  type="number"
                  min={localThresholds.activeMaxDays + 1}
                  max={180}
                  value={localThresholds.atRiskMaxDays}
                  onChange={(e) => handleChange('atRiskMaxDays', e.target.value)}
                  className="h-8 text-sm"
                />
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  &gt; {localThresholds.atRiskMaxDays}d = Dormant
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="auth-days" className="text-xs">
                Recent auth threshold (days)
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="auth-days"
                  type="number"
                  min={1}
                  max={90}
                  value={localThresholds.recentAuthDays}
                  onChange={(e) => handleChange('recentAuthDays', e.target.value)}
                  className="h-8 text-sm"
                />
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  for shelfware
                </span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              className="text-xs h-7"
            >
              <ArrowCounterClockwise className="w-3 h-3 mr-1" />
              Reset defaults
            </Button>
            <Button size="sm" onClick={handleApply} className="h-7 text-xs">
              Apply
            </Button>
          </div>

          <div className="text-[10px] text-muted-foreground bg-muted/50 rounded p-2 space-y-0.5">
            <p><strong>Active:</strong> ≤ {localThresholds.activeMaxDays} days since activity</p>
            <p><strong>At-risk:</strong> {localThresholds.activeMaxDays + 1}–{localThresholds.atRiskMaxDays} days</p>
            <p><strong>Dormant:</strong> &gt; {localThresholds.atRiskMaxDays} days</p>
            <p><strong>Shelfware:</strong> Auth ≤ {localThresholds.recentAuthDays}d, no activity</p>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
