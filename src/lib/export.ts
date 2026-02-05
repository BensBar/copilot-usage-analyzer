import type { CopilotUser, UserCohort } from './types';

export function exportUsersToCSV(users: CopilotUser[], filename: string): void {
  const hasDepartmentData = users.some(u => u.department !== null);
  
  const headers = [
    'Identifier',
    ...(hasDepartmentData ? ['Department'] : []),
    'Last Activity',
    'Days Since Activity',
    'Last Authenticated',
    'Days Since Auth',
    'Copilot Surface',
    'Activity Bucket',
    'Cohort',
    'Data Quality Issues',
  ];

  const rows = users.map(user => [
    user.identifier,
    ...(hasDepartmentData ? [user.department || ''] : []),
    user.lastActivity?.toISOString().split('T')[0] || '',
    user.daysSinceActivity?.toString() || '',
    user.lastAuthenticated?.toISOString().split('T')[0] || '',
    user.daysSinceAuth?.toString() || '',
    user.surfaceBucket,
    user.activityBucket,
    formatCohort(user.cohort),
    user.dataQualityIssues.join('; '),
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',')),
  ].join('\n');

  downloadFile(csvContent, filename, 'text/csv');
}

export function formatCohort(cohort: UserCohort): string {
  const labels: Record<UserCohort, string> = {
    'active': 'Active',
    'at-risk': 'At Risk',
    'dormant': 'Dormant',
    'shelfware': 'Likely Shelfware',
    'data-quality': 'Data Quality Issue',
  };
  return labels[cohort];
}

function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function exportDashboardToPNG(elementId: string, filename: string): Promise<void> {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error('Dashboard element not found');
  }

  const { default: html2canvas } = await import('html2canvas');
  
  const canvas = await html2canvas(element, {
    backgroundColor: '#ffffff',
    scale: 2,
    logging: false,
    useCORS: true,
  });

  const dataUrl = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
