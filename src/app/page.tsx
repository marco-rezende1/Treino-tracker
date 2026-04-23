'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { WorkoutLog, WorkoutTemplate } from '@/types';
import { getLogs, getLogsByDateRange, getTemplates } from '@/lib/storage';
import { formatDate } from '@/lib/utils';

export default function HomePage() {
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [lastLog, setLastLog] = useState<WorkoutLog | null>(null);
  const [weekLogs, setWeekLogs] = useState<WorkoutLog[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setTemplates(getTemplates());
    const all = getLogs();
    setLastLog(all.length > 0 ? all[all.length - 1] : null);
    setWeekLogs(getLogsByDateRange(7));
    setLoaded(true);
  }, []);

  if (!loaded) return null;

  const weekVolume = weekLogs.reduce((sum, l) => sum + l.totalVolume, 0);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Olá 💪</h1>
        <p className="text-muted text-sm">
          {new Date().toLocaleDateString('pt-BR', {
            weekday: 'long',
            day: '2-digit',
            month: 'long',
          })}
        </p>
      </div>

      {templates.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-6 text-center">
          <p className="text-muted mb-4">
            Você ainda não tem nenhum template de treino.
          </p>
          <Link
            href="/templates"
            className="inline-block px-6 py-3 bg-primary hover:bg-primary-hover rounded-xl text-white font-semibold transition-colors"
          >
            Criar primeiro template
          </Link>
        </div>
      ) : (
        <Link
          href="/treino"
          className="block bg-primary hover:bg-primary-hover rounded-xl p-5 mb-6 transition-colors"
        >
          <p className="text-white/80 text-sm">Pronto para treinar?</p>
          <p className="text-white text-xl font-bold">Começar treino →</p>
        </Link>
      )}

      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-xs text-muted mb-1">Treinos (7d)</p>
          <p className="text-2xl font-bold">{weekLogs.length}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-xs text-muted mb-1">Volume (7d)</p>
          <p className="text-2xl font-bold">
            {weekVolume.toLocaleString('pt-BR')}
            <span className="text-xs text-muted ml-1">kg</span>
          </p>
        </div>
      </div>

      {lastLog && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-muted mb-2">Último treino</h2>
          <Link
            href={`/historico/${lastLog.id}`}
            className="block bg-card border border-border rounded-xl p-4 hover:bg-card-hover transition-colors"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-lg bg-primary/20 text-primary font-bold flex items-center justify-center text-lg">
                  {lastLog.templateLabel}
                </span>
                <div>
                  <p className="font-semibold">{formatDate(lastLog.date)}</p>
                  <p className="text-xs text-muted">
                    {lastLog.exercises.length} exercício
                    {lastLog.exercises.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted">Volume</p>
                <p className="font-semibold text-primary">
                  {lastLog.totalVolume.toLocaleString('pt-BR')}
                  <span className="text-xs ml-1">kg</span>
                </p>
              </div>
            </div>
            {lastLog.comments && (
              <p className="text-sm text-muted mt-2 pt-2 border-t border-border italic">
                &ldquo;{lastLog.comments}&rdquo;
              </p>
            )}
          </Link>
        </div>
      )}

      {templates.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-muted mb-2">Seus templates</h2>
          <div className="flex flex-wrap gap-2">
            {templates.map(t => (
              <Link
                key={t.label}
                href={`/treino/${t.label}`}
                className="flex items-center gap-2 bg-card hover:bg-card-hover border border-border rounded-lg px-3 py-2 transition-colors"
              >
                <span className="w-7 h-7 rounded-md bg-primary/20 text-primary font-bold flex items-center justify-center text-sm">
                  {t.label}
                </span>
                <span className="text-sm">{t.name || `Treino ${t.label}`}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
