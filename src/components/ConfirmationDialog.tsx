import { AlertCircle, X } from 'lucide-react';
import React from 'react';

interface ConfirmationDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  isDestructive?: boolean;
}

const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  onConfirm,
  onCancel,
  isDestructive = true,
}) => {
  if (!isOpen) return null;

  return (
    <div style={overlayStyle}>
      <div className="card" style={dialogStyle}>
        <div style={headerStyle}>
          <div style={titleAreaStyle}>
            {isDestructive && <AlertCircle size={20} color="var(--accent-red)" />}
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>{title}</h3>
          </div>
          <button onClick={onCancel} style={closeButtonStyle}>
            <X size={20} />
          </button>
        </div>

        <div style={bodyStyle}>
          <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            {message}
          </p>
        </div>

        <div style={footerStyle}>
          <button onClick={onCancel} style={cancelButtonStyle}>
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            style={{
              ...confirmButtonStyle,
              backgroundColor: isDestructive ? 'var(--accent-red)' : 'var(--primary)'
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.75)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 3000,
  padding: 20,
  backdropFilter: 'blur(4px)',
};

const dialogStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: 400,
  padding: 0,
  overflow: 'hidden',
  animation: 'modalSlideUp 0.3s ease-out',
};

const headerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '20px 20px 16px',
};

const titleAreaStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
};

const closeButtonStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: 'var(--text-secondary)',
  cursor: 'pointer',
  padding: 4,
};

const bodyStyle: React.CSSProperties = {
  padding: '0 20px 24px',
};

const footerStyle: React.CSSProperties = {
  display: 'flex',
  gap: 12,
  padding: '16px 20px',
  backgroundColor: 'var(--surface-light)',
  justifyContent: 'flex-end',
};

const cancelButtonStyle: React.CSSProperties = {
  padding: '10px 16px',
  borderRadius: 10,
  border: '1px solid #333',
  backgroundColor: 'transparent',
  color: 'white',
  fontWeight: 600,
  cursor: 'pointer',
};

const confirmButtonStyle: React.CSSProperties = {
  padding: '10px 20px',
  borderRadius: 10,
  border: 'none',
  color: 'white',
  fontWeight: 700,
  cursor: 'pointer',
};

export default ConfirmationDialog;
