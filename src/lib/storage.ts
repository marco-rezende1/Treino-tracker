import { WorkoutTemplate, WorkoutLog, TemplateLabel } from '@/types';

const TEMPLATES_KEY = 'treino_templates';
const LOGS_KEY = 'treino_logs';

export function getTemplates(): WorkoutTemplate[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(TEMPLATES_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveTemplate(template: WorkoutTemplate): void {
  const templates = getTemplates();
  const index = templates.findIndex(t => t.label === template.label);
  if (index >= 0) {
    templates[index] = template;
  } else {
    templates.push(template);
  }
  templates.sort((a, b) => a.label.localeCompare(b.label));
  localStorage.setItem(TEMPLATES_KEY, JSON.stringify(templates));
}

export function deleteTemplate(label: TemplateLabel): void {
  const templates = getTemplates().filter(t => t.label !== label);
  localStorage.setItem(TEMPLATES_KEY, JSON.stringify(templates));
}

export function getNextAvailableLabel(templates: WorkoutTemplate[]): TemplateLabel | null {
  const used = new Set(templates.map(t => t.label));
  const all: TemplateLabel[] = ['A', 'B', 'C', 'D', 'E'];
  return all.find(l => !used.has(l)) || null;
}

export function getLogs(): WorkoutLog[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(LOGS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveLog(log: WorkoutLog): void {
  const logs = getLogs();
  logs.push(log);
  localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
}

export function updateLog(log: WorkoutLog): void {
  const logs = getLogs();
  const index = logs.findIndex(l => l.id === log.id);
  if (index < 0) return;
  logs[index] = log;
  localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
}

export function deleteLog(id: string): void {
  const logs = getLogs().filter(l => l.id !== id);
  localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
}

export function getLogById(id: string): WorkoutLog | null {
  return getLogs().find(l => l.id === id) ?? null;
}

export function getLogsByDateRange(days: 7 | 30): WorkoutLog[] {
  const logs = getLogs();
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffStr = cutoff.toISOString().split('T')[0];
  return logs.filter(l => l.date >= cutoffStr).sort((a, b) => a.date.localeCompare(b.date));
}

export interface ExportBundle {
  version: 1;
  exportedAt: string;
  templates: WorkoutTemplate[];
  logs: WorkoutLog[];
}

export function exportData(): ExportBundle {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    templates: getTemplates(),
    logs: getLogs(),
  };
}

export function importData(raw: string): { templates: number; logs: number } {
  const parsed = JSON.parse(raw) as Partial<ExportBundle>;
  if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.templates) || !Array.isArray(parsed.logs)) {
    throw new Error('Arquivo inválido');
  }
  localStorage.setItem(TEMPLATES_KEY, JSON.stringify(parsed.templates));
  localStorage.setItem(LOGS_KEY, JSON.stringify(parsed.logs));
  return { templates: parsed.templates.length, logs: parsed.logs.length };
}
