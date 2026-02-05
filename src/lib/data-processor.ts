import type {
  CopilotUser,
  ColumnMapping,
  ParsedCSV,
  ProcessedData,
  ActivityBucket,
  SurfaceBucket,
  UserCohort,
  DataQualityIssue,
  DataQualityWarning,
  DashboardMetrics,
} from './types';

const SURFACE_MAPPINGS: Record<string, SurfaceBucket> = {
  'chat': 'Copilot Chat',
  'copilot chat': 'Copilot Chat',
  'github copilot chat': 'Copilot Chat',
  'vscode-chat': 'Copilot Chat',
  'jetbrains-chat': 'Copilot Chat',
  
  'ide': 'Copilot in the IDE',
  'vscode': 'Copilot in the IDE',
  'vs code': 'Copilot in the IDE',
  'visual studio code': 'Copilot in the IDE',
  'jetbrains': 'Copilot in the IDE',
  'neovim': 'Copilot in the IDE',
  'vim': 'Copilot in the IDE',
  'editor': 'Copilot in the IDE',
  'visual studio': 'Copilot in the IDE',
  'xcode': 'Copilot in the IDE',
  'intellij': 'Copilot in the IDE',
  'pycharm': 'Copilot in the IDE',
  'webstorm': 'Copilot in the IDE',
  'phpstorm': 'Copilot in the IDE',
  'rider': 'Copilot in the IDE',
  'goland': 'Copilot in the IDE',
  'rubymine': 'Copilot in the IDE',
  'clion': 'Copilot in the IDE',
  'android studio': 'Copilot in the IDE',
  'azure data studio': 'Copilot in the IDE',
  
  'cli': 'Copilot CLI',
  'command line': 'Copilot CLI',
  'terminal': 'Copilot CLI',
  'shell': 'Copilot CLI',
  'github copilot cli': 'Copilot CLI',
  'copilot cli': 'Copilot CLI',
  'ghcs': 'Copilot CLI',
  
  'github.com': 'Copilot on GitHub.com',
  'github': 'Copilot on GitHub.com',
  'web': 'Copilot on GitHub.com',
  'browser': 'Copilot on GitHub.com',
  'dotcom': 'Copilot on GitHub.com',
  'github web': 'Copilot on GitHub.com',
  'copilot workspace': 'Copilot on GitHub.com',
};

function normalizeSurface(surface: string | null): SurfaceBucket {
  if (!surface) return 'Unknown';
  
  const normalized = surface.toLowerCase().trim();
  
  for (const [pattern, bucket] of Object.entries(SURFACE_MAPPINGS)) {
    if (normalized.includes(pattern) || pattern.includes(normalized)) {
      return bucket;
    }
  }
  
  return 'Unknown';
}

function parseDate(dateStr: string | null): Date | null {
  if (!dateStr || dateStr.trim() === '') return null;
  
  const cleaned = dateStr.trim();
  const date = new Date(cleaned);
  
  if (isNaN(date.getTime())) {
    const parts = cleaned.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
    if (parts) {
      const [, first, second, year] = parts;
      const fullYear = year.length === 2 ? `20${year}` : year;
      const attempt1 = new Date(`${fullYear}-${first.padStart(2, '0')}-${second.padStart(2, '0')}`);
      if (!isNaN(attempt1.getTime())) return attempt1;
      
      const attempt2 = new Date(`${fullYear}-${second.padStart(2, '0')}-${first.padStart(2, '0')}`);
      if (!isNaN(attempt2.getTime())) return attempt2;
    }
    return null;
  }
  
  return date;
}

function getDaysSince(date: Date | null, now: Date): number | null {
  if (!date) return null;
  const diffMs = now.getTime() - date.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

function getActivityBucket(days: number | null): ActivityBucket {
  if (days === null) return 'unknown';
  if (days <= 7) return '0-7';
  if (days <= 14) return '8-14';
  if (days <= 30) return '15-30';
  if (days <= 60) return '31-60';
  return '60+';
}

function getCohort(
  daysSinceActivity: number | null,
  daysSinceAuth: number | null,
  hasDataQualityIssues: boolean
): UserCohort {
  if (hasDataQualityIssues && daysSinceActivity === null) {
    return 'data-quality';
  }
  
  if (daysSinceAuth !== null && daysSinceAuth <= 30 && 
      (daysSinceActivity === null || daysSinceActivity > 60)) {
    return 'shelfware';
  }
  
  if (daysSinceActivity === null) return 'data-quality';
  if (daysSinceActivity <= 30) return 'active';
  if (daysSinceActivity <= 60) return 'at-risk';
  return 'dormant';
}

export function processData(
  csv: ParsedCSV,
  mapping: ColumnMapping
): ProcessedData {
  const now = new Date();
  const seenIdentifiers = new Set<string>();
  const duplicates = new Set<string>();
  const users: CopilotUser[] = [];
  
  let missingActivityCount = 0;
  let unknownSurfaceCount = 0;
  let futureDateCount = 0;

  for (let i = 0; i < csv.rows.length; i++) {
    const row = csv.rows[i];
    const identifier = mapping.identifier ? row[mapping.identifier]?.trim() : '';
    
    if (!identifier) continue;

    const dataQualityIssues: DataQualityIssue[] = [];
    
    if (seenIdentifiers.has(identifier.toLowerCase())) {
      duplicates.add(identifier.toLowerCase());
      dataQualityIssues.push('duplicate-user');
    }
    seenIdentifiers.add(identifier.toLowerCase());

    const lastActivity = mapping.lastActivity ? parseDate(row[mapping.lastActivity]) : null;
    const lastAuthenticated = mapping.lastAuthenticated ? parseDate(row[mapping.lastAuthenticated]) : null;
    const lastSurface = mapping.lastSurface ? row[mapping.lastSurface] : null;

    if (!lastActivity) {
      missingActivityCount++;
      dataQualityIssues.push('missing-activity-date');
    }
    
    if (lastActivity && lastActivity > now) {
      futureDateCount++;
      dataQualityIssues.push('future-date');
    }

    const surfaceBucket = normalizeSurface(lastSurface);
    if (lastSurface && surfaceBucket === 'Unknown') {
      unknownSurfaceCount++;
      dataQualityIssues.push('unknown-surface');
    }

    const daysSinceActivity = getDaysSince(lastActivity, now);
    const daysSinceAuth = getDaysSince(lastAuthenticated, now);

    users.push({
      id: `user-${i}`,
      identifier,
      lastActivity,
      lastAuthenticated,
      lastSurface,
      daysSinceActivity,
      daysSinceAuth,
      activityBucket: getActivityBucket(daysSinceActivity),
      surfaceBucket,
      cohort: getCohort(daysSinceActivity, daysSinceAuth, dataQualityIssues.includes('missing-activity-date')),
      dataQualityIssues,
    });
  }

  const warnings: DataQualityWarning[] = [];
  
  if (missingActivityCount > 0) {
    warnings.push({
      type: 'missing-activity-date',
      count: missingActivityCount,
      message: `${missingActivityCount} user${missingActivityCount === 1 ? '' : 's'} missing activity date`,
    });
  }
  
  if (unknownSurfaceCount > 0) {
    warnings.push({
      type: 'unknown-surface',
      count: unknownSurfaceCount,
      message: `${unknownSurfaceCount} user${unknownSurfaceCount === 1 ? '' : 's'} with unknown Copilot surface`,
    });
  }
  
  if (duplicates.size > 0) {
    warnings.push({
      type: 'duplicate-user',
      count: duplicates.size,
      message: `${duplicates.size} duplicate user identifier${duplicates.size === 1 ? '' : 's'} found`,
    });
  }
  
  if (futureDateCount > 0) {
    warnings.push({
      type: 'future-date',
      count: futureDateCount,
      message: `${futureDateCount} user${futureDateCount === 1 ? '' : 's'} with future dates`,
    });
  }

  const metrics = computeMetrics(users, mapping.lastAuthenticated !== null);

  return {
    users,
    metrics,
    warnings,
    hasAuthData: mapping.lastAuthenticated !== null,
  };
}

function computeMetrics(users: CopilotUser[], hasAuthData: boolean): DashboardMetrics {
  const totalSeats = users.length;
  
  const activityDistribution: Record<ActivityBucket, number> = {
    '0-7': 0,
    '8-14': 0,
    '15-30': 0,
    '31-60': 0,
    '60+': 0,
    'unknown': 0,
  };

  const surfaceDistribution: Record<SurfaceBucket, number> = {
    'Copilot Chat': 0,
    'Copilot in the IDE': 0,
    'Copilot CLI': 0,
    'Copilot on GitHub.com': 0,
    'Unknown': 0,
  };

  const cohortCounts: Record<UserCohort, number> = {
    'active': 0,
    'at-risk': 0,
    'dormant': 0,
    'shelfware': 0,
    'data-quality': 0,
  };

  let activeUsers = 0;
  let inactiveUsers = 0;
  let dormantUsers = 0;
  let authButInactive = 0;

  for (const user of users) {
    activityDistribution[user.activityBucket]++;
    surfaceDistribution[user.surfaceBucket]++;
    cohortCounts[user.cohort]++;

    if (user.daysSinceActivity !== null) {
      if (user.daysSinceActivity <= 30) {
        activeUsers++;
      } else {
        inactiveUsers++;
        if (user.daysSinceActivity > 60) {
          dormantUsers++;
        }
      }
    }

    if (hasAuthData && user.daysSinceAuth !== null && user.daysSinceAuth <= 30) {
      if (user.daysSinceActivity === null || user.daysSinceActivity > 30) {
        authButInactive++;
      }
    }
  }

  const usersWithActivity = users.filter(u => u.daysSinceActivity !== null).length;
  const activeRate = usersWithActivity > 0 ? (activeUsers / usersWithActivity) * 100 : 0;

  return {
    totalSeats,
    activeUsers,
    inactiveUsers,
    dormantUsers,
    authButInactive,
    activeRate,
    activityDistribution,
    surfaceDistribution,
    cohortCounts,
  };
}
