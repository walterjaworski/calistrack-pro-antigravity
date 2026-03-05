import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Trophy } from 'lucide-react';
import React, { useEffect } from 'react';

interface CelebrationOverlayProps {
  isVisible: boolean;
  onClose: () => void;
  message?: string;
}

const CelebrationOverlay: React.FC<CelebrationOverlayProps> = ({
  isVisible,
  onClose,
  message = "Parabéns! Você concluiu o treino do dia!"
}) => {
  const [showDialog, setShowDialog] = React.useState(false);

  useEffect(() => {
    if (isVisible) {
      // Start confetti IMMEDIATELY
      const duration = 6 * 1000; // Longer duration (6s)
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 45, spread: 360, ticks: 100, zIndex: 6000 };

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval: any = setInterval(() => {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 70 * (timeLeft / duration);
        confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
        });
        confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
        });
      }, 250);

      // Delay the dialog appearance by a few milliseconds
      const timer = setTimeout(() => setShowDialog(true), 600);

      return () => {
        clearInterval(interval);
        clearTimeout(timer);
        setShowDialog(false);
      };
    }
  }, [isVisible]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={overlayStyle}
        >
          {showDialog && (
            <motion.div
              initial={{ scale: 0.5, y: 100, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.5, y: 100, opacity: 0 }}
              transition={{ type: 'spring', damping: 20, stiffness: 100 }}
              style={cardStyle}
              className="card"
            >
              <div style={iconContainerStyle}>
                <Trophy size={64} color="var(--accent-orange)" />
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3 }}
                  style={checkBadgeStyle}
                >
                  <CheckCircle2 size={24} color="white" fill="var(--accent-green)" />
                </motion.div>
              </div>

              <h2 style={titleStyle}>{message}</h2>
              <p style={subtitleStyle}>Cada treino conta. Continue com essa consistência!</p>

              <button
                onClick={onClose}
                style={buttonStyle}
                className="btn btn-primary"
              >
                Continuar
              </button>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.6)', // Less dark to let confetti shine
  backdropFilter: 'blur(10px)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 5000, // Higher priority
  padding: 24,
};

const cardStyle: React.CSSProperties = {
  maxWidth: 400,
  width: '100%',
  textAlign: 'center',
  padding: '48px 32px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 24,
  position: 'relative',
  border: '2px solid rgba(255, 165, 0, 0.3)',
};

const iconContainerStyle: React.CSSProperties = {
  position: 'relative',
  marginBottom: 8,
};

const checkBadgeStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: -4,
  right: -4,
};

const titleStyle: React.CSSProperties = {
  fontSize: 28,
  fontWeight: 900,
  lineHeight: 1.2,
  margin: 0,
};

const subtitleStyle: React.CSSProperties = {
  fontSize: 16,
  color: 'var(--text-secondary)',
  margin: 0,
};

const buttonStyle: React.CSSProperties = {
  width: '100%',
  marginTop: 12,
  padding: '16px',
  fontSize: 16,
  fontWeight: 700,
  borderRadius: 12,
  border: 'none',
  backgroundColor: 'var(--primary)',
  color: 'white',
  cursor: 'pointer',
};

export default CelebrationOverlay;
