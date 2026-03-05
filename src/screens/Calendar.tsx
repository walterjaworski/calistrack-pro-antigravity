import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isAfter,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Flame, Trophy } from 'lucide-react';
import React from 'react';
import type { Workout, WorkoutHistory } from '../types';

interface CalendarScreenProps {
  history: WorkoutHistory[];
  workouts: Workout[];
}

const CalendarScreen: React.FC<CalendarScreenProps> = ({ history, workouts }) => {
  const [currentMonth, setCurrentMonth] = React.useState(new Date());

  const daysHeader = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const getDayStatus = (day: Date) => {
    const dateStr = format(day, 'yyyy-MM-dd');
    const historyEntry = history.find(h => h.date === dateStr);

    if (historyEntry?.completed) return 'completed';

    const dayOfWeek = day.getDay();
    const isScheduled = workouts.some(w => w.daysOfWeek.includes(dayOfWeek as any));

    if (isScheduled && isAfter(new Date(), day) && !isToday(day)) return 'missed';
    if (isScheduled) return 'scheduled';
    return 'rest';
  };

  const calculateStreak = () => {
    let currentStreak = 0;
    const sortedHistory = [...history]
      .filter(h => h.completed)
      .sort((a, b) => b.date.localeCompare(a.date));

    if (sortedHistory.length === 0) return { current: 0, best: 0 };

    currentStreak = 1;
    for (let i = 1; i < sortedHistory.length; i++) {
      const d1 = parseISO(sortedHistory[i - 1].date);
      const d2 = parseISO(sortedHistory[i].date);

      const diffInDays = Math.round((d1.getTime() - d2.getTime()) / (1000 * 60 * 60 * 24));

      if (diffInDays === 1) {
        currentStreak++;
      } else {
        break;
      }
    }

    return { current: currentStreak, best: currentStreak };
  };

  const streak = calculateStreak();

  return (
    <div className="screen-container">
      <div style={streakContainerStyle}>
        <div className="card" style={streakCardStyle}>
          <Flame size={24} color="var(--accent-orange)" />
          <div>
            <p className="text-sm">Sequência Atual</p>
            <p style={streakValueStyle}>{streak.current} Dias</p>
          </div>
        </div>
        <div className="card" style={streakCardStyle}>
          <Trophy size={24} color="var(--accent-orange)" />
          <div>
            <p className="text-sm">Melhor Sequência</p>
            <p style={streakValueStyle}>{streak.best} Dias</p>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 16 }}>
        <div style={calendarHeaderStyle}>
          <h2 className="h2" style={{ marginBottom: 0, textTransform: 'capitalize' }}>
            {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
          </h2>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} style={navButtonStyle}><ChevronLeft size={20} /></button>
            <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} style={navButtonStyle}><ChevronRight size={20} /></button>
          </div>
        </div>

        <div style={calendarGridStyle}>
          {daysHeader.map((d, i) => (
            <div key={i} style={dayHeaderStyle}>{d}</div>
          ))}
          {days.map((day, i) => {
            const status = getDayStatus(day);
            const isCurrentMonth = isSameMonth(day, monthStart);
            return (
              <div key={i} style={{
                ...dayContainerStyle,
                opacity: isCurrentMonth ? 1 : 0.3
              }}>
                <div style={{
                  ...dayCircleStyle,
                  backgroundColor:
                    status === 'completed' ? 'var(--accent-green)' :
                      status === 'missed' ? 'var(--accent-red)' :
                        status === 'scheduled' ? 'var(--surface-light)' :
                          'transparent',
                  border: isToday(day) ? '2px solid var(--primary)' : 'none'
                }}>
                  {format(day, 'd')}
                </div>
              </div>
            );
          })}
        </div>

        <div style={legendStyle}>
          <div style={legendItemStyle}><div style={{ ...dotStyle, backgroundColor: 'var(--accent-green)' }} /> <span>Concluído</span></div>
          <div style={legendItemStyle}><div style={{ ...dotStyle, backgroundColor: 'var(--accent-red)' }} /> <span>Não realizado</span></div>
          <div style={legendItemStyle}><div style={{ ...dotStyle, backgroundColor: 'var(--surface-light)' }} /> <span>Agendado</span></div>
        </div>
      </div>
    </div>
  );
};

const streakContainerStyle: React.CSSProperties = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 };
const streakCardStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 12, padding: 16, marginBottom: 0 };
const streakValueStyle: React.CSSProperties = { fontSize: 18, fontWeight: 800 };
const calendarHeaderStyle: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 };
const navButtonStyle: React.CSSProperties = { background: 'var(--surface-light)', padding: 6, borderRadius: 8, border: 'none', color: 'white', cursor: 'pointer' };
const calendarGridStyle: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 };
const dayHeaderStyle: React.CSSProperties = { textAlign: 'center', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', padding: '8px 0' };
const dayContainerStyle: React.CSSProperties = { aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const dayCircleStyle: React.CSSProperties = { width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600 };
const legendStyle: React.CSSProperties = { display: 'flex', justifyContent: 'center', gap: 16, marginTop: 24, borderTop: '1px solid var(--surface-light)', paddingTop: 16 };
const legendItemStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)' };
const dotStyle: React.CSSProperties = { width: 8, height: 8, borderRadius: '50%' };

export default CalendarScreen;
