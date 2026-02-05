import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Warning, WarningCircle, Info, Lightbulb, ArrowRight } from '@phosphor-icons/react';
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
  success: 'text-copilot-green border-l-copilot-green',
  warning: 'text-warning-amber border-l-warning-amber',
  danger: 'text-dormant-coral border-l-dormant-coral',
  info: 'text-info-blue border-l-info-blue',
};

export function InsightsPanel({ insights, recommendations, onActionClick }: InsightsPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.25 }}
      className="grid md:grid-cols-2 gap-4"
    >
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2 text-foreground">
            <Info className="w-4 h-4 text-muted-foreground" weight="duotone" />
            Key Insights
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {insights.length === 0 ? (
            <p className="text-sm text-muted-foreground">No insights available.</p>
          ) : (
            insights.map((insight, index) => {
              const Icon = insightIcons[insight.type];
              return (
                <div
                  key={index}
                  className={cn(
                    'flex items-start gap-2.5 p-2.5 rounded border-l-2 bg-muted/30',
                    insightStyles[insight.type]
                  )}
                >
                  <Icon className="w-4 h-4 mt-0.5 flex-shrink-0" weight="duotone" />
                  <p className="text-sm text-foreground">{insight.message}</p>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2 text-foreground">
            <Lightbulb className="w-4 h-4 text-muted-foreground" weight="duotone" />
            Recommended Actions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {recommendations.length === 0 ? (
            <p className="text-sm text-muted-foreground">No actions required.</p>
          ) : (
            recommendations.map((action, index) => (
              <button
                key={index}
                onClick={() => onActionClick(action.cohort)}
                className="w-full text-left p-2.5 border rounded-md hover:bg-muted/50 transition-colors group"
              >
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                    {action.title}
                  </p>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-[10px] font-normal">
                      {action.userCount} user{action.userCount !== 1 ? 's' : ''}
                    </Badge>
                    <ArrowRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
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
