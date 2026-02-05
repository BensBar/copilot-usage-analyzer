import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { DownloadSimple, Funnel, MagnifyingGlass, UsersThree } from '@phosphor-icons/react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import type { CopilotUser, UserCohort } from '@/lib/types';
import { exportUsersToCSV, formatCohort } from '@/lib/export';
import { cn } from '@/lib/utils';

interface ActionCenterProps {
  users: CopilotUser[];
  initialCohort?: UserCohort;
}

const COHORT_OPTIONS: { value: UserCohort | 'all'; label: string }[] = [
  { value: 'all', label: 'All Users' },
  { value: 'dormant', label: 'Reclaim Candidates (Dormant)' },
  { value: 'shelfware', label: 'Enablement Candidates' },
  { value: 'at-risk', label: 'At Risk Users' },
  { value: 'active', label: 'Active Users' },
  { value: 'data-quality', label: 'Data Quality Issues' },
];

const cohortBadgeStyles: Record<UserCohort, string> = {
  active: 'bg-copilot-green-light text-copilot-green border-copilot-green/20',
  'at-risk': 'bg-warning-amber-light text-warning-amber border-warning-amber/20',
  dormant: 'bg-dormant-coral-light text-dormant-coral border-dormant-coral/20',
  shelfware: 'bg-warning-amber-light text-warning-amber border-warning-amber/20',
  'data-quality': 'bg-muted text-muted-foreground border-border',
};

export function ActionCenter({ users, initialCohort }: ActionCenterProps) {
  const [selectedCohort, setSelectedCohort] = useState<UserCohort | 'all'>(initialCohort || 'all');
  const [selectedTeam, setSelectedTeam] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<'identifier' | 'daysSinceActivity' | 'cohort' | 'department'>('daysSinceActivity');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const teams = useMemo(() => {
    const teamSet = new Set<string>();
    users.forEach(u => {
      if (u.department) teamSet.add(u.department);
    });
    return Array.from(teamSet).sort();
  }, [users]);

  const hasDepartmentData = teams.length > 0;

  const filteredUsers = useMemo(() => {
    let result = users;

    if (selectedCohort !== 'all') {
      result = result.filter(u => u.cohort === selectedCohort);
    }

    if (selectedTeam !== 'all') {
      result = result.filter(u => u.department === selectedTeam);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(u => 
        u.identifier.toLowerCase().includes(query) ||
        (u.department && u.department.toLowerCase().includes(query))
      );
    }

    result = [...result].sort((a, b) => {
      let comparison = 0;
      if (sortField === 'identifier') {
        comparison = a.identifier.localeCompare(b.identifier);
      } else if (sortField === 'daysSinceActivity') {
        const aVal = a.daysSinceActivity ?? 999999;
        const bVal = b.daysSinceActivity ?? 999999;
        comparison = aVal - bVal;
      } else if (sortField === 'cohort') {
        comparison = a.cohort.localeCompare(b.cohort);
      } else if (sortField === 'department') {
        const aVal = a.department ?? '';
        const bVal = b.department ?? '';
        comparison = aVal.localeCompare(bVal);
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [users, selectedCohort, selectedTeam, searchQuery, sortField, sortDirection]);

  const handleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortDirection(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleExport = () => {
    const cohortLabel = selectedCohort === 'all' ? 'all-users' : selectedCohort;
    const teamLabel = selectedTeam !== 'all' ? `-${selectedTeam.replace(/\s+/g, '-').toLowerCase()}` : '';
    const filename = `copilot-${cohortLabel}${teamLabel}-${new Date().toISOString().split('T')[0]}.csv`;
    exportUsersToCSV(filteredUsers, filename);
    toast.success('CSV opened in new tab - right-click to save');
  };

  const cohortCounts = useMemo(() => {
    const baseUsers = selectedTeam !== 'all' ? users.filter(u => u.department === selectedTeam) : users;
    const counts: Record<UserCohort | 'all', number> = {
      all: baseUsers.length,
      active: 0,
      'at-risk': 0,
      dormant: 0,
      shelfware: 0,
      'data-quality': 0,
    };
    baseUsers.forEach(u => counts[u.cohort]++);
    return counts;
  }, [users, selectedTeam]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <CardTitle className="text-sm font-medium text-foreground">Action Center</CardTitle>
            <Button variant="outline" size="sm" onClick={handleExport} disabled={filteredUsers.length === 0}>
              <DownloadSimple className="w-4 h-4 mr-1.5" />
              Export CSV
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="flex items-center gap-2 flex-1">
              <Funnel className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <Select value={selectedCohort} onValueChange={(v) => setSelectedCohort(v as UserCohort | 'all')}>
                <SelectTrigger className="w-full sm:w-[260px] text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {COHORT_OPTIONS.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label} ({cohortCounts[opt.value]})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {hasDepartmentData && (
              <div className="flex items-center gap-2">
                <UsersThree className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <Select value={selectedTeam} onValueChange={setSelectedTeam}>
                  <SelectTrigger className="w-full sm:w-[160px] text-sm">
                    <SelectValue placeholder="All Teams" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Teams</SelectItem>
                    {teams.map(team => (
                      <SelectItem key={team} value={team}>
                        {team}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="relative flex-1 max-w-xs">
              <MagnifyingGlass className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 text-sm"
                id="search-users"
              />
            </div>
          </div>

          <div className="border rounded-md overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50 text-xs font-medium"
                    onClick={() => handleSort('identifier')}
                  >
                    User {sortField === 'identifier' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </TableHead>
                  {hasDepartmentData && (
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50 text-xs font-medium"
                      onClick={() => handleSort('department')}
                    >
                      Team {sortField === 'department' && (sortDirection === 'asc' ? '↑' : '↓')}
                    </TableHead>
                  )}
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50 text-xs font-medium"
                    onClick={() => handleSort('daysSinceActivity')}
                  >
                    Days Inactive {sortField === 'daysSinceActivity' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </TableHead>
                  <TableHead className="text-xs font-medium">Surface</TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50 text-xs font-medium"
                    onClick={() => handleSort('cohort')}
                  >
                    Status {sortField === 'cohort' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={hasDepartmentData ? 5 : 4} className="text-center text-muted-foreground py-8 text-sm">
                      No users match the current filters
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.slice(0, 100).map((user) => (
                    <TableRow key={user.id} className="hover:bg-muted/30">
                      <TableCell className="font-mono text-xs">{user.identifier}</TableCell>
                      {hasDepartmentData && (
                        <TableCell className="text-xs">{user.department || '—'}</TableCell>
                      )}
                      <TableCell>
                        {user.daysSinceActivity !== null ? (
                          <span className={cn(
                            'text-xs font-medium',
                            user.daysSinceActivity <= 30 && 'text-copilot-green',
                            user.daysSinceActivity > 30 && user.daysSinceActivity <= 60 && 'text-warning-amber',
                            user.daysSinceActivity > 60 && 'text-dormant-coral'
                          )}>
                            {user.daysSinceActivity}d
                          </span>
                        ) : (
                          <span className="text-muted-foreground text-xs">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-xs">{user.surfaceBucket}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={cn('text-[10px] font-normal', cohortBadgeStyles[user.cohort])}>
                          {formatCohort(user.cohort)}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {filteredUsers.length > 100 && (
            <p className="text-xs text-muted-foreground mt-3 text-center">
              Showing first 100 of {filteredUsers.length} users. Export CSV for full list.
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
