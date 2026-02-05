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
      <Card className="shadow-md">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2 text-foreground">
            <Info className="w-5 h-5 text-copilot-green" weight="duotone" />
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
                    'flex items-start gap-3 p-3 rounded-md border-l-[3px] bg-gradient-to-r from-muted/40 to-background',
                    insightStyles[insight.type]
                  )}
                >
                  <Icon className="w-5 h-5 mt-0.5 flex-shrink-0" weight="duotone" />
                  <p className="text-sm leading-relaxed text-foreground/90">{insight.message}</p>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      <Card className="shadow-md">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2 text-foreground">
            <Lightbulb className="w-5 h-5 text-warning-amber" weight="duotone" />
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
                className="w-full text-left p-3.5 border border-border/60 rounded-md hover:bg-accent/50 hover:border-border transition-all group hover:shadow-sm"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                    {action.title}
                  </p>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs font-medium px-2">
                      {action.userCount} user{action.userCount !== 1 ? 's' : ''}
                    </Badge>
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" weight="bold" />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{action.description}</p>
              </button>
            ))
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
