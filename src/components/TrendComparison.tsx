import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { TrendUp, TrendDown, Minus, Users, ChartBar, ArrowsDownUp } from '@phosphor-icons/react';
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, Cell, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import type { TeamMetrics, ActivityBucket } from '@/lib/types';
import { cn } from '@/lib/utils';

interface TrendComparisonProps {
  teamMetrics: TeamMetrics[];
  onTeamSelect?: (teamName: string) => void;
}

type SortBy = 'seats' | 'activeRate' | 'trend';
type ViewMode = 'comparison' | 'details';

const TREND_CONFIG = {
  improving: { icon: TrendUp, color: 'text-copilot-green', bgColor: 'bg-copilot-green-light', label: 'Improving' },
  stable: { icon: Minus, color: 'text-info-blue', bgColor: 'bg-info-blue-light', label: 'Stable' },
  declining: { icon: TrendDown, color: 'text-dormant-coral', bgColor: 'bg-dormant-coral-light', label: 'Declining' },
};

const ACTIVITY_COLORS: Record<ActivityBucket, string> = {
  '0-7': 'oklch(0.62 0.17 150)',
  '8-14': 'oklch(0.70 0.13 150)',
  '15-30': 'oklch(0.75 0.10 150)',
  '31-60': 'oklch(0.75 0.15 85)',
  '60+': 'oklch(0.60 0.18 30)',
  'unknown': 'oklch(0.70 0.02 250)',
};

const BAR_COLORS = [
  'oklch(0.62 0.17 150)',
  'oklch(0.55 0.15 250)',
  'oklch(0.65 0.12 200)',
  'oklch(0.70 0.10 280)',
  'oklch(0.60 0.18 30)',
  'oklch(0.75 0.15 85)',
  'oklch(0.58 0.14 320)',
  'oklch(0.68 0.16 100)',
];

export function TrendComparison({ teamMetrics, onTeamSelect }: TrendComparisonProps) {
  const [sortBy, setSortBy] = useState<SortBy>('seats');
  const [viewMode, setViewMode] = useState<ViewMode>('comparison');
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);

  const sortedTeams = [...teamMetrics].sort((a, b) => {
    switch (sortBy) {
      case 'activeRate':
        return b.activeRate - a.activeRate;
      case 'trend':
        const trendOrder = { improving: 0, stable: 1, declining: 2 };
        return trendOrder[a.trend] - trendOrder[b.trend];
      default:
        return b.totalSeats - a.totalSeats;
    }
  });

  const selectedTeamData = selectedTeam 
    ? teamMetrics.find(t => t.name === selectedTeam)
    : null;

  const comparisonChartData = sortedTeams.slice(0, 10).map(team => ({
    name: team.name.length > 15 ? team.name.slice(0, 15) + '...' : team.name,
    fullName: team.name,
    activeRate: Math.round(team.activeRate),
    totalSeats: team.totalSeats,
    activeUsers: team.activeUsers,
    dormantUsers: team.dormantUsers,
  }));

  const radarData = selectedTeamData ? [
    { metric: 'Active Rate', value: selectedTeamData.activeRate, fullMark: 100 },
    { metric: 'Recent (0-14d)', value: ((selectedTeamData.activityDistribution['0-7'] + selectedTeamData.activityDistribution['8-14']) / selectedTeamData.totalSeats) * 100, fullMark: 100 },
    { metric: 'IDE Usage', value: (selectedTeamData.surfaceDistribution['Copilot in the IDE'] / selectedTeamData.totalSeats) * 100, fullMark: 100 },
    { metric: 'Chat Usage', value: (selectedTeamData.surfaceDistribution['Copilot Chat'] / selectedTeamData.totalSeats) * 100, fullMark: 100 },
    { metric: 'Low Dormancy', value: 100 - ((selectedTeamData.dormantUsers / selectedTeamData.totalSeats) * 100), fullMark: 100 },
  ] : [];

  const handleTeamClick = (teamName: string) => {
    setSelectedTeam(teamName);
    setViewMode('details');
    onTeamSelect?.(teamName);
  };

  if (teamMetrics.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <ChartBar className="w-4 h-4" weight="duotone" />
            Team Trend Comparison
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="text-sm">No department/team data available.</p>
            <p className="text-xs mt-1">Add a department column to your CSV for team analysis.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.5 }}
      className="space-y-4"
    >
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <ChartBar className="w-4 h-4" weight="duotone" />
              Team Trend Comparison
              <Badge variant="secondary" className="text-[10px] ml-1">
                {teamMetrics.length} team{teamMetrics.length !== 1 ? 's' : ''}
              </Badge>
            </CardTitle>
            <div className="flex items-center gap-2">
              <Select value={viewMode} onValueChange={(v) => setViewMode(v as ViewMode)}>
                <SelectTrigger className="w-[130px] h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="comparison">Comparison</SelectItem>
                  <SelectItem value="details">Team Details</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortBy)}>
                <SelectTrigger className="w-[120px] h-8 text-xs">
                  <ArrowsDownUp className="w-3 h-3 mr-1" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="seats">By Size</SelectItem>
                  <SelectItem value="activeRate">By Active %</SelectItem>
                  <SelectItem value="trend">By Trend</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <AnimatePresence mode="wait">
            {viewMode === 'comparison' ? (
              <motion.div
                key="comparison"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={comparisonChartData} layout="vertical" margin={{ left: 10, right: 20 }}>
                      <XAxis type="number" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} domain={[0, 100]} unit="%" />
                      <YAxis
                        type="category"
                        dataKey="name"
                        tick={{ fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                        width={100}
                      />
                      <RechartsTooltip
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const data = payload[0].payload;
                          return (
                            <div className="bg-popover text-popover-foreground border rounded-md shadow-md px-3 py-2 text-xs">
                              <p className="font-medium">{data.fullName}</p>
                              <p className="text-muted-foreground">{data.activeRate}% active rate</p>
                              <p className="text-muted-foreground">{data.activeUsers} / {data.totalSeats} active</p>
                            </div>
                          );
                        }}
                      />
                      <Bar 
                        dataKey="activeRate" 
                        radius={[0, 4, 4, 0]} 
                        animationDuration={500}
                        onClick={(data) => handleTeamClick(data.fullName)}
                        cursor="pointer"
                      >
                        {comparisonChartData.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
                  {sortedTeams.map((team) => {
                    const TrendIcon = TREND_CONFIG[team.trend].icon;
                    return (
                      <TooltipProvider key={team.name}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={() => handleTeamClick(team.name)}
                              className={cn(
                                'p-3 rounded-lg border text-left transition-all hover:shadow-md',
                                'hover:border-primary/50 focus:outline-none focus:ring-2 focus:ring-ring',
                                selectedTeam === team.name && 'border-primary bg-primary/5'
                              )}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-xs font-medium truncate max-w-[80%]">{team.name}</span>
                                <TrendIcon className={cn('w-3.5 h-3.5 flex-shrink-0', TREND_CONFIG[team.trend].color)} weight="bold" />
                              </div>
                              <div className="text-lg font-semibold">{Math.round(team.activeRate)}%</div>
                              <div className="text-[10px] text-muted-foreground">{team.totalSeats} seats</div>
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="font-medium">{team.name}</p>
                            <p>{team.activeUsers} active / {team.totalSeats} total</p>
                            <p className={TREND_CONFIG[team.trend].color}>{TREND_CONFIG[team.trend].label}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="details"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                <div className="flex items-center gap-2 mb-4">
                  <Select 
                    value={selectedTeam || ''} 
                    onValueChange={(v) => {
                      setSelectedTeam(v);
                      onTeamSelect?.(v);
                    }}
                  >
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Select a team..." />
                    </SelectTrigger>
                    <SelectContent>
                      {sortedTeams.map(team => (
                        <SelectItem key={team.name} value={team.name}>
                          {team.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedTeamData ? (
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 rounded-lg bg-muted/50">
                          <div className="text-xs text-muted-foreground mb-1">Total Seats</div>
                          <div className="text-xl font-semibold">{selectedTeamData.totalSeats}</div>
                        </div>
                        <div className="p-3 rounded-lg bg-muted/50">
                          <div className="text-xs text-muted-foreground mb-1">Active Rate</div>
                          <div className="text-xl font-semibold text-copilot-green">{Math.round(selectedTeamData.activeRate)}%</div>
                        </div>
                        <div className="p-3 rounded-lg bg-muted/50">
                          <div className="text-xs text-muted-foreground mb-1">Active (30d)</div>
                          <div className="text-xl font-semibold">{selectedTeamData.activeUsers}</div>
                        </div>
                        <div className="p-3 rounded-lg bg-muted/50">
                          <div className="text-xs text-muted-foreground mb-1">Dormant (60+d)</div>
                          <div className="text-xl font-semibold text-dormant-coral">{selectedTeamData.dormantUsers}</div>
                        </div>
                      </div>

                      <div className={cn(
                        'p-3 rounded-lg flex items-center gap-3',
                        TREND_CONFIG[selectedTeamData.trend].bgColor
                      )}>
                        {(() => {
                          const TrendIcon = TREND_CONFIG[selectedTeamData.trend].icon;
                          return <TrendIcon className={cn('w-5 h-5', TREND_CONFIG[selectedTeamData.trend].color)} weight="bold" />;
                        })()}
                        <div>
                          <div className={cn('text-sm font-medium', TREND_CONFIG[selectedTeamData.trend].color)}>
                            {TREND_CONFIG[selectedTeamData.trend].label} Trend
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Based on activity distribution and dormancy rate
                          </div>
                        </div>
                      </div>

                      <div>
                        <div className="text-xs font-medium mb-2">Activity Distribution</div>
                        <div className="space-y-1.5">
                          {Object.entries(selectedTeamData.activityDistribution)
                            .filter(([key]) => key !== 'unknown' || selectedTeamData.activityDistribution.unknown > 0)
                            .map(([bucket, count]) => {
                              const percentage = (count / selectedTeamData.totalSeats) * 100;
                              return (
                                <div key={bucket} className="flex items-center gap-2">
                                  <div className="w-16 text-[10px] text-muted-foreground">{bucket} days</div>
                                  <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden">
                                    <div
                                      className="h-full rounded-full transition-all duration-500"
                                      style={{
                                        width: `${percentage}%`,
                                        backgroundColor: ACTIVITY_COLORS[bucket as ActivityBucket],
                                      }}
                                    />
                                  </div>
                                  <div className="w-10 text-[10px] text-right">{count}</div>
                                </div>
                              );
                            })}
                        </div>
                      </div>
                    </div>

                    <div className="h-[280px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                          <PolarGrid stroke="oklch(0.8 0.01 250)" />
                          <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10 }} />
                          <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 9 }} />
                          <Radar
                            name={selectedTeamData.name}
                            dataKey="value"
                            stroke="oklch(0.62 0.17 150)"
                            fill="oklch(0.62 0.17 150)"
                            fillOpacity={0.4}
                          />
                          <Legend wrapperStyle={{ fontSize: 11 }} />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p className="text-sm">Select a team to view detailed metrics</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>

      <TeamTrendSummary teamMetrics={teamMetrics} />
    </motion.div>
  );
}

function TeamTrendSummary({ teamMetrics }: { teamMetrics: TeamMetrics[] }) {
  const improvingCount = teamMetrics.filter(t => t.trend === 'improving').length;
  const stableCount = teamMetrics.filter(t => t.trend === 'stable').length;
  const decliningCount = teamMetrics.filter(t => t.trend === 'declining').length;

  const topTeam = [...teamMetrics].sort((a, b) => b.activeRate - a.activeRate)[0];
  const bottomTeam = [...teamMetrics].sort((a, b) => a.activeRate - b.activeRate)[0];

  const avgActiveRate = teamMetrics.reduce((sum, t) => sum + t.activeRate, 0) / teamMetrics.length;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">Team Insights</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            <div className="text-xs font-medium text-muted-foreground">Trend Distribution</div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <TrendUp className="w-4 h-4 text-copilot-green" weight="bold" />
                <span className="text-sm font-medium">{improvingCount}</span>
              </div>
              <div className="flex items-center gap-1">
                <Minus className="w-4 h-4 text-info-blue" weight="bold" />
                <span className="text-sm font-medium">{stableCount}</span>
              </div>
              <div className="flex items-center gap-1">
                <TrendDown className="w-4 h-4 text-dormant-coral" weight="bold" />
                <span className="text-sm font-medium">{decliningCount}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-medium text-muted-foreground">Top Performer</div>
            <div>
              <div className="text-sm font-medium truncate">{topTeam?.name}</div>
              <div className="text-xs text-copilot-green">{Math.round(topTeam?.activeRate || 0)}% active</div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-medium text-muted-foreground">Needs Attention</div>
            <div>
              <div className="text-sm font-medium truncate">{bottomTeam?.name}</div>
              <div className="text-xs text-dormant-coral">{Math.round(bottomTeam?.activeRate || 0)}% active</div>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Organization Average Active Rate</span>
            <span className="font-medium">{Math.round(avgActiveRate)}%</span>
          </div>
          <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-copilot-green rounded-full transition-all duration-500"
              style={{ width: `${avgActiveRate}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
