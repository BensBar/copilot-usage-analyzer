import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TrendUp, TrendDown, Minus, ArrowRight, UserPlus, UserMinus, CheckCircle, Warning } from '@phosphor-icons/react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts';
import { motion } from 'framer-motion';
import type { ComparisonData, ThresholdSettings } from '@/lib/types';
import { getComparisonInsights } from '@/lib/comparison';
import { cn } from '@/lib/utils';

interface ComparisonDashboardProps {
  comparison: ComparisonData;
  thresholds: ThresholdSettings;
}

export function ComparisonDashboard({ comparison, thresholds }: ComparisonDashboardProps) {
  const { baselineName, currentName, baselineMetrics, currentMetrics, changes, userChanges } = comparison;
  const insights = getComparisonInsights(comparison);

  const comparisonChartData = [
    {
      metric: 'Total Seats',
      baseline: baselineMetrics.totalSeats,
      current: currentMetrics.totalSeats,
    },
    {
      metric: `Active (${thresholds.activeMaxDays}d)`,
      baseline: baselineMetrics.activeUsers,
      current: currentMetrics.activeUsers,
    },
    {
      metric: 'Inactive',
      baseline: baselineMetrics.inactiveUsers,
      current: currentMetrics.inactiveUsers,
    },
    {
      metric: `Dormant (${thresholds.atRiskMaxDays}+d)`,
      baseline: baselineMetrics.dormantUsers,
      current: currentMetrics.dormantUsers,
    },
  ];

  const getTrendIcon = (change: number) => {
    if (change > 0) return <TrendUp className="w-4 h-4 text-copilot-green" weight="bold" />;
    if (change < 0) return <TrendDown className="w-4 h-4 text-dormant-coral" weight="bold" />;
    return <Minus className="w-4 h-4 text-muted-foreground" weight="bold" />;
  };

  const getChangeColor = (change: number, invertColors = false) => {
    if (change === 0) return 'text-muted-foreground';
    if (invertColors) {
      return change > 0 ? 'text-dormant-coral' : 'text-copilot-green';
    }
    return change > 0 ? 'text-copilot-green' : 'text-dormant-coral';
  };

  const formatChange = (change: number, suffix = '') => {
    const sign = change > 0 ? '+' : '';
    return `${sign}${change.toFixed(change % 1 === 0 ? 0 : 1)}${suffix}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-3 text-sm">
        <Badge variant="outline" className="font-mono">{baselineName}</Badge>
        <ArrowRight className="w-4 h-4 text-muted-foreground" />
        <Badge variant="outline" className="font-mono bg-primary/10">{currentName}</Badge>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <ComparisonMetricCard
          label="Total Seats"
          baseline={baselineMetrics.totalSeats}
          current={currentMetrics.totalSeats}
          change={changes.totalSeatsChange}
        />
        <ComparisonMetricCard
          label={`Active (${thresholds.activeMaxDays}d)`}
          baseline={baselineMetrics.activeUsers}
          current={currentMetrics.activeUsers}
          change={changes.activeUsersChange}
          highlight
        />
        <ComparisonMetricCard
          label={`Inactive (${thresholds.activeMaxDays}+d)`}
          baseline={baselineMetrics.inactiveUsers}
          current={currentMetrics.inactiveUsers}
          change={changes.inactiveUsersChange}
          invertColors
        />
        <ComparisonMetricCard
          label={`Dormant (${thresholds.atRiskMaxDays}+d)`}
          baseline={baselineMetrics.dormantUsers}
          current={currentMetrics.dormantUsers}
          change={changes.dormantUsersChange}
          invertColors
        />
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            Active Rate Change
            <Badge 
              variant="outline" 
              className={cn(
                'text-xs',
                changes.activeRateChange >= 0 
                  ? 'bg-copilot-green-light text-copilot-green border-copilot-green/30' 
                  : 'bg-dormant-coral-light text-dormant-coral border-dormant-coral/30'
              )}
            >
              {formatChange(changes.activeRateChange, '%')}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className="text-2xl font-semibold text-muted-foreground">
                {baselineMetrics.activeRate.toFixed(1)}%
              </div>
              <div className="text-xs text-muted-foreground">Baseline</div>
            </div>
            <ArrowRight className="w-6 h-6 text-muted-foreground" />
            <div className="text-center">
              <div className={cn(
                'text-2xl font-semibold',
                changes.activeRateChange >= 0 ? 'text-copilot-green' : 'text-dormant-coral'
              )}>
                {currentMetrics.activeRate.toFixed(1)}%
              </div>
              <div className="text-xs text-muted-foreground">Current</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Metric Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonChartData} layout="vertical" margin={{ left: 10, right: 20 }}>
                  <XAxis type="number" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis
                    type="category"
                    dataKey="metric"
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    width={80}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const data = payload[0].payload;
                      const change = data.current - data.baseline;
                      return (
                        <div className="bg-popover text-popover-foreground border rounded-md shadow-md px-3 py-2 text-xs">
                          <p className="font-medium">{data.metric}</p>
                          <p>Baseline: {data.baseline}</p>
                          <p>Current: {data.current}</p>
                          <p className={getChangeColor(change)}>
                            Change: {formatChange(change)}
                          </p>
                        </div>
                      );
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="baseline" name="Baseline" fill="#9ca3af" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="current" name="Current" fill="#3cb371" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">User Status Changes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <StatusChangeRow
              icon={<UserPlus className="w-4 h-4 text-info-blue" weight="duotone" />}
              label="New users"
              count={userChanges.newUsers.length}
              users={userChanges.newUsers}
            />
            <StatusChangeRow
              icon={<UserMinus className="w-4 h-4 text-muted-foreground" weight="duotone" />}
              label="Removed users"
              count={userChanges.removedUsers.length}
              users={userChanges.removedUsers}
            />
            <StatusChangeRow
              icon={<CheckCircle className="w-4 h-4 text-copilot-green" weight="duotone" />}
              label="Became active"
              count={userChanges.becameActive.length}
              users={userChanges.becameActive}
              highlight
            />
            <StatusChangeRow
              icon={<Warning className="w-4 h-4 text-dormant-coral" weight="duotone" />}
              label="Became dormant"
              count={userChanges.becameDormant.length}
              users={userChanges.becameDormant}
              warning
            />
          </CardContent>
        </Card>
      </div>

      {insights.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Comparison Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {insights.map((insight, index) => (
                <li key={index} className="flex items-start gap-2 text-sm">
                  <span className="text-primary mt-0.5">•</span>
                  <span>{insight}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {(userChanges.becameActive.length > 0 || userChanges.becameDormant.length > 0) && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Notable User Changes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Change</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {userChanges.becameActive.slice(0, 5).map(user => (
                    <TableRow key={user}>
                      <TableCell className="font-mono text-sm">{user}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-copilot-green-light text-copilot-green border-copilot-green/30 text-xs">
                          Became Active
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  {userChanges.becameDormant.slice(0, 5).map(user => (
                    <TableRow key={user}>
                      <TableCell className="font-mono text-sm">{user}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-dormant-coral-light text-dormant-coral border-dormant-coral/30 text-xs">
                          Became Dormant
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}

interface ComparisonMetricCardProps {
  label: string;
  baseline: number;
  current: number;
  change: number;
  invertColors?: boolean;
  highlight?: boolean;
}

function ComparisonMetricCard({ label, baseline, current, change, invertColors = false, highlight = false }: ComparisonMetricCardProps) {
  const getChangeColor = () => {
    if (change === 0) return 'text-muted-foreground';
    if (invertColors) {
      return change > 0 ? 'text-dormant-coral' : 'text-copilot-green';
    }
    return change > 0 ? 'text-copilot-green' : 'text-dormant-coral';
  };

  return (
    <Card className={highlight ? 'border-copilot-green/30 bg-copilot-green-light/50' : ''}>
      <CardContent className="p-4">
        <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2">
          {label}
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold">{current.toLocaleString()}</span>
          <span className={cn('text-sm font-medium', getChangeColor())}>
            {change > 0 ? '+' : ''}{change}
          </span>
        </div>
        <div className="text-xs text-muted-foreground mt-1">
          from {baseline.toLocaleString()}
        </div>
      </CardContent>
    </Card>
  );
}

interface StatusChangeRowProps {
  icon: React.ReactNode;
  label: string;
  count: number;
  users: string[];
  highlight?: boolean;
  warning?: boolean;
}

function StatusChangeRow({ icon, label, count, users, highlight, warning }: StatusChangeRowProps) {
  return (
    <div className={cn(
      'flex items-center justify-between p-2 rounded-md',
      highlight && 'bg-copilot-green-light',
      warning && 'bg-dormant-coral-light',
      !highlight && !warning && 'bg-muted/50'
    )}>
      <div className="flex items-center gap-2">
        {icon}
        <span className="text-sm">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className={cn(
          'text-sm font-semibold',
          highlight && 'text-copilot-green',
          warning && 'text-dormant-coral'
        )}>
          {count}
        </span>
        {users.length > 0 && (
          <span className="text-xs text-muted-foreground truncate max-w-[120px]" title={users.slice(0, 3).join(', ')}>
            {users.slice(0, 2).join(', ')}{users.length > 2 && '...'}
          </span>
        )}
      </div>
    </div>
  );
}
