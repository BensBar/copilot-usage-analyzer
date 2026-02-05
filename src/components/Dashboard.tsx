import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Image, ArrowCounterClockwise, File } from '@phosphor-icons/react';
import { motion } from 'framer-motion';
import { KPICard, KPIGrid } from './KPICard';
import { ActivityDistributionChart, SurfaceDistributionChart } from './Charts';
import { InsightsPanel } from './InsightsPanel';
import { ActionCenter } from './ActionCenter';
import { DataQualityAlerts } from './DataQualityAlerts';
import { TrendComparison } from './TrendComparison';
import { generateInsights, generateRecommendations } from '@/lib/insights';
import { exportDashboardToPNG } from '@/lib/export';
import { toast } from 'sonner';
import type { ProcessedData, UserCohort } from '@/lib/types';

interface DashboardProps {
  data: ProcessedData;
  onReset: () => void;
  dataSourceName: string;
}

export function Dashboard({ data, onReset, dataSourceName }: DashboardProps) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedCohort, setSelectedCohort] = useState<UserCohort | undefined>();
  const [isExporting, setIsExporting] = useState(false);

  const { metrics, warnings, hasAuthData, hasDepartmentData, teamMetrics } = data;
  const insights = generateInsights(data);
  const recommendations = generateRecommendations(data);

  const handleActionClick = (cohort: string) => {
    setSelectedCohort(cohort as UserCohort);
    setActiveTab('actions');
  };

  const handleExportPNG = async () => {
    setIsExporting(true);
    try {
      await exportDashboardToPNG('dashboard-content', `copilot-dashboard-${new Date().toISOString().split('T')[0]}.png`);
      toast.success('Dashboard exported successfully');
    } catch (error) {
      toast.error('Failed to export dashboard');
      console.error(error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Copilot Usage Analysis</h1>
          <p className="text-sm text-muted-foreground flex items-center gap-2">
            <File className="w-4 h-4" weight="duotone" />
            <span className="font-medium">{dataSourceName}</span>
            <span className="text-muted-foreground/60">•</span>
            {metrics.totalSeats.toLocaleString()} total seats analyzed
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExportPNG} disabled={isExporting}>
            <Image className="w-4 h-4 mr-2" />
            {isExporting ? 'Exporting...' : 'Export PNG'}
          </Button>
          <Button variant="ghost" size="sm" onClick={onReset}>
            <ArrowCounterClockwise className="w-4 h-4 mr-2" />
            New Analysis
          </Button>
        </div>
      </div>

      {warnings.length > 0 && <DataQualityAlerts warnings={warnings} />}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          {hasDepartmentData && <TabsTrigger value="teams">Team Trends</TabsTrigger>}
          <TabsTrigger value="actions">Action Center</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="mt-6 space-y-6">
          <div id="dashboard-content" className="space-y-6 bg-background p-1">
            <KPIGrid>
              <KPICard
                label="Total Seats"
                value={metrics.totalSeats}
                tooltip="Total number of Copilot licenses assigned to users in this dataset."
                index={0}
              />
              <KPICard
                label="Active (30d)"
                value={metrics.activeUsers}
                subvalue={`${metrics.activeRate.toFixed(0)}% active rate`}
                tooltip="Users who have used Copilot within the last 30 days. Active rate = active users / users with activity data."
                variant="success"
                onClick={() => handleActionClick('active')}
                index={1}
              />
              <KPICard
                label="Inactive (30+d)"
                value={metrics.inactiveUsers}
                tooltip="Users who haven't used Copilot for more than 30 days but less than 60 days."
                variant={metrics.inactiveUsers > 0 ? 'warning' : 'default'}
                onClick={() => handleActionClick('at-risk')}
                index={2}
              />
              <KPICard
                label="Dormant (60+d)"
                value={metrics.dormantUsers}
                tooltip="Users with no Copilot activity for 60+ days. Consider reclaiming these licenses or running re-engagement campaigns."
                variant={metrics.dormantUsers > 0 ? 'danger' : 'default'}
                onClick={() => handleActionClick('dormant')}
                index={3}
              />
              {hasAuthData && (
                <KPICard
                  label="Auth but Inactive"
                  value={metrics.authButInactive}
                  tooltip="Users who authenticated to Copilot in the last 30 days but have no usage activity. These are likely shelfware candidates who may need onboarding support."
                  variant={metrics.authButInactive > 0 ? 'warning' : 'default'}
                  onClick={() => handleActionClick('shelfware')}
                  index={4}
                />
              )}
            </KPIGrid>

            <div className="grid md:grid-cols-2 gap-4">
              <ActivityDistributionChart data={metrics.activityDistribution} />
              <SurfaceDistributionChart data={metrics.surfaceDistribution} />
            </div>

            <InsightsPanel
              insights={insights}
              recommendations={recommendations}
              onActionClick={handleActionClick}
            />
          </div>
        </TabsContent>

        {hasDepartmentData && (
          <TabsContent value="teams" className="mt-6">
            <TrendComparison teamMetrics={teamMetrics} />
          </TabsContent>
        )}

        <TabsContent value="actions" className="mt-6">
          <ActionCenter users={data.users} initialCohort={selectedCohort} />
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
