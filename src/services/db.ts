import Dexie, { type Table } from 'dexie';
import type { Exercise, Workout, WorkoutHistory } from '../types';

export class CalisTrackDatabase extends Dexie {
  workouts!: Table<Workout>;
  history!: Table<WorkoutHistory>;
  customExercises!: Table<Exercise>;

  constructor() {
    super('CalisTrackDB');
    this.version(1).stores({
      workouts: 'id, name',
      history: '++id, date, workoutId',
      customExercises: 'id, name'
    });
  }
}

export const db = new CalisTrackDatabase();
