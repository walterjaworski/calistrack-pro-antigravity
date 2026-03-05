import { Calendar, ChevronRight, Play } from 'lucide-react';
import React from 'react';
import type { Workout, WorkoutHistory } from '../types';

interface TodayScreenProps {
  workout: Workout | null;
  history: WorkoutHistory[];
  onStartWorkout: (workout: Workout) => void;
}

const TodayScreen: React.FC<TodayScreenProps> = ({ workout, history, onStartWorkout }) => {
  const today = new Date();
  const dateString = today.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });

  const recentHistory = history.slice(0, 3);

  return (
    <div className="screen-container">
      <div style={headerStyle}>
        <p style={dateLabelStyle}>{dateString}</p>
        <h1 className="h1">Olá, Atleta</h1>
      </div>

      <section style={sectionStyle}>
        <h2 className="h2" style={{ marginBottom: 16 }}>Treino de Hoje</h2>
        {workout ? (
          <div className="card" style={workoutCardStyle}>
            <div style={workoutInfoStyle}>
              <h3 style={workoutNameStyle}>{workout.name}</h3>
              <p className="text-sm">{workout.exercises.length} exercícios</p>
            </div>
            <button
              onClick={() => onStartWorkout(workout)}
              style={startButtonStyle}
            >
              <Play size={20} fill="currentColor" />
              <span>Começar</span>
            </button>
          </div>
        ) : (
          <div className="card" style={emptyCardStyle}>
            <p className="text-secondary">Nenhum treino agendado para hoje.</p>
            <h2 className="h2" style={{ margin: '12px 0' }}>Dia de Descanso</h2>
            <p className="text-sm">Aproveite sua recuperação!</p>
          </div>
        )}
      </section>

      <section style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          <h2 className="h2">Atividade Recente</h2>
          <Calendar size={20} color="var(--primary)" />
        </div>
        <div style={historyListStyle}>
          {recentHistory.length > 0 ? (
            recentHistory.map((item, i) => (
              <div key={i} className="card" style={historyItemStyle}>
                <div style={historyInfoStyle}>
                  <p style={historyDateStyle}>
                    {new Date(item.date).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}
                  </p>
                  <p style={historyNameStyle}>{item.workoutName}</p>
                </div>
                <div style={historyStatusStyle}>
                  <span className="badge badge-success">Concluído</span>
                  <ChevronRight size={16} color="var(--text-secondary)" />
                </div>
              </div>
            ))
          ) : (
            <p className="text-secondary" style={{ textAlign: 'center', padding: '20px 0' }}>
              Nenhum treino concluído ainda.
            </p>
          )}
        </div>
      </section>
    </div>
  );
};

const headerStyle: React.CSSProperties = { marginBottom: 32 };
const dateLabelStyle: React.CSSProperties = { fontSize: 14, fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', marginBottom: 4, letterSpacing: '0.05em' };
const sectionStyle: React.CSSProperties = { marginBottom: 32 };
const workoutCardStyle: React.CSSProperties = { padding: 24, border: '2px solid var(--primary)', borderRadius: 20, display: 'flex', flexDirection: 'column', gap: 20 };
const workoutInfoStyle: React.CSSProperties = { flex: 1 };
const workoutNameStyle: React.CSSProperties = { fontSize: 24, fontWeight: 800, marginBottom: 4 };
const startButtonStyle: React.CSSProperties = { width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: 'var(--primary)', color: 'white', padding: '16px', borderRadius: 12, fontSize: 16, fontWeight: 700, border: 'none' };
const emptyCardStyle: React.CSSProperties = { padding: 40, textAlign: 'center', backgroundColor: 'var(--surface-color)', border: '1px dashed #333' };
const sectionHeaderStyle: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 };
const historyListStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 12 };
const historyItemStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', padding: 16, justifyContent: 'space-between' };
const historyInfoStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 2 };
const historyDateStyle: React.CSSProperties = { fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' };
const historyNameStyle: React.CSSProperties = { fontSize: 16, fontWeight: 700 };
const historyStatusStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 12 };

export default TodayScreen;
