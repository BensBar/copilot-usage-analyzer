import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Warning, WarningCircle, Info, Lightbulb } from '@phosphor-icons/react';
import { motion } from 'framer-motion';
import type { Insight, RecommendedAction } from '@/lib/types';
import { cn } from '@/lib/utils';

interface InsightsPanelProps {
  insights: Insight[];
  recommendations: RecommendedAction[];
  onActionClick: (cohort: string) => void;
}

const insightIcons = {
  success: CheckCircle,
  warning: Warning,
  danger: WarningCircle,
  info: Info,
};

const insightStyles = {
  success: 'text-copilot-green bg-copilot-green-light',
  warning: 'text-warning-amber bg-warning-amber-light',
  danger: 'text-dormant-coral bg-dormant-coral-light',
  info: 'text-info-blue bg-info-blue-light',
};

export function InsightsPanel({ insights, recommendations, onActionClick }: InsightsPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.4 }}
      className="grid md:grid-cols-2 gap-4"
    >
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Info className="w-4 h-4" weight="duotone" />
            Key Insights
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {insights.length === 0 ? (
            <p className="text-sm text-muted-foreground">No insights available.</p>
          ) : (
            insights.map((insight, index) => {
              const Icon = insightIcons[insight.type];
              return (
                <div
                  key={index}
                  className={cn(
                    'flex items-start gap-3 p-3 rounded-lg',
                    insightStyles[insight.type]
                  )}
                >
                  <Icon className="w-4 h-4 mt-0.5 flex-shrink-0" weight="duotone" />
                  <p className="text-sm">{insight.message}</p>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Lightbulb className="w-4 h-4" weight="duotone" />
            Recommended Actions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {recommendations.length === 0 ? (
            <p className="text-sm text-muted-foreground">No actions required.</p>
          ) : (
            recommendations.map((action, index) => (
              <button
                key={index}
                onClick={() => onActionClick(action.cohort)}
                className="w-full text-left p-3 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-medium">{action.title}</p>
                  <Badge variant="secondary" className="text-[10px]">
                    {action.userCount} user{action.userCount !== 1 ? 's' : ''}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{action.description}</p>
              </button>
            ))
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
