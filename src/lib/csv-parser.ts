import type { ParsedCSV, ColumnMapping } from './types';

export function parseCSV(text: string): ParsedCSV {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) {
    return { headers: [], rows: [] };
  }

  const headers = parseCSVLine(lines[0]);
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const values = parseCSVLine(line);
    const row: Record<string, string> = {};
    
    headers.forEach((header, index) => {
      row[header] = values[index] || '';
    });
    
    rows.push(row);
  }

  return { headers, rows };
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        current += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        current += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
  }

  result.push(current.trim());
  return result;
}

const IDENTIFIER_PATTERNS = [
  /^login$/i,
  /^user$/i,
  /^username$/i,
  /^user[_\s-]?name$/i,
  /^email$/i,
  /^user[_\s-]?id$/i,
  /^member$/i,
  /^github[_\s-]?login$/i,
  /^assignee$/i,
];

const ACTIVITY_PATTERNS = [
  /last[_\s-]?activity/i,
  /activity[_\s-]?date/i,
  /last[_\s-]?active/i,
  /last[_\s-]?used/i,
  /activity[_\s-]?at/i,
  /last[_\s-]?seen/i,
];

const AUTH_PATTERNS = [
  /last[_\s-]?auth/i,
  /auth[_\s-]?date/i,
  /last[_\s-]?login/i,
  /last[_\s-]?sign[_\s-]?in/i,
  /authenticated[_\s-]?at/i,
];

const SURFACE_PATTERNS = [
  /surface/i,
  /editor/i,
  /platform/i,
  /client/i,
  /last[_\s-]?surface/i,
  /copilot[_\s-]?editor/i,
];

const DEPARTMENT_PATTERNS = [
  /^department$/i,
  /^team$/i,
  /^group$/i,
  /^org$/i,
  /^organization$/i,
  /^division$/i,
  /^unit$/i,
  /^squad$/i,
  /^business[_\s-]?unit$/i,
  /^cost[_\s-]?center$/i,
  /^dept$/i,
];

export function autoDetectColumns(headers: string[]): ColumnMapping {
  const mapping: ColumnMapping = {
    identifier: null,
    lastActivity: null,
    lastAuthenticated: null,
    lastSurface: null,
    department: null,
  };

  for (const header of headers) {
    const normalizedHeader = header.toLowerCase().trim();
    
    if (!mapping.identifier && IDENTIFIER_PATTERNS.some(p => p.test(normalizedHeader))) {
      mapping.identifier = header;
    }
    
    if (!mapping.lastActivity && ACTIVITY_PATTERNS.some(p => p.test(normalizedHeader))) {
      mapping.lastActivity = header;
    }
    
    if (!mapping.lastAuthenticated && AUTH_PATTERNS.some(p => p.test(normalizedHeader))) {
      mapping.lastAuthenticated = header;
    }
    
    if (!mapping.lastSurface && SURFACE_PATTERNS.some(p => p.test(normalizedHeader))) {
      mapping.lastSurface = header;
    }
    
    if (!mapping.department && DEPARTMENT_PATTERNS.some(p => p.test(normalizedHeader))) {
      mapping.department = header;
    }
  }

  return mapping;
}

export function isMappingComplete(mapping: ColumnMapping): boolean {
  return mapping.identifier !== null && mapping.lastActivity !== null;
}

export function getMappingConfidence(mapping: ColumnMapping): number {
  let score = 0;
  if (mapping.identifier) score += 40;
  if (mapping.lastActivity) score += 40;
  if (mapping.lastAuthenticated) score += 10;
  if (mapping.lastSurface) score += 10;
  return score;
}
