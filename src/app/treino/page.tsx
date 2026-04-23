'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { WorkoutTemplate } from '@/types';
import { getTemplates } from '@/lib/storage';

export default function TreinoPage() {
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setTemplates(getTemplates());
    setLoaded(true);
  }, []);

  if (!loaded) return null;

  if (templates.length === 0) {
    return (
      <div className="text-center pt-12">
        <h1 className="text-2xl font-bold mb-4">Treinar</h1>
        <p className="text-muted mb-6">Você ainda não tem templates criados.</p>
        <Link href="/templates" className="inline-block px-6 py-3 bg-primary hover:bg-primary-hover rounded-xl text-white font-semibold transition-colors">
          Criar Template
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Treinar</h1>
      <p className="text-muted mb-6">Selecione o treino de hoje:</p>

      <div className="grid grid-cols-2 gap-3">
        {templates.map(t => (
          <Link
            key={t.label}
            href={`/treino/${t.label}`}
            className="bg-card border border-border rounded-xl p-5 hover:border-primary hover:bg-card-hover transition-all group"
          >
            <span className="block text-3xl font-bold text-primary mb-2 group-hover:scale-110 transition-transform">
              {t.label}
            </span>
            <span className="text-sm text-foreground font-medium">{t.name || `Treino ${t.label}`}</span>
            <span className="block text-xs text-muted mt-1">{t.exercises.length} exercício{t.exercises.length !== 1 ? 's' : ''}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
