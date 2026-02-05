import type { ParsedCSV, ColumnMapping } from './types';

const SAMPLE_USERS = [
  { login: 'alice.dev', activity: 2, surface: 'vscode', auth: 1, department: 'Engineering' },
  { login: 'bob.code', activity: 5, surface: 'jetbrains', auth: 3, department: 'Engineering' },
  { login: 'charlie.eng', activity: 1, surface: 'copilot chat', auth: 1, department: 'Engineering' },
  { login: 'diana.dev', activity: 12, surface: 'vscode', auth: 10, department: 'Engineering' },
  { login: 'eve.senior', activity: 8, surface: 'github.com', auth: 5, department: 'Engineering' },
  { login: 'frank.lead', activity: 3, surface: 'vscode', auth: 2, department: 'Engineering' },
  { login: 'grace.pm', activity: 25, surface: 'github.com', auth: 20, department: 'Product' },
  { login: 'henry.qa', activity: 18, surface: 'vscode', auth: 15, department: 'QA' },
  { login: 'iris.data', activity: 4, surface: 'jetbrains', auth: 3, department: 'Data' },
  { login: 'jack.ops', activity: 35, surface: 'cli', auth: 30, department: 'DevOps' },
  { login: 'kate.sec', activity: 45, surface: 'vscode', auth: 40, department: 'Security' },
  { login: 'leo.intern', activity: 70, surface: 'vscode', auth: 5, department: 'Engineering' },
  { login: 'maya.design', activity: 90, surface: 'github.com', auth: 85, department: 'Design' },
  { login: 'noah.backend', activity: 6, surface: 'neovim', auth: 4, department: 'Engineering' },
  { login: 'olivia.front', activity: 2, surface: 'vscode', auth: 1, department: 'Engineering' },
  { login: 'peter.full', activity: 14, surface: 'jetbrains', auth: 12, department: 'Engineering' },
  { login: 'quinn.ml', activity: 9, surface: 'vscode', auth: 7, department: 'Data' },
  { login: 'rachel.api', activity: 22, surface: 'vscode', auth: 20, department: 'Engineering' },
  { login: 'sam.mobile', activity: 55, surface: 'xcode', auth: 50, department: 'Mobile' },
  { login: 'tina.cloud', activity: 3, surface: 'cli', auth: 2, department: 'DevOps' },
  { login: 'uma.support', activity: 65, surface: 'github.com', auth: 60, department: 'Support' },
  { login: 'victor.arch', activity: 11, surface: 'vscode', auth: 8, department: 'Engineering' },
  { login: 'wendy.test', activity: 28, surface: 'jetbrains', auth: 25, department: 'QA' },
  { login: 'xander.dev', activity: 1, surface: 'copilot chat', auth: 1, department: 'Engineering' },
  { login: 'yara.lead', activity: 7, surface: 'vscode', auth: 5, department: 'Engineering' },
  { login: 'zack.junior', activity: 16, surface: 'vscode', auth: 14, department: 'Engineering' },
  { login: 'amy.senior', activity: 4, surface: 'jetbrains', auth: 3, department: 'Engineering' },
  { login: 'brian.staff', activity: 2, surface: 'vscode', auth: 1, department: 'Engineering' },
  { login: 'carol.mgr', activity: 38, surface: 'github.com', auth: 35, department: 'Product' },
  { login: 'david.new', activity: 75, surface: 'vscode', auth: 3, department: 'Engineering' },
  { login: 'emma.analyst', activity: 19, surface: 'github.com', auth: 17, department: 'Data' },
  { login: 'finn.devrel', activity: 5, surface: 'copilot chat', auth: 4, department: 'DevRel' },
  { login: 'gina.sre', activity: 10, surface: 'cli', auth: 8, department: 'DevOps' },
  { login: 'hugo.platform', activity: 33, surface: 'vscode', auth: 30, department: 'Engineering' },
  { login: 'ivy.research', activity: 48, surface: 'jetbrains', auth: 45, department: 'Research' },
  { login: 'james.contractor', activity: 85, surface: 'vscode', auth: 80, department: 'Engineering' },
  { login: 'kim.temp', activity: null, surface: null, auth: 5, department: 'Engineering' },
  { login: 'luke.onboard', activity: null, surface: null, auth: 2, department: 'Engineering' },
  { login: 'mia.remote', activity: 6, surface: 'vscode', auth: 4, department: 'Engineering' },
  { login: 'nick.hybrid', activity: 13, surface: 'jetbrains', auth: 11, department: 'Engineering' },
];

function formatDate(daysAgo: number | null): string {
  if (daysAgo === null) return '';
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().split('T')[0];
}

export function generateSampleCSV(): ParsedCSV {
  const headers = ['login', 'last_activity', 'last_authenticated', 'last_surface', 'department'];
  
  const rows = SAMPLE_USERS.map(user => ({
    'login': user.login,
    'last_activity': formatDate(user.activity),
    'last_authenticated': formatDate(user.auth),
    'last_surface': user.surface || '',
    'department': user.department,
  }));

  return { headers, rows };
}

export function getSampleMapping(): ColumnMapping {
  return {
    identifier: 'login',
    lastActivity: 'last_activity',
    lastAuthenticated: 'last_authenticated',
    lastSurface: 'last_surface',
    department: 'department',
  };
}
