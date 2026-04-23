export type TemplateLabel = 'A' | 'B' | 'C' | 'D' | 'E';

export const TEMPLATE_LABELS: TemplateLabel[] = ['A', 'B', 'C', 'D', 'E'];

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: number;
  load: number;
}

export interface WorkoutTemplate {
  label: TemplateLabel;
  name: string;
  exercises: Exercise[];
  updatedAt: string;
}

export interface ExerciseLog {
  exerciseId: string;
  exerciseName: string;
  sets: number;
  reps: number;
  load: number;
}

export interface WorkoutLog {
  id: string;
  templateLabel: TemplateLabel;
  date: string;
  bodyWeight: number | null;
  exercises: ExerciseLog[];
  comments: string;
  totalVolume: number;
  createdAt: string;
}
