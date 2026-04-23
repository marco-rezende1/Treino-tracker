'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ExerciseLog, TemplateLabel, TEMPLATE_LABELS, WorkoutLog, WorkoutTemplate } from '@/types';
import { getTemplates, saveLog, saveTemplate } from '@/lib/storage';
import { calculateVolume, generateId, getTodayStr } from '@/lib/utils';

function isValidLabel(value: string): value is TemplateLabel {
  return (TEMPLATE_LABELS as string[]).includes(value);
}

export default function TreinoSessionPage({
  params,
}: {
  params: Promise<{ label: string }>;
}) {
  const { label } = use(params);
  const router = useRouter();

  const [template, setTemplate] = useState<WorkoutTemplate | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [bodyWeight, setBodyWeight] = useState<string>('');
  const [exercises, setExercises] = useState<ExerciseLog[]>([]);
  const [comments, setComments] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isValidLabel(label)) {
      setLoaded(true);
      return;
    }
    const t = getTemplates().find(x => x.label === label) ?? null;
    setTemplate(t);
    if (t) {
      setExercises(
        t.exercises.map(ex => ({
          exerciseId: ex.id,
          exerciseName: ex.name,
          sets: ex.sets,
          reps: ex.reps,
          load: ex.load,
        })),
      );
    }
    setLoaded(true);
  }, [label]);

  if (!loaded) return null;

  if (!isValidLabel(label) || !template) {
    return (
      <div className="text-center pt-12">
        <h1 className="text-2xl font-bold mb-4">Template não encontrado</h1>
        <p className="text-muted mb-6">O treino {label} não existe.</p>
        <Link
          href="/treino"
          className="inline-block px-6 py-3 bg-primary hover:bg-primary-hover rounded-xl text-white font-semibold transition-colors"
        >
          Voltar
        </Link>
      </div>
    );
  }

  function updateExercise(
    id: string,
    field: 'sets' | 'reps' | 'load',
    value: number,
  ) {
    setExercises(prev =>
      prev.map(ex => (ex.exerciseId === id ? { ...ex, [field]: value } : ex)),
    );
  }

  function handleFinish() {
    if (saving || !template) return;
    setSaving(true);

    const totalVolume = exercises.reduce(
      (sum, ex) => sum + calculateVolume(ex.sets, ex.reps, ex.load),
      0,
    );

    const log: WorkoutLog = {
      id: generateId(),
      templateLabel: template.label,
      date: getTodayStr(),
      bodyWeight: bodyWeight.trim() === '' ? null : parseFloat(bodyWeight),
      exercises,
      comments: comments.trim(),
      totalVolume,
      createdAt: new Date().toISOString(),
    };
    saveLog(log);

    // Persist new loads back to the template so next session starts from here.
    const updatedTemplate: WorkoutTemplate = {
      ...template,
      exercises: template.exercises.map(ex => {
        const done = exercises.find(e => e.exerciseId === ex.id);
        return done
          ? { ...ex, sets: done.sets, reps: done.reps, load: done.load }
          : ex;
      }),
      updatedAt: new Date().toISOString(),
    };
    saveTemplate(updatedTemplate);

    router.push('/');
  }

  const totalVolume = exercises.reduce(
    (sum, ex) => sum + calculateVolume(ex.sets, ex.reps, ex.load),
    0,
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Treino {template.label}</h1>
          <p className="text-sm text-muted">{template.name || `Treino ${template.label}`}</p>
        </div>
        <Link href="/treino" className="text-sm text-muted hover:text-foreground">
          Cancelar
        </Link>
      </div>

      <div className="mb-4">
        <label className="text-sm text-muted block mb-1">Peso corporal (kg)</label>
        <input
          type="number"
          inputMode="decimal"
          min={0}
          step={0.1}
          value={bodyWeight}
          onChange={e => setBodyWeight(e.target.value)}
          placeholder="Opcional"
          className="w-full bg-card border border-border rounded-lg px-3 py-2 focus:outline-none focus:border-primary"
        />
      </div>

      <div className="space-y-3 mb-4">
        <label className="text-sm text-muted block">Exercícios</label>
        {exercises.map((ex, i) => (
          <div key={ex.exerciseId} className="bg-card border border-border rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs text-muted w-5">{i + 1}.</span>
              <span className="flex-1 text-sm font-medium">{ex.exerciseName}</span>
              <span className="text-xs text-muted">
                Vol: {calculateVolume(ex.sets, ex.reps, ex.load).toLocaleString('pt-BR')}
              </span>
            </div>
            <div className="flex gap-2 pl-7">
              <div className="flex-1">
                <label className="text-xs text-muted">Séries</label>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={ex.sets}
                  onChange={e => updateExercise(ex.exerciseId, 'sets', parseInt(e.target.value) || 0)}
                  className="w-full bg-card-hover border border-border rounded px-2 py-1 text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div className="flex-1">
                <label className="text-xs text-muted">Reps</label>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={ex.reps}
                  onChange={e => updateExercise(ex.exerciseId, 'reps', parseInt(e.target.value) || 0)}
                  className="w-full bg-card-hover border border-border rounded px-2 py-1 text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div className="flex-1">
                <label className="text-xs text-muted">Carga (kg)</label>
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={0.5}
                  value={ex.load}
                  onChange={e => updateExercise(ex.exerciseId, 'load', parseFloat(e.target.value) || 0)}
                  className="w-full bg-card-hover border border-border rounded px-2 py-1 text-sm focus:outline-none focus:border-primary"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mb-4">
        <label className="text-sm text-muted block mb-1">Comentários</label>
        <textarea
          value={comments}
          onChange={e => setComments(e.target.value)}
          rows={3}
          placeholder="Como foi o treino? (opcional)"
          className="w-full bg-card border border-border rounded-lg px-3 py-2 focus:outline-none focus:border-primary resize-none"
        />
      </div>

      <div className="bg-card border border-border rounded-lg px-4 py-3 mb-4 flex items-center justify-between">
        <span className="text-sm text-muted">Volume total</span>
        <span className="text-lg font-semibold text-primary">
          {totalVolume.toLocaleString('pt-BR')} kg
        </span>
      </div>

      <button
        type="button"
        onClick={handleFinish}
        disabled={saving}
        className="w-full py-3 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold transition-colors disabled:opacity-60"
      >
        {saving ? 'Salvando...' : 'Finalizar treino'}
      </button>
    </div>
  );
}
