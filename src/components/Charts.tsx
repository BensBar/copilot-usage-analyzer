import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { motion } from 'framer-motion';
import type { ActivityBucket, SurfaceBucket } from '@/lib/types';

interface ActivityChartProps {
  data: Record<ActivityBucket, number>;
}

const ACTIVITY_COLORS: Record<ActivityBucket, string> = {
  '0-7': '#3cb371',
  '8-14': '#5ece5e',
  '15-30': '#7ed67e',
  '31-60': '#daa520',
  '60+': '#cd5c5c',
  'unknown': '#9ca3af',
};

const ACTIVITY_LABELS: Record<ActivityBucket, string> = {
  '0-7': '0-7 days',
  '8-14': '8-14 days',
  '15-30': '15-30 days',
  '31-60': '31-60 days',
  '60+': '60+ days',
  'unknown': 'Unknown',
};

export function ActivityDistributionChart({ data }: ActivityChartProps) {
  const chartData = Object.entries(data)
    .filter(([key]) => key !== 'unknown' || data.unknown > 0)
    .map(([bucket, count]) => ({
      bucket,
      label: ACTIVITY_LABELS[bucket as ActivityBucket],
      count,
      color: ACTIVITY_COLORS[bucket as ActivityBucket],
    }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Days Since Last Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 20 }}>
                <XAxis type="number" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis
                  type="category"
                  dataKey="label"
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={80}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const data = payload[0].payload;
                    return (
                      <div className="bg-popover text-popover-foreground border rounded-md shadow-md px-3 py-2 text-xs">
                        <p className="font-medium">{data.label}</p>
                        <p className="text-muted-foreground">{data.count.toLocaleString()} users</p>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="count" radius={[0, 4, 4, 0]} animationDuration={500}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

interface SurfaceChartProps {
  data: Record<SurfaceBucket, number>;
}

const SURFACE_COLORS: Record<SurfaceBucket, string> = {
  'Copilot Chat': '#6366f1',
  'Copilot in the IDE': '#3cb371',
  'Copilot CLI': '#06b6d4',
  'Copilot on GitHub.com': '#8b5cf6',
  'Unknown': '#9ca3af',
};

export function SurfaceDistributionChart({ data }: SurfaceChartProps) {
  const chartData = Object.entries(data)
    .filter(([, count]) => count > 0)
    .sort(([, a], [, b]) => b - a)
    .map(([surface, count]) => ({
      surface,
      count,
      color: SURFACE_COLORS[surface as SurfaceBucket],
    }));

  if (chartData.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Copilot Surfaces</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground py-8 text-center">
            No surface data available
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
    >
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Copilot Surfaces</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 20 }}>
                <XAxis type="number" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis
                  type="category"
                  dataKey="surface"
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={120}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const data = payload[0].payload;
                    return (
                      <div className="bg-popover text-popover-foreground border rounded-md shadow-md px-3 py-2 text-xs">
                        <p className="font-medium">{data.surface}</p>
                        <p className="text-muted-foreground">{data.count.toLocaleString()} users</p>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="count" radius={[0, 4, 4, 0]} animationDuration={500}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
