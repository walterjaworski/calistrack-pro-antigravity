import { Calendar, Dumbbell, LayoutGrid } from 'lucide-react';
import React from 'react';

interface NavigationProps {
  activeTab: 'today' | 'workouts' | 'calendar';
  onTabChange: (tab: 'today' | 'workouts' | 'calendar') => void;
}

const Navigation: React.FC<NavigationProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'today', label: 'Hoje', icon: LayoutGrid },
    { id: 'workouts', label: 'Treinos', icon: Dumbbell },
    { id: 'calendar', label: 'Calendário', icon: Calendar },
  ] as const;

  return (
    <nav style={navStyle}>
      <div style={containerStyle}>
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            style={{
              ...buttonStyle,
              color: activeTab === id ? 'var(--primary)' : 'var(--text-secondary)',
              border: 'none',
            }}
          >
            <Icon size={24} style={{ marginBottom: 4 }} />
            <span style={labelStyle}>{label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};

const navStyle: React.CSSProperties = {
  position: 'fixed',
  bottom: 0,
  left: 0,
  right: 0,
  height: 'var(--nav-height)',
  backgroundColor: 'var(--surface-color)',
  borderTop: '1px solid var(--surface-light)',
  paddingBottom: 'env(safe-area-inset-bottom)',
  zIndex: 1000,
};

const containerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-around',
  alignItems: 'center',
  height: '100%',
  maxWidth: 600,
  margin: '0 auto',
};

const buttonStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  background: 'none',
  padding: '8px 12px',
  flex: 1,
  cursor: 'pointer',
};

const labelStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 600,
};

export default Navigation;
