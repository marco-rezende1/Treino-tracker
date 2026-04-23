'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ExerciseLog, WorkoutLog } from '@/types';
import { deleteLog, getLogById, updateLog } from '@/lib/storage';
import { calculateVolume, formatDate } from '@/lib/utils';

export default function HistoricoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [log, setLog] = useState<WorkoutLog | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [bodyWeight, setBodyWeight] = useState('');
  const [exercises, setExercises] = useState<ExerciseLog[]>([]);
  const [comments, setComments] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const found = getLogById(id);
    setLog(found);
    if (found) {
      setBodyWeight(found.bodyWeight != null ? String(found.bodyWeight) : '');
      setExercises(found.exercises.map(e => ({ ...e })));
      setComments(found.comments);
    }
    setLoaded(true);
  }, [id]);

  if (!loaded) return null;

  if (!log) {
    return (
      <div className="text-center pt-12">
        <h1 className="text-2xl font-bold mb-4">Treino não encontrado</h1>
        <Link
          href="/progresso"
          className="inline-block px-6 py-3 bg-primary hover:bg-primary-hover rounded-xl text-white font-semibold transition-colors"
        >
          Voltar
        </Link>
      </div>
    );
  }

  function updateExercise(
    exerciseId: string,
    field: 'sets' | 'reps' | 'load',
    value: number,
  ) {
    setExercises(prev =>
      prev.map(ex => (ex.exerciseId === exerciseId ? { ...ex, [field]: value } : ex)),
    );
  }

  function handleSave() {
    if (saving || !log) return;
    setSaving(true);
    const totalVolume = exercises.reduce(
      (sum, ex) => sum + calculateVolume(ex.sets, ex.reps, ex.load),
      0,
    );
    updateLog({
      ...log,
      bodyWeight: bodyWeight.trim() === '' ? null : parseFloat(bodyWeight),
      exercises,
      comments: comments.trim(),
      totalVolume,
    });
    router.push('/progresso');
  }

  function handleDelete() {
    if (!log) return;
    deleteLog(log.id);
    router.push('/progresso');
  }

  const totalVolume = exercises.reduce(
    (sum, ex) => sum + calculateVolume(ex.sets, ex.reps, ex.load),
    0,
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Treino {log.templateLabel}</h1>
          <p className="text-sm text-muted">{formatDate(log.date)}</p>
        </div>
        <Link href="/progresso" className="text-sm text-muted hover:text-foreground">
          Voltar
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
        onClick={handleSave}
        disabled={saving}
        className="w-full py-3 mb-3 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold transition-colors disabled:opacity-60"
      >
        {saving ? 'Salvando...' : 'Salvar alterações'}
      </button>

      {!confirmDelete ? (
        <button
          type="button"
          onClick={() => setConfirmDelete(true)}
          className="w-full py-3 rounded-xl bg-danger/10 text-danger hover:bg-danger/20 transition-colors font-semibold"
        >
          Excluir treino
        </button>
      ) : (
        <div className="bg-danger/10 border border-danger/30 rounded-xl p-4">
          <p className="text-sm text-danger mb-3">
            Tem certeza? Esta ação não pode ser desfeita.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="flex-1 py-2 rounded-lg bg-card-hover text-foreground hover:bg-border transition-colors text-sm"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="flex-1 py-2 rounded-lg bg-danger text-white hover:opacity-90 transition-colors text-sm font-semibold"
            >
              Confirmar exclusão
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
