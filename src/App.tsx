import { useEffect, useMemo, useState } from 'react';
import CelebrationOverlay from './components/CelebrationOverlay';
import ConfirmationDialog from './components/ConfirmationDialog';
import Header from './components/Header';
import Navigation from './components/Navigation';
import './index.css';
import CalendarScreen from './screens/Calendar';
import TodayScreen from './screens/Today';
import WorkoutEditor from './screens/WorkoutEditor';
import WorkoutExecution from './screens/WorkoutExecution';
import WorkoutsScreen from './screens/Workouts';
import { storage } from './services/storage';
import type { Workout, WorkoutHistory } from './types';

function App() {
  const [activeTab, setActiveTab] = useState<'today' | 'workouts' | 'calendar'>('today');
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [history, setHistory] = useState<WorkoutHistory[]>([]);
  /* Removed unused settings state */
  const [isLoading, setIsLoading] = useState(true);
  const [editingWorkout, setEditingWorkout] = useState<Workout | null | 'new'>(null);
  const [executingWorkout, setExecutingWorkout] = useState<Workout | null>(null);
  const [workoutToDelete, setWorkoutToDelete] = useState<string | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);

  useEffect(() => {
    const initApp = async () => {
      await storage.init();
      const [w, h] = await Promise.all([
        storage.getWorkouts(),
        storage.getHistory(),
      ]);
      setWorkouts(w);
      setHistory(h);
      /* Removed setSettings call */
      setIsLoading(false);
    };
    initApp();
  }, []);

  const todayWorkout = useMemo(() => {
    const day = new Date().getDay();
    return workouts.find((w) => w.daysOfWeek.includes(day as any)) || null;
  }, [workouts]);

  const refreshData = async () => {
    const [w, h] = await Promise.all([
      storage.getWorkouts(),
      storage.getHistory()
    ]);
    setWorkouts(w);
    setHistory(h);
  };

  const handleSaveWorkout = async (workout: Workout) => {
    if (editingWorkout === 'new') {
      await storage.addWorkout(workout);
    } else {
      await storage.updateWorkout(workout);
    }
    await refreshData();
    setEditingWorkout(null);
  };

  const handleDuplicateWorkout = async (workout: Workout) => {
    const duplicate = {
      ...workout,
      id: crypto.randomUUID(),
      name: `${workout.name} (Copy)`,
      createdAt: new Date().toISOString()
    };
    await storage.addWorkout(duplicate);
    await refreshData();
  };

  const handleDeleteWorkout = (id: string) => {
    setWorkoutToDelete(id);
  };

  const confirmDelete = async () => {
    if (workoutToDelete) {
      await storage.deleteWorkout(workoutToDelete);
      await refreshData();
      setWorkoutToDelete(null);
    }
  };

  const handleFinishWorkout = async (completed: boolean) => {
    if (completed && executingWorkout) {
      await storage.addHistory({
        date: new Date().toISOString().split('T')[0],
        workoutId: executingWorkout.id,
        workoutName: executingWorkout.name,
        completed: true,
      });
      await refreshData();
      setShowCelebration(true);
    }
    setExecutingWorkout(null);
  };

  if (isLoading) return <div id="splash-screen" style={{ color: 'white' }}>Carregando CalisTrack...</div>;

  if (executingWorkout) {
    return (
      <WorkoutExecution
        workout={executingWorkout}
        onFinish={handleFinishWorkout}
      />
    );
  }

  if (editingWorkout) {
    return (
      <WorkoutEditor
        workout={editingWorkout === 'new' ? null : editingWorkout}
        onSave={handleSaveWorkout}
        onCancel={() => setEditingWorkout(null)}
      />
    );
  }

  return (
    <>
      <Header />
      <main>
        {activeTab === 'today' && (
          <TodayScreen
            workout={todayWorkout}
            history={history}
            onStartWorkout={setExecutingWorkout}
          />
        )}
        {activeTab === 'workouts' && (
          <WorkoutsScreen
            workouts={workouts}
            onAddWorkout={() => setEditingWorkout('new')}
            onEditWorkout={setEditingWorkout}
            onDuplicateWorkout={handleDuplicateWorkout}
            onDeleteWorkout={handleDeleteWorkout}
          />
        )}
        {activeTab === 'calendar' && (
          <CalendarScreen
            history={history}
            workouts={workouts}
          />
        )}
      </main>
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />

      <ConfirmationDialog
        isOpen={!!workoutToDelete}
        title="Excluir Treino"
        message="Tem certeza que deseja excluir este treino? Esta ação não pode ser desfeita."
        confirmLabel="Excluir"
        onConfirm={confirmDelete}
        onCancel={() => setWorkoutToDelete(null)}
      />

      <CelebrationOverlay
        isVisible={showCelebration}
        onClose={() => setShowCelebration(false)}
      />
    </>
  );
}

export default App;
