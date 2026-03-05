import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, Pause, Play, SkipForward, Video, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import type { Workout } from '../types';

interface WorkoutExecutionProps {
  workout: Workout;
  onFinish: (completed: boolean) => void;
}

const WorkoutExecution: React.FC<WorkoutExecutionProps> = ({ workout, onFinish }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [hasMediaError, setHasMediaError] = useState(false);
  const [showInstructions, setShowInstructions] = useState(true);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  const currentExercise = workout.exercises[currentIndex];
  const nextExercise = workout.exercises[currentIndex + 1];

  // Reset error and instructions state when exercise changes
  useEffect(() => {
    setHasMediaError(false);
    setShowInstructions(true);
  }, [currentIndex]);

  // Wake Lock & Fullscreen Logic
  useEffect(() => {
    const requestWakeLock = async () => {
      try {
        if ('wakeLock' in navigator) {
          wakeLockRef.current = await navigator.wakeLock.request('screen');
        }
      } catch (err) {
        console.error('Wake Lock failed:', err);
      }
    };

    const enterFullscreen = () => {
      const doc = window.document.documentElement;
      if (doc.requestFullscreen) {
        doc.requestFullscreen().catch(err => console.log('Fullscreen failed:', err));
      }
    };

    requestWakeLock();
    enterFullscreen();

    return () => {
      wakeLockRef.current?.release();
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(err => console.log('Exit fullscreen failed:', err));
      }
    };
  }, []);

  // Timer Logic
  useEffect(() => {
    let interval: number | undefined;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      if (isResting) {
        handleNext();
      } else if (currentExercise.type === 'time') {
        startRest();
      }
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, isResting]);

  useEffect(() => {
    if (currentExercise.type === 'time' && !isResting) {
      setTimeLeft(currentExercise.duration || 30);
      setIsActive(false); // Wait for user to press play
    }
  }, [currentIndex, isResting]);

  const startRest = () => {
    if (currentExercise.restTime > 0) {
      setTimeLeft(currentExercise.restTime);
      setIsResting(true);
      setIsActive(true);
    } else {
      handleNext();
    }
  };

  const handleNext = () => {
    if (currentIndex < workout.exercises.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setIsResting(false);
      setIsActive(false);
      setTimeLeft(0);
    } else {
      onFinish(true);
    }
  };

  const handleBack = () => {
    if (isResting) {
      setIsResting(false);
      setIsActive(false);
    } else if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setIsResting(false);
      setIsActive(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderMedia = (exercise: typeof currentExercise) => {
    if (exercise.image || exercise.gifUrl) {
      if (hasMediaError) {
        return (
          <div className="media-error-placeholder">
            <div className="placeholder-icon">
              {exercise.name.charAt(0)}
            </div>
            <div className="placeholder-text">
              Ganhando força... {exercise.name}
            </div>
          </div>
        );
      }
      return (
        <img
          src={exercise.image || exercise.gifUrl}
          alt={exercise.name}
          className="media-preview"
          onError={() => setHasMediaError(true)}
        />
      );
    }

    if (exercise.videoUrl) {
      return (
        <div className="video-placeholder">
          <Video size={48} color="var(--primary)" />
          <span>Vídeo Disponível</span>
          <a href={exercise.videoUrl} target="_blank" rel="noopener noreferrer" className="video-link">Ver Vídeo</a>
        </div>
      );
    }
    return <div className="media-placeholder-item">Sem Mídia</div>;
  };

  return (
    <div style={containerStyle}>
      <header style={headerStyle}>
        <div style={progressContainerStyle}>
          <div style={{ ...progressBarStyle, width: `${((currentIndex + (isResting ? 0.5 : 0)) / workout.exercises.length) * 100}%` }} />
        </div>
        <button onClick={() => onFinish(false)} style={closeButtonStyle}><X size={24} /></button>
      </header>

      <main style={mainContentStyle}>
        <AnimatePresence mode="wait">
          <motion.div
            key={isResting ? `rest-${currentIndex}` : `ex-${currentIndex}`}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info) => {
              if (info.offset.x < -100) handleNext();
              if (info.offset.x > 100) handleBack();
            }}
            style={contentWrapperStyle}
          >
            {isResting ? (
              <>
                <div className="rest-display">
                  <p className="status-label">DESCANSO</p>
                  <h1 className="large-timer">{formatTime(timeLeft)}</h1>
                  <div className="next-preview-card">
                    <p className="next-label">PRÓXIMO</p>
                    <h2 className="next-name">{nextExercise?.name}</h2>
                    <div className="next-meta">
                      {nextExercise?.type === 'reps' ? `${nextExercise.reps} reps` : `${nextExercise?.duration}s`}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="exercise-display">
                  <div className="media-container">
                    {renderMedia(currentExercise)}
                  </div>
                  <p className="status-label">EXERCÍCIO {currentIndex + 1} DE {workout.exercises.length}</p>
                  <h1 className="exercise-title">{currentExercise.name}</h1>

                  {/* Instruction panel — visible before exercise starts */}
                  {showInstructions && currentExercise.instructions && (
                    <div className="instruction-panel">
                      <p className="instruction-text">{currentExercise.instructions}</p>
                    </div>
                  )}

                  {/* Counter / timer — visible when instructions are hidden */}
                  {!showInstructions && (
                    <div className="focus-value">
                      {currentExercise.type === 'time' ? (
                        <h2 className="large-timer">{formatTime(timeLeft)}</h2>
                      ) : (
                        <h2 className="reps-count">{currentExercise.reps} <span className="reps-label">REPS</span></h2>
                      )}
                    </div>
                  )}

                  {/* When instructions shown and type=reps, preview reps count */}
                  {showInstructions && currentExercise.type === 'reps' && (
                    <div className="focus-value" style={{ opacity: 0.4 }}>
                      <h2 className="reps-count">{currentExercise.reps} <span className="reps-label">REPS</span></h2>
                    </div>
                  )}
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer style={footerStyle}>
        <div className="execution-controls">
          <button onClick={handleBack} style={secondaryButtonStyle} disabled={currentIndex === 0 && !isResting}>
            <div className="icon-wrapper"><ArrowLeft size={24} /></div>
            <span>Voltar</span>
          </button>

          {currentExercise.type === 'time' || isResting ? (
            <button onClick={() => { setShowInstructions(false); setIsActive(!isActive); }} className="play-pause-btn">
              {isActive ? <Pause size={36} fill="white" /> : <Play size={36} fill="white" style={{ marginLeft: 4 }} />}
            </button>
          ) : (
            <button onClick={() => { setShowInstructions(false); startRest(); }} className="complete-btn">
              <Check size={40} />
            </button>
          )}

          <button onClick={handleNext} style={secondaryButtonStyle}>
            <div className="icon-wrapper"><SkipForward size={24} /></div>
            <span>Pular</span>
          </button>
        </div>
      </footer>

      <style>{`
        .media-container {
            width: 100%;
            aspect-ratio: 4/3;
            background: #111;
            border-radius: 20px;
            overflow: hidden;
            margin-bottom: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 1px solid #333;
            position: relative;
        }
        .media-preview {
            width: 100%;
            height: 100%;
            object-fit: cover;
            background: #111;
        }
        .media-error-placeholder {
            width: 100%;
            height: 100%;
            background: linear-gradient(135deg, #1e1b4b, #312e81);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 16px;
            padding: 20px;
        }
        .placeholder-icon {
            width: 80px;
            height: 80px;
            background: rgba(255,255,255,0.1);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 40px;
            font-weight: 900;
            color: var(--primary);
            border: 2px solid rgba(79, 70, 229, 0.3);
        }
        .placeholder-text {
            color: #888;
            font-size: 16px;
            font-weight: 600;
            text-align: center;
        }
        .video-placeholder {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 12px;
            color: #888;
        }
        .video-link {
            padding: 8px 16px;
            background: var(--primary);
            color: white;
            border-radius: 8px;
            text-decoration: none;
            font-size: 14px;
            font-weight: 600;
        }
        .status-label {
            color: var(--primary);
            font-weight: 800;
            letter-spacing: 0.2em;
            text-transform: uppercase;
            font-size: 14px;
            margin-bottom: 8px;
        }
        .exercise-title {
            font-size: 32px;
            font-weight: 900;
            margin-bottom: 12px;
            line-height: 1.1;
        }
        .instruction-panel {
            background: rgba(79, 70, 229, 0.08);
            border: 1px solid rgba(79, 70, 229, 0.25);
            border-left: 3px solid var(--primary);
            border-radius: 12px;
            padding: 12px 16px;
            margin-bottom: 16px;
        }
        .instruction-text {
            font-size: 14px;
            color: var(--text-secondary);
            line-height: 1.5;
            margin: 0;
        }
        .large-timer {
            font-size: 80px;
            font-weight: 900;
            font-variant-numeric: tabular-nums;
            color: white;
        }
        .reps-count {
            font-size: 100px;
            font-weight: 900;
            line-height: 1;
        }
        .reps-label {
            font-size: 24px;
            color: var(--text-secondary);
            font-weight: 700;
        }
        .rest-display {
            padding: 20px;
        }
        .next-preview-card {
            background: var(--surface-light);
            padding: 24px;
            border-radius: 24px;
            margin-top: 40px;
            text-align: left;
        }
        .next-label {
            color: var(--primary);
            font-size: 12px;
            font-weight: 800;
            margin-bottom: 8px;
        }
        .next-name {
            font-size: 24px;
            font-weight: 800;
            margin-bottom: 4px;
        }
        .next-meta {
            color: var(--text-secondary);
            font-weight: 600;
        }
        .execution-controls {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 20px;
        }
        .play-pause-btn, .complete-btn {
            width: 90px;
            height: 90px;
            border-radius: 45px;
            background: var(--primary);
            color: white;
            border: none;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 10px 20px rgba(79, 70, 229, 0.3);
            cursor: pointer;
        }
        .complete-btn {
            background: var(--accent-green);
            box-shadow: 0 10px 20px rgba(34, 197, 94, 0.3);
        }
        .icon-wrapper {
            width: 50px;
            height: 50px;
            border-radius: 25px;
            background: var(--surface-light);
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 4px;
        }
        .media-placeholder-item {
            color: #444;
            font-weight: 700;
        }
      `}</style>
    </div>
  );
};

const containerStyle: React.CSSProperties = { position: 'fixed', inset: 0, backgroundColor: 'var(--bg-color)', zIndex: 2000, display: 'flex', flexDirection: 'column', padding: 'env(safe-area-inset-top) 24px env(safe-area-inset-bottom) 24px' };
const headerStyle: React.CSSProperties = { height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, marginBottom: 12 };
const progressContainerStyle: React.CSSProperties = { flex: 1, height: 8, backgroundColor: 'var(--surface-light)', borderRadius: 4, overflow: 'hidden' };
const progressBarStyle: React.CSSProperties = { height: '100%', backgroundColor: 'var(--primary)', transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)' };
const closeButtonStyle: React.CSSProperties = { background: 'none', color: 'var(--text-secondary)', border: 'none', padding: 8, cursor: 'pointer' };
const mainContentStyle: React.CSSProperties = { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', position: 'relative' };
const contentWrapperStyle: React.CSSProperties = { width: '100%', maxWidth: 500 };
const footerStyle: React.CSSProperties = { paddingBottom: 'calc(env(safe-area-inset-bottom) + 24px)', paddingTop: 24 };
const secondaryButtonStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', color: 'var(--text-secondary)', border: 'none', fontSize: 13, fontWeight: 700, minWidth: 64, cursor: 'pointer' };

export default WorkoutExecution;
