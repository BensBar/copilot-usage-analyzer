import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { motion } from 'framer-motion';
import type { ActivityBucket, SurfaceBucket } from '@/lib/types';

interface ActivityChartProps {
  data: Record<ActivityBucket, number>;
}

const ACTIVITY_COLORS: Record<ActivityBucket, string> = {
  '0-7': '#2da44e',
  '8-14': '#57ab5a',
  '15-30': '#7ee787',
  '31-60': '#d29922',
  '60+': '#f85149',
  'unknown': '#768390',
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
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.15 }}
    >
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-foreground">Days Since Last Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 5, right: 15 }}>
                <XAxis type="number" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis
                  type="category"
                  dataKey="label"
                  tick={{ fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  width={70}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const data = payload[0].payload;
                    return (
                      <div className="bg-popover text-popover-foreground border rounded shadow-lg px-2.5 py-1.5 text-xs">
                        <p className="font-medium">{data.label}</p>
                        <p className="text-muted-foreground">{data.count.toLocaleString()} users</p>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="count" radius={[0, 3, 3, 0]} animationDuration={400}>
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
  'Copilot Chat': '#8957e5',
  'Copilot in the IDE': '#2da44e',
  'Copilot CLI': '#54aeff',
  'Copilot on GitHub.com': '#bf8700',
  'Unknown': '#768390',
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
          <CardTitle className="text-sm font-medium text-foreground">Copilot Surfaces</CardTitle>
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
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
    >
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-foreground">Copilot Surfaces</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 15, right: 15 }}>
                <XAxis type="number" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis
                  type="category"
                  dataKey="surface"
                  tick={{ fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  width={110}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const data = payload[0].payload;
                    return (
                      <div className="bg-popover text-popover-foreground border rounded shadow-lg px-2.5 py-1.5 text-xs">
                        <p className="font-medium">{data.surface}</p>
                        <p className="text-muted-foreground">{data.count.toLocaleString()} users</p>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="count" radius={[0, 3, 3, 0]} animationDuration={400}>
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
