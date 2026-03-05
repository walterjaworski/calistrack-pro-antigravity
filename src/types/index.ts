export type ExerciseType = 'reps' | 'time';

export interface Exercise {
  id: string;
  name: string;
  type: ExerciseType;
  reps?: number;
  duration?: number; // in seconds
  restTime: number; // in seconds
  libraryId?: string; // Reference to ExerciseDB
  image?: string; // Base64 or Blob URL for custom images
  videoUrl?: string; // YouTube or other video link
  gifUrl?: string; // URL for library GIFs
  targetMuscles?: string[];
  instructions?: string; // Exercise instructions shown before starting
}

export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday, 1 = Monday, ...

export interface Workout {
  id: string;
  name: string;
  daysOfWeek: DayOfWeek[];
  exercises: Exercise[];
  createdAt: string;
}

export interface WorkoutHistory {
  id?: number;
  date: string; // ISO string YYYY-MM-DD
  workoutId: string;
  workoutName: string;
  completed: boolean;
  totalTime?: number; // total duration of the session in seconds
}

export interface AppSettings {
  remindersEnabled: boolean;
  reminderTime: string; // "HH:mm"
  streakCount: number;
  bestStreak: number;
}

export interface AppState {
  workouts: Workout[];
  history: WorkoutHistory[];
  settings: AppSettings;
}
