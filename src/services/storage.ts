import type { AppSettings, Exercise, Workout, WorkoutHistory } from '../types';
import { db } from './db';

const SETTINGS_KEY = 'calistrack_settings';
const OLD_DATA_KEY = 'calisthenics_pwa_data';

const INITIAL_SETTINGS: AppSettings = {
  remindersEnabled: false,
  reminderTime: '08:00',
  streakCount: 0,
  bestStreak: 0,
};

const BASE_URL = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/";

const INITIAL_WORKOUTS: Workout[] = [
  {
    id: 'default-push',
    name: 'Treino de Empurrar (Push)',
    daysOfWeek: [1, 4],
    exercises: [
      { id: '1', name: 'Flexões', type: 'reps', reps: 15, restTime: 60, gifUrl: `${BASE_URL}Pushups/0.jpg` },
      { id: '2', name: 'Paralelas (Dips)', type: 'reps', reps: 10, restTime: 60, gifUrl: `${BASE_URL}Dips/0.jpg` },
      { id: '3', name: 'Prancha', type: 'time', duration: 45, restTime: 30 },
    ],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'default-pull',
    name: 'Treino de Puxar (Pull)',
    daysOfWeek: [2, 5],
    exercises: [
      { id: '4', name: 'Barra Fixa', type: 'reps', reps: 8, restTime: 90, gifUrl: `${BASE_URL}Pullups/0.jpg` },
      { id: '5', name: 'Barra Supinada (Chin-ups)', type: 'reps', reps: 8, restTime: 90, gifUrl: `${BASE_URL}Chin-Ups/0.jpg` },
      { id: '6', name: 'Remada Australiana', type: 'reps', reps: 12, restTime: 60, gifUrl: `${BASE_URL}Inverted_Row/0.jpg` },
    ],
    createdAt: new Date().toISOString(),
  }
];

export const storage = {
  // Settings (localStorage)
  getSettings: (): AppSettings => {
    const data = localStorage.getItem(SETTINGS_KEY);
    if (!data) {
      storage.saveSettings(INITIAL_SETTINGS);
      return INITIAL_SETTINGS;
    }
    return JSON.parse(data);
  },

  saveSettings: (settings: AppSettings) => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  },

  // Migration & Initial Data
  init: async () => {
    const oldData = localStorage.getItem(OLD_DATA_KEY);
    const workoutCount = await db.workouts.count();

    if (oldData) {
      try {
        const data = JSON.parse(oldData);
        // Migrate workouts
        for (const workout of data.workouts) {
          await db.workouts.put({
            ...workout,
            createdAt: workout.createdAt || new Date().toISOString()
          });
        }
        // Migrate history
        for (const h of data.history) {
          await db.history.add({
            ...h,
            workoutName: 'Migrated Workout'
          });
        }
        localStorage.removeItem(OLD_DATA_KEY);
        console.log('Migration to IndexedDB success');
      } catch (e) {
        console.error('Migration failed', e);
      }
    } else if (workoutCount === 0) {
      // Seed initial data if DB is empty
      await db.workouts.bulkAdd(INITIAL_WORKOUTS);
    }
  },

  // Workouts (IndexedDB)
  getWorkouts: async () => db.workouts.toArray(),
  addWorkout: async (workout: Workout) => db.workouts.add(workout),
  updateWorkout: async (workout: Workout) => db.workouts.put(workout),
  deleteWorkout: async (id: string) => db.workouts.delete(id),

  // History (IndexedDB)
  getHistory: async () => db.history.orderBy('date').reverse().toArray(),
  addHistory: async (entry: WorkoutHistory) => db.history.add(entry),

  // Custom Exercises (IndexedDB)
  getCustomExercises: async () => db.customExercises.toArray(),
  addCustomExercise: async (exercise: Exercise) => db.customExercises.add(exercise),
  deleteCustomExercise: async (id: string) => db.customExercises.delete(id),
};
