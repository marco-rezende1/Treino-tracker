'use client';

import { useState, useEffect } from 'react';
import { WorkoutTemplate, Exercise, TemplateLabel } from '@/types';
import { getTemplates, saveTemplate, deleteTemplate, getNextAvailableLabel } from '@/lib/storage';
import { generateId } from '@/lib/utils';

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [editing, setEditing] = useState<WorkoutTemplate | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setTemplates(getTemplates());
    setLoaded(true);
  }, []);

  function handleAdd() {
    const nextLabel = getNextAvailableLabel(templates);
    if (!nextLabel) return;
    setEditing({
      label: nextLabel,
      name: '',
      exercises: [{ id: generateId(), name: '', sets: 3, reps: 12, load: 0 }],
      updatedAt: new Date().toISOString(),
    });
  }

  function handleEdit(template: WorkoutTemplate) {
    setEditing({ ...template, exercises: template.exercises.map(e => ({ ...e })) });
  }

  function handleDelete(label: TemplateLabel) {
    deleteTemplate(label);
    setTemplates(getTemplates());
  }

  function handleSave(template: WorkoutTemplate) {
    template.updatedAt = new Date().toISOString();
    saveTemplate(template);
    setTemplates(getTemplates());
    setEditing(null);
  }

  if (!loaded) return null;

  if (editing) {
    return <TemplateForm template={editing} onSave={handleSave} onCancel={() => setEditing(null)} />;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Templates de Treino</h1>

      <div className="space-y-3">
        {templates.map(t => (
          <div key={t.label} className="bg-card border border-border rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-lg bg-primary/20 text-primary font-bold flex items-center justify-center text-lg">
                  {t.label}
                </span>
                <div>
                  <p className="font-semibold">{t.name || `Treino ${t.label}`}</p>
                  <p className="text-sm text-muted">{t.exercises.length} exercício{t.exercises.length !== 1 ? 's' : ''}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleEdit(t)} className="text-sm px-3 py-1 rounded-lg bg-card-hover text-foreground hover:bg-border transition-colors">
                  Editar
                </button>
                <button onClick={() => handleDelete(t.label)} className="text-sm px-3 py-1 rounded-lg bg-danger/10 text-danger hover:bg-danger/20 transition-colors">
                  Excluir
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {templates.length < 5 && (
        <button
          onClick={handleAdd}
          className="mt-4 w-full py-3 rounded-xl border-2 border-dashed border-border text-muted hover:border-primary hover:text-primary transition-colors"
        >
          + Adicionar Template ({getNextAvailableLabel(templates)})
        </button>
      )}

      {templates.length === 0 && (
        <p className="text-center text-muted mt-8">Nenhum template criado. Adicione seu primeiro treino!</p>
      )}
    </div>
  );
}

function TemplateForm({
  template,
  onSave,
  onCancel,
}: {
  template: WorkoutTemplate;
  onSave: (t: WorkoutTemplate) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(template.name);
  const [exercises, setExercises] = useState<Exercise[]>(template.exercises);

  function addExercise() {
    setExercises([...exercises, { id: generateId(), name: '', sets: 3, reps: 12, load: 0 }]);
  }

  function removeExercise(id: string) {
    if (exercises.length <= 1) return;
    setExercises(exercises.filter(e => e.id !== id));
  }

  function updateExercise(id: string, field: keyof Exercise, value: string | number) {
    setExercises(exercises.map(e => e.id === id ? { ...e, [field]: value } : e));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const validExercises = exercises.filter(ex => ex.name.trim() !== '');
    if (validExercises.length === 0) return;
    onSave({ ...template, name, exercises: validExercises });
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Treino {template.label}</h1>
        <button type="button" onClick={onCancel} className="text-muted hover:text-foreground">
          Cancelar
        </button>
      </div>

      <div className="mb-4">
        <label className="text-sm text-muted block mb-1">Nome (opcional)</label>
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Ex: Peito e Tríceps"
          className="w-full bg-card border border-border rounded-lg px-3 py-2 focus:outline-none focus:border-primary"
        />
      </div>

      <div className="space-y-3 mb-4">
        <label className="text-sm text-muted block">Exercícios</label>
        {exercises.map((ex, i) => (
          <div key={ex.id} className="bg-card border border-border rounded-lg p-3 space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted w-5">{i + 1}.</span>
              <input
                type="text"
                value={ex.name}
                onChange={e => updateExercise(ex.id, 'name', e.target.value)}
                placeholder="Nome do exercício"
                className="flex-1 bg-transparent border-b border-border px-1 py-1 focus:outline-none focus:border-primary text-sm"
              />
              <button
                type="button"
                onClick={() => removeExercise(ex.id)}
                className="text-danger/60 hover:text-danger text-lg leading-none"
              >
                &times;
              </button>
            </div>
            <div className="flex gap-2 pl-7">
              <div className="flex-1">
                <label className="text-xs text-muted">Séries</label>
                <input
                  type="number"
                  min={1}
                  value={ex.sets}
                  onChange={e => updateExercise(ex.id, 'sets', parseInt(e.target.value) || 1)}
                  className="w-full bg-card-hover border border-border rounded px-2 py-1 text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div className="flex-1">
                <label className="text-xs text-muted">Reps</label>
                <input
                  type="number"
                  min={1}
                  value={ex.reps}
                  onChange={e => updateExercise(ex.id, 'reps', parseInt(e.target.value) || 1)}
                  className="w-full bg-card-hover border border-border rounded px-2 py-1 text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div className="flex-1">
                <label className="text-xs text-muted">Carga (kg)</label>
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={ex.load}
                  onChange={e => updateExercise(ex.id, 'load', parseFloat(e.target.value) || 0)}
                  className="w-full bg-card-hover border border-border rounded px-2 py-1 text-sm focus:outline-none focus:border-primary"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={addExercise}
        className="w-full py-2 mb-6 rounded-lg border border-dashed border-border text-muted hover:border-primary hover:text-primary transition-colors text-sm"
      >
        + Adicionar exercício
      </button>

      <button
        type="submit"
        className="w-full py-3 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold transition-colors"
      >
        Salvar Template
      </button>
    </form>
  );
}
