import { ChevronRight, Copy, Plus, Trash2 } from 'lucide-react';
import React from 'react';
import type { Workout } from '../types';

interface WorkoutsScreenProps {
  workouts: Workout[];
  onAddWorkout: () => void;
  onEditWorkout: (workout: Workout) => void;
  onDuplicateWorkout: (workout: Workout) => void;
  onDeleteWorkout: (id: string) => void;
}

const WorkoutsScreen: React.FC<WorkoutsScreenProps> = ({
  workouts,
  onAddWorkout,
  onEditWorkout,
  onDuplicateWorkout,
  onDeleteWorkout,
}) => {
  const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  return (
    <div className="screen-container">
      <div style={headerStyle}>
        <div></div> {/* Spacer since H1 is gone */}
        <button onClick={onAddWorkout} style={addButtonStyle}>
          <Plus size={20} />
          <span>Novo Treino</span>
        </button>
      </div>

      {workouts.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px 20px' }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>Nenhum treino criado.</p>
          <button onClick={onAddWorkout} style={{ ...addButtonStyle, margin: '0 auto' }}>
            Criar meu primeiro treino
          </button>
        </div>
      ) : (
        workouts.map((workout) => (
          <div key={workout.id} className="card" style={workoutCardStyle}>
            <div onClick={() => onEditWorkout(workout)} style={contentStyle}>
              <div style={infoStyle}>
                <h2 className="h2" style={{ marginBottom: 4 }}>{workout.name}</h2>
                <p className="text-sm">
                  {workout.daysOfWeek.map(d => days[d]).join(', ')} • {workout.exercises.length} exercícios
                </p>
              </div>
              <ChevronRight size={20} color="var(--text-secondary)" />
            </div>

            <div style={actionsStyle}>
              <button
                onClick={() => onDuplicateWorkout(workout)}
                style={actionButtonStyle}
                title="Duplicar"
              >
                <Copy size={18} />
              </button>
              <button
                onClick={() => onDeleteWorkout(workout.id)}
                style={{ ...actionButtonStyle, color: 'var(--accent-red)' }}
                title="Excluir"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

const headerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: 24,
};

const addButtonStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  backgroundColor: 'var(--primary)',
  color: 'white',
  padding: '8px 16px',
  fontWeight: 600,
  fontSize: 14,
};

const workoutCardStyle: React.CSSProperties = {
  padding: 0,
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column',
};

const contentStyle: React.CSSProperties = {
  padding: 20,
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  cursor: 'pointer',
};

const infoStyle: React.CSSProperties = {
  flex: 1,
};

const actionsStyle: React.CSSProperties = {
  display: 'flex',
  borderTop: '1px solid var(--surface-light)',
  padding: '8px 20px',
  gap: 16,
  justifyContent: 'flex-end',
};

const actionButtonStyle: React.CSSProperties = {
  background: 'none',
  color: 'var(--text-secondary)',
  padding: 4,
};

export default WorkoutsScreen;
