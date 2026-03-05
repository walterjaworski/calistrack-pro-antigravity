import { CheckCircle, Flame, Play, RefreshCw, Trophy, Zap } from 'lucide-react';
import React, { useMemo } from 'react';
import type { Workout, WorkoutHistory } from '../types';

interface TodayScreenProps {
  workout: Workout | null;
  history: WorkoutHistory[];
  onStartWorkout: (workout: Workout) => void;
}

const TodayScreen: React.FC<TodayScreenProps> = ({ workout, history, onStartWorkout }) => {
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];

  const dateString = today.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });

  const completedToday = history.some(h => h.date === todayStr && h.completed);

  // Streak calculation
  const streak = useMemo(() => {
    if (history.length === 0) return 0;
    const sorted = [...history]
      .filter(h => h.completed)
      .map(h => h.date)
      .sort((a, b) => b.localeCompare(a));

    const unique = [...new Set(sorted)];
    let count = 0;
    let cursor = new Date();
    // Allow today or yesterday as start
    if (unique[0] !== todayStr) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yStr = yesterday.toISOString().split('T')[0];
      if (unique[0] !== yStr) return 0;
      cursor = yesterday;
    }

    for (const d of unique) {
      const expected = cursor.toISOString().split('T')[0];
      if (d === expected) {
        count++;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    return count;
  }, [history, todayStr]);

  // This week activity (Sun–Sat)
  const weekActivity = useMemo(() => {
    const todayDate = new Date(today);
    // Get start of week (Sunday)
    const dayOfWeek = todayDate.getDay(); // 0=Sun
    const sunday = new Date(todayDate);
    sunday.setDate(todayDate.getDate() - dayOfWeek);

    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(sunday);
      d.setDate(sunday.getDate() + i);
      const ds = d.toISOString().split('T')[0];
      const done = history.some(h => h.date === ds && h.completed);
      const isToday = ds === todayStr;
      const isFuture = d > today;
      const day = d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '').slice(0, 3);
      return { day, done, isToday, isFuture };
    });
  }, [history, todayStr]);

  const totalDone = history.filter(h => h.completed).length;
  const recentHistory = history.filter(h => h.completed).slice(0, 5);

  return (
    <div className="screen-container">
      {/* Date */}
      <div style={{ marginBottom: 24 }}>
        <p style={dateLabelStyle}>{dateString}</p>
        <h1 className="h1">Olá, Atleta 👋</h1>
      </div>

      {/* Today's Workout Card */}
      <section style={{ marginBottom: 32 }}>
        <h2 className="h2" style={{ marginBottom: 16 }}>Treino de Hoje</h2>
        {workout ? (
          <div style={workoutCardStyle(completedToday)}>
            {completedToday && (
              <div style={completedBannerStyle}>
                <CheckCircle size={16} fill="white" strokeWidth={0} />
                <span>Concluído hoje!</span>
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <h3 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>{workout.name}</h3>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {workout.exercises.length} exercícios
                </p>
              </div>
              {completedToday && (
                <span style={xpBadgeStyle}>+{workout.exercises.length * 10} XP</span>
              )}
            </div>

            {/* Exercise preview pills */}
            <div style={exercisePillsStyle}>
              {workout.exercises.slice(0, 3).map((ex, i) => (
                <span key={i} style={pillStyle}>{ex.name}</span>
              ))}
              {workout.exercises.length > 3 && (
                <span style={{ ...pillStyle, background: 'rgba(255,255,255,0.08)', color: 'var(--text-secondary)' }}>
                  +{workout.exercises.length - 3} mais
                </span>
              )}
            </div>

            <button
              onClick={() => onStartWorkout(workout)}
              style={startButtonStyle(completedToday)}
            >
              {completedToday ? (
                <><RefreshCw size={18} /> Refazer treino</>
              ) : (
                <><Play size={20} fill="currentColor" /> Começar</>
              )}
            </button>
          </div>
        ) : (
          <div className="card" style={restDayCardStyle}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🧘</div>
            <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>Dia de Descanso</h2>
            <p className="text-secondary" style={{ fontSize: 14 }}>Seu corpo agradece a recuperação!</p>
          </div>
        )}
      </section>

      {/* Stats row — Duolingo style */}
      <div style={statsRowStyle}>
        <div style={statChipStyle('#ef4444', '#7f1d1d')}>
          <Flame size={18} fill="#ef4444" />
          <span style={statNumberStyle}>{streak}</span>
          <span style={statLabelStyle}>sequência</span>
        </div>
        <div style={statChipStyle('#f59e0b', '#78350f')}>
          <Zap size={18} fill="#f59e0b" />
          <span style={statNumberStyle}>{totalDone}</span>
          <span style={statLabelStyle}>treinos</span>
        </div>
        <div style={statChipStyle('#22c55e', '#14532d')}>
          <Trophy size={18} fill="#22c55e" />
          <span style={statNumberStyle}>{weekActivity.filter(d => d.done).length}</span>
          <span style={statLabelStyle}>esta semana</span>
        </div>
      </div>

      {/* Weekly heatmap — Sun to Sat */}
      <div style={weekContainerStyle}>
        {weekActivity.map((day, i) => (
          <div key={i} style={dayColStyle}>
            <div style={dayDotStyle(day.done, day.isToday, day.isFuture)}>
              {day.done && <CheckCircle size={14} color="white" fill="white" strokeWidth={0} />}
            </div>
            <span style={dayLabelStyle(day.isToday, day.isFuture)}>{day.day}</span>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      {recentHistory.length > 0 && (
        <section style={{ marginBottom: 32 }}>
          <h2 className="h2" style={{ marginBottom: 16 }}>Atividade Recente</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {recentHistory.map((item, i) => {
              const d = new Date(item.date + 'T00:00:00');
              const isToday = item.date === todayStr;
              const dayLabel = isToday
                ? 'Hoje'
                : d.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' });
              return (
                <div key={i} style={historyItemStyle}>
                  <div style={historyIconStyle}>
                    <CheckCircle size={20} color="#22c55e" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>{item.workoutName}</p>
                    <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: 0, marginTop: 2 }}>{dayLabel}</p>
                  </div>
                  <span style={xpTagStyle}>+{10} XP</span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <style>{`
        .screen-container { padding-bottom: 100px; }
      `}</style>
    </div>
  );
};

// ─── Styles ──────────────────────────────────────────────────────────────────

const dateLabelStyle: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 700,
  color: 'var(--primary)',
  textTransform: 'capitalize',
  marginBottom: 4,
  letterSpacing: '0.02em',
};

const statsRowStyle: React.CSSProperties = {
  display: 'flex',
  gap: 10,
  marginBottom: 20,
};

const statChipStyle = (fg: string, bg: string): React.CSSProperties => ({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 2,
  padding: '12px 8px',
  borderRadius: 16,
  background: bg,
  border: `1px solid ${fg}33`,
});

const statNumberStyle: React.CSSProperties = {
  fontSize: 22,
  fontWeight: 900,
  color: 'white',
  lineHeight: 1,
};

const statLabelStyle: React.CSSProperties = {
  fontSize: 10,
  fontWeight: 700,
  color: '#ffffff99',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};

const weekContainerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  backgroundColor: 'var(--surface-color)',
  borderRadius: 18,
  padding: '16px 12px',
  marginBottom: 28,
  border: '1px solid var(--surface-light)',
};

const dayColStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 6,
};

const dayDotStyle = (done: boolean, isToday: boolean, isFuture?: boolean): React.CSSProperties => ({
  width: 32,
  height: 32,
  borderRadius: '50%',
  background: done
    ? 'var(--accent-green)'
    : isToday
      ? 'rgba(79, 70, 229, 0.2)'
      : isFuture
        ? 'rgba(255,255,255,0.03)'
        : 'var(--surface-light)',
  border: isToday ? '2px solid var(--primary)' : '2px solid transparent',
  opacity: isFuture ? 0.4 : 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'all 0.2s',
});

const dayLabelStyle = (isToday: boolean, isFuture?: boolean): React.CSSProperties => ({
  fontSize: 10,
  fontWeight: isToday ? 800 : 600,
  color: isToday ? 'var(--primary)' : 'var(--text-secondary)',
  textTransform: 'uppercase',
  opacity: isFuture ? 0.4 : 1,
});

const workoutCardStyle = (completed: boolean): React.CSSProperties => ({
  padding: 24,
  borderRadius: 24,
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
  background: 'var(--surface-color)',
  border: completed
    ? '2px solid var(--accent-green)'
    : '2px solid var(--primary)',
  boxShadow: completed
    ? '0 0 24px rgba(34, 197, 94, 0.12)'
    : '0 0 24px rgba(79, 70, 229, 0.12)',
});

const completedBannerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  background: 'var(--accent-green)',
  padding: '6px 12px',
  borderRadius: 10,
  fontSize: 13,
  fontWeight: 700,
  color: 'white',
  alignSelf: 'flex-start',
};

const xpBadgeStyle: React.CSSProperties = {
  background: 'rgba(255, 215, 0, 0.15)',
  color: '#fbbf24',
  border: '1px solid rgba(251, 191, 36, 0.3)',
  borderRadius: 10,
  padding: '4px 10px',
  fontSize: 13,
  fontWeight: 800,
  whiteSpace: 'nowrap',
};

const exercisePillsStyle: React.CSSProperties = {
  display: 'flex',
  gap: 8,
  flexWrap: 'wrap',
};

const pillStyle: React.CSSProperties = {
  background: 'var(--surface-light)',
  color: 'var(--text-secondary)',
  borderRadius: 8,
  padding: '4px 10px',
  fontSize: 12,
  fontWeight: 600,
};

const startButtonStyle = (completed: boolean): React.CSSProperties => ({
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 10,
  backgroundColor: completed ? 'transparent' : 'var(--primary)',
  color: completed ? 'var(--accent-green)' : 'white',
  border: completed ? '2px solid var(--accent-green)' : 'none',
  padding: '16px',
  borderRadius: 14,
  fontSize: 16,
  fontWeight: 800,
  cursor: 'pointer',
});

const restDayCardStyle: React.CSSProperties = {
  padding: 40,
  textAlign: 'center',
  border: '1px dashed #333',
};

const historyItemStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 14,
  background: 'var(--surface-color)',
  borderRadius: 16,
  padding: '14px 16px',
  border: '1px solid var(--surface-light)',
};

const historyIconStyle: React.CSSProperties = {
  width: 40,
  height: 40,
  borderRadius: '50%',
  background: 'rgba(34, 197, 94, 0.1)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
};

const xpTagStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 800,
  color: '#fbbf24',
  background: 'rgba(251, 191, 36, 0.1)',
  padding: '4px 8px',
  borderRadius: 8,
  whiteSpace: 'nowrap',
};

export default TodayScreen;
