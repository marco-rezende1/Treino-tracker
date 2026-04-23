'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Chart as ChartJS, registerables, type ChartOptions } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { WorkoutLog } from '@/types';
import { exportData, getLogsByDateRange, importData } from '@/lib/storage';
import { formatDate, formatDateShort } from '@/lib/utils';

ChartJS.register(...registerables);

type Range = 7 | 30;

const PALETTE = [
  '#8B5CF6',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#3B82F6',
  '#EC4899',
  '#14B8A6',
  '#F97316',
];

const chartOptions: ChartOptions<'line'> = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  plugins: {
    legend: {
      labels: { color: '#a3a3a3', boxWidth: 12, font: { size: 11 } },
      position: 'bottom',
    },
    tooltip: {
      backgroundColor: '#1a1a1a',
      borderColor: '#2a2a2a',
      borderWidth: 1,
      titleColor: '#f5f5f5',
      bodyColor: '#f5f5f5',
    },
  },
  scales: {
    x: {
      ticks: { color: '#737373', font: { size: 10 } },
      grid: { color: '#2a2a2a' },
    },
    y: {
      ticks: { color: '#737373', font: { size: 10 } },
      grid: { color: '#2a2a2a' },
      beginAtZero: true,
    },
  },
};

export default function ProgressoPage() {
  const [range, setRange] = useState<Range>(30);
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLogs(getLogsByDateRange(range));
    setLoaded(true);
  }, [range]);

  const stats = useMemo(() => {
    const totalVolume = logs.reduce((sum, l) => sum + l.totalVolume, 0);
    return {
      workouts: logs.length,
      totalVolume,
      avgVolume: logs.length > 0 ? Math.round(totalVolume / logs.length) : 0,
    };
  }, [logs]);

  const volumeChart = useMemo(() => {
    const labels = logs.map(l => formatDateShort(l.date));
    return {
      labels,
      datasets: [
        {
          label: 'Volume (kg)',
          data: logs.map(l => l.totalVolume),
          borderColor: '#8B5CF6',
          backgroundColor: 'rgba(139, 92, 246, 0.15)',
          fill: true,
          tension: 0.3,
          pointBackgroundColor: '#8B5CF6',
        },
      ],
    };
  }, [logs]);

  const bodyWeightSeries = useMemo(
    () => logs.filter(l => l.bodyWeight != null),
    [logs],
  );

  const bodyWeightChart = useMemo(
    () => ({
      labels: bodyWeightSeries.map(l => formatDateShort(l.date)),
      datasets: [
        {
          label: 'Peso (kg)',
          data: bodyWeightSeries.map(l => l.bodyWeight as number),
          borderColor: '#10B981',
          backgroundColor: 'rgba(16, 185, 129, 0.15)',
          fill: true,
          tension: 0.3,
          pointBackgroundColor: '#10B981',
        },
      ],
    }),
    [bodyWeightSeries],
  );

  const loadChart = useMemo(() => {
    const allDates = Array.from(new Set(logs.map(l => l.date))).sort();
    const byName = new Map<string, Map<string, number>>();
    for (const log of logs) {
      for (const ex of log.exercises) {
        const name = ex.exerciseName;
        if (!byName.has(name)) byName.set(name, new Map());
        const prev = byName.get(name)!.get(log.date);
        byName.get(name)!.set(log.date, prev != null ? Math.max(prev, ex.load) : ex.load);
      }
    }
    const eligible = Array.from(byName.entries()).filter(([, points]) => points.size >= 2);
    eligible.sort((a, b) => b[1].size - a[1].size);
    const top = eligible.slice(0, PALETTE.length);

    return {
      labels: allDates.map(formatDateShort),
      datasets: top.map(([name, points], i) => ({
        label: name,
        data: allDates.map(d => points.get(d) ?? null),
        borderColor: PALETTE[i],
        backgroundColor: PALETTE[i],
        tension: 0.3,
        spanGaps: true,
      })),
    };
  }, [logs]);

  if (!loaded) return null;

  if (logs.length === 0) {
    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Progresso</h1>
          <RangeToggle range={range} onChange={setRange} />
        </div>
        <div className="text-center pt-12">
          <p className="text-muted mb-6">
            Nenhum treino registrado nos últimos {range} dias.
          </p>
          <Link
            href="/treino"
            className="inline-block px-6 py-3 bg-primary hover:bg-primary-hover rounded-xl text-white font-semibold transition-colors"
          >
            Começar um treino
          </Link>
        </div>
        <DataSection />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Progresso</h1>
        <RangeToggle range={range} onChange={setRange} />
      </div>

      <div className="grid grid-cols-3 gap-2 mb-6">
        <StatCard label="Treinos" value={stats.workouts.toString()} />
        <StatCard
          label="Volume total"
          value={stats.totalVolume.toLocaleString('pt-BR')}
          suffix="kg"
        />
        <StatCard
          label="Média/treino"
          value={stats.avgVolume.toLocaleString('pt-BR')}
          suffix="kg"
        />
      </div>

      <ChartCard title="Volume por treino">
        <Line data={volumeChart} options={chartOptions} />
      </ChartCard>

      {loadChart.datasets.length > 0 && (
        <ChartCard title="Carga por exercício">
          <Line data={loadChart} options={chartOptions} />
        </ChartCard>
      )}

      {bodyWeightSeries.length >= 2 && (
        <ChartCard title="Peso corporal">
          <Line data={bodyWeightChart} options={chartOptions} />
        </ChartCard>
      )}

      <h2 className="text-sm font-semibold text-muted mb-2 mt-6">Histórico</h2>
      <div className="space-y-2 mb-6">
        {[...logs].reverse().map(log => (
          <Link
            key={log.id}
            href={`/historico/${log.id}`}
            className="flex items-center justify-between bg-card border border-border rounded-lg p-3 hover:bg-card-hover transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-md bg-primary/20 text-primary font-bold flex items-center justify-center text-sm">
                {log.templateLabel}
              </span>
              <div>
                <p className="text-sm font-medium">{formatDate(log.date)}</p>
                <p className="text-xs text-muted">
                  {log.exercises.length} exercício{log.exercises.length !== 1 ? 's' : ''}
                  {log.bodyWeight != null && ` · ${log.bodyWeight}kg`}
                </p>
              </div>
            </div>
            <span className="text-sm text-primary font-semibold">
              {log.totalVolume.toLocaleString('pt-BR')}
              <span className="text-xs text-muted ml-1">kg</span>
            </span>
          </Link>
        ))}
      </div>

      <DataSection />
    </div>
  );
}

function DataSection() {
  const [status, setStatus] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null);

  function handleExport() {
    const bundle = exportData();
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `treino-tracker-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!confirm('Isso irá substituir todos os templates e logs atuais. Continuar?')) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const { templates, logs } = importData(String(reader.result));
        setStatus({ kind: 'ok', msg: `Importado: ${templates} template(s), ${logs} treino(s).` });
        setTimeout(() => window.location.reload(), 800);
      } catch (err) {
        setStatus({ kind: 'err', msg: err instanceof Error ? err.message : 'Falha ao importar' });
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="mt-8 pt-6 border-t border-border">
      <h2 className="text-sm font-semibold text-muted mb-3">Backup dos dados</h2>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleExport}
          className="flex-1 py-2 rounded-lg bg-card border border-border hover:bg-card-hover text-sm transition-colors"
        >
          Exportar
        </button>
        <label className="flex-1 py-2 rounded-lg bg-card border border-border hover:bg-card-hover text-sm transition-colors text-center cursor-pointer">
          Importar
          <input type="file" accept="application/json" onChange={handleImport} className="hidden" />
        </label>
      </div>
      {status && (
        <p
          className={`text-xs mt-2 ${
            status.kind === 'ok' ? 'text-accent' : 'text-danger'
          }`}
        >
          {status.msg}
        </p>
      )}
    </div>
  );
}

function RangeToggle({ range, onChange }: { range: Range; onChange: (r: Range) => void }) {
  return (
    <div className="inline-flex bg-card border border-border rounded-lg p-1">
      {([7, 30] as const).map(r => (
        <button
          key={r}
          type="button"
          onClick={() => onChange(r)}
          className={`px-3 py-1 text-xs rounded-md transition-colors ${
            range === r ? 'bg-primary text-white' : 'text-muted hover:text-foreground'
          }`}
        >
          {r}d
        </button>
      ))}
    </div>
  );
}

function StatCard({ label, value, suffix }: { label: string; value: string; suffix?: string }) {
  return (
    <div className="bg-card border border-border rounded-lg p-3">
      <p className="text-xs text-muted mb-1">{label}</p>
      <p className="text-lg font-semibold">
        {value}
        {suffix && <span className="text-xs text-muted ml-1">{suffix}</span>}
      </p>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-card border border-border rounded-xl p-4 mb-4">
      <h2 className="text-sm font-semibold text-muted mb-3">{title}</h2>
      <div className="h-56">{children}</div>
    </div>
  );
}
