import React from 'react';

const Header: React.FC = () => {
  return (
    <header style={headerStyle}>
      <div style={containerStyle}>
        <img src="/pwa-192x192.png" alt="CalisTrack Logo" style={logoStyle} />
        <span style={nameStyle}>CalisTrack</span>
      </div>
    </header>
  );
};

const headerStyle: React.CSSProperties = {
  padding: '16px 20px',
  backgroundColor: 'var(--bg-color)',
  borderBottom: '1px solid var(--surface-light)',
  position: 'sticky',
  top: 0,
  zIndex: 100,
  display: 'flex',
  justifyContent: 'center',
};

const containerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  maxWidth: 600,
  width: '100%',
};

const logoStyle: React.CSSProperties = {
  width: 32,
  height: 32,
  borderRadius: 8,
};

const nameStyle: React.CSSProperties = {
  fontSize: 20,
  fontWeight: 800,
  letterSpacing: '-0.02em',
  color: 'var(--text-primary)',
};

export default Header;
