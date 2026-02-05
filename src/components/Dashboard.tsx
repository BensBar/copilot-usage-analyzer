import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Image, ArrowCounterClockwise, File, CaretDown, FilePdf } from '@phosphor-icons/react';
import { motion } from 'framer-motion';
import { KPICard, KPIGrid } from './KPICard';
import { ActivityDistributionChart, SurfaceDistributionChart } from './Charts';
import { InsightsPanel } from './InsightsPanel';
import { ActionCenter } from './ActionCenter';
import { DataQualityAlerts } from './DataQualityAlerts';
import { TrendComparison } from './TrendComparison';
import { generateInsights, generateRecommendations } from '@/lib/insights';
import { exportDashboardToPNG, exportDashboardToPDF } from '@/lib/export';
import { toast } from 'sonner';
import type { ProcessedData, UserCohort, ThresholdSettings } from '@/lib/types';

interface DashboardProps {
  data: ProcessedData;
  onReset: () => void;
  dataSourceName: string;
  thresholds: ThresholdSettings;
}

export function Dashboard({ data, onReset, dataSourceName, thresholds }: DashboardProps) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedCohort, setSelectedCohort] = useState<UserCohort | undefined>();
  const [isExporting, setIsExporting] = useState(false);

  const { metrics, warnings, hasAuthData, hasDepartmentData, teamMetrics } = data;
  const insights = generateInsights(data, thresholds);
  const recommendations = generateRecommendations(data, thresholds);

  const handleActionClick = (cohort: string) => {
    setSelectedCohort(cohort as UserCohort);
    setActiveTab('actions');
  };

  const handleExportPNG = async () => {
    setIsExporting(true);
    try {
      await exportDashboardToPNG('dashboard-content', `copilot-dashboard-${new Date().toISOString().split('T')[0]}.png`);
      toast.success('PNG opened in new tab - right-click to save');
    } catch (error) {
      toast.error('Failed to export dashboard');
      console.error(error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      await exportDashboardToPDF(
        'dashboard-content',
        `copilot-report-${new Date().toISOString().split('T')[0]}.pdf`,
        metrics,
        dataSourceName
      );
      toast.success('PDF opened in new tab - use browser to save');
    } catch (error) {
      toast.error('Failed to export PDF report');
      console.error(error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <File className="w-4 h-4" weight="duotone" />
          <span className="font-mono text-xs bg-muted px-2 py-0.5 rounded">{dataSourceName}</span>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" disabled={isExporting}>
                {isExporting ? (
                  <div className="w-4 h-4 border-2 border-foreground/30 border-t-foreground rounded-full animate-spin mr-2" />
                ) : (
                  <Image className="w-4 h-4 mr-2" />
                )}
                Export
                <CaretDown className="w-3 h-3 ml-1" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleExportPNG}>
                <Image className="w-4 h-4 mr-2" />
                Export as PNG
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportPDF}>
                <FilePdf className="w-4 h-4 mr-2" />
                Export as PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="ghost" size="sm" onClick={onReset}>
            <ArrowCounterClockwise className="w-4 h-4 mr-2" />
            New Analysis
          </Button>
        </div>
      </div>

      {warnings.length > 0 && <DataQualityAlerts warnings={warnings} />}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-muted/50 p-1">
          <TabsTrigger value="dashboard" className="text-xs">Overview</TabsTrigger>
          {hasDepartmentData && <TabsTrigger value="teams" className="text-xs">Teams</TabsTrigger>}
          <TabsTrigger value="actions" className="text-xs">Actions</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="mt-5 space-y-5">
          <div id="dashboard-content" className="space-y-5 bg-background p-1">
            <KPIGrid>
              <KPICard
                label="Total Seats"
                value={metrics.totalSeats}
                tooltip="Total number of Copilot licenses assigned to users in this dataset."
                index={0}
              />
              <KPICard
                label={`Active (${thresholds.activeMaxDays}d)`}
                value={metrics.activeUsers}
                subvalue={`${metrics.activeRate.toFixed(0)}% active rate`}
                tooltip={`Users who have used Copilot within the last ${thresholds.activeMaxDays} days. Active rate = active users / users with activity data.`}
                variant="success"
                onClick={() => handleActionClick('active')}
                index={1}
              />
              <KPICard
                label={`Inactive (${thresholds.activeMaxDays}+d)`}
                value={metrics.inactiveUsers}
                tooltip={`Users who haven't used Copilot for more than ${thresholds.activeMaxDays} days but less than ${thresholds.atRiskMaxDays} days.`}
                variant={metrics.inactiveUsers > 0 ? 'warning' : 'default'}
                onClick={() => handleActionClick('at-risk')}
                index={2}
              />
              <KPICard
                label={`Dormant (${thresholds.atRiskMaxDays}+d)`}
                value={metrics.dormantUsers}
                tooltip={`Users with no Copilot activity for ${thresholds.atRiskMaxDays}+ days. Consider reclaiming these licenses or running re-engagement campaigns.`}
                variant={metrics.dormantUsers > 0 ? 'danger' : 'default'}
                onClick={() => handleActionClick('dormant')}
                index={3}
              />
              {hasAuthData && (
                <KPICard
                  label="Auth but Inactive"
                  value={metrics.authButInactive}
                  tooltip={`Users who authenticated to Copilot in the last ${thresholds.recentAuthDays} days but have no usage activity. These are likely shelfware candidates who may need onboarding support.`}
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
          <TabsContent value="teams" className="mt-5">
            <TrendComparison teamMetrics={teamMetrics} />
          </TabsContent>
        )}

        <TabsContent value="actions" className="mt-5">
          <ActionCenter users={data.users} initialCohort={selectedCohort} />
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
