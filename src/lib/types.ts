export interface CopilotUser {
  id: string;
  identifier: string;
  lastActivity: Date | null;
  lastAuthenticated: Date | null;
  lastSurface: string | null;
  department: string | null;
  daysSinceActivity: number | null;
  daysSinceAuth: number | null;
  activityBucket: ActivityBucket;
  surfaceBucket: SurfaceBucket;
  cohort: UserCohort;
  dataQualityIssues: DataQualityIssue[];
}

export type ActivityBucket = '0-7' | '8-14' | '15-30' | '31-60' | '60+' | 'unknown';

export type SurfaceBucket = 
  | 'Copilot Chat' 
  | 'Copilot in the IDE' 
  | 'Copilot CLI' 
  | 'Copilot on GitHub.com' 
  | 'Unknown';

export type UserCohort = 
  | 'active' 
  | 'at-risk' 
  | 'dormant' 
  | 'shelfware' 
  | 'data-quality';

export type DataQualityIssue = 
  | 'missing-activity-date' 
  | 'unknown-surface' 
  | 'duplicate-user'
  | 'future-date';

export interface ColumnMapping {
  identifier: string | null;
  lastActivity: string | null;
  lastAuthenticated: string | null;
  lastSurface: string | null;
  department: string | null;
}

export interface ParsedCSV {
  headers: string[];
  rows: Record<string, string>[];
}

export interface DataQualityWarning {
  type: DataQualityIssue;
  count: number;
  message: string;
}

export interface ProcessedData {
  users: CopilotUser[];
  metrics: DashboardMetrics;
  warnings: DataQualityWarning[];
  hasAuthData: boolean;
  hasDepartmentData: boolean;
  teamMetrics: TeamMetrics[];
}

export interface DashboardMetrics {
  totalSeats: number;
  activeUsers: number;
  inactiveUsers: number;
  dormantUsers: number;
  authButInactive: number;
  activeRate: number;
  activityDistribution: Record<ActivityBucket, number>;
  surfaceDistribution: Record<SurfaceBucket, number>;
  cohortCounts: Record<UserCohort, number>;
}

export interface TeamMetrics {
  name: string;
  totalSeats: number;
  activeUsers: number;
  inactiveUsers: number;
  dormantUsers: number;
  activeRate: number;
  avgDaysSinceActivity: number;
  activityDistribution: Record<ActivityBucket, number>;
  surfaceDistribution: Record<SurfaceBucket, number>;
  cohortCounts: Record<UserCohort, number>;
  trend: 'improving' | 'stable' | 'declining';
}

export interface Insight {
  type: 'success' | 'warning' | 'danger' | 'info';
  message: string;
}

export interface RecommendedAction {
  title: string;
  description: string;
  cohort: UserCohort;
  userCount: number;
}
