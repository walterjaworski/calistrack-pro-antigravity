import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowLeft, ChevronDown, ChevronUp, GripVertical, Image as ImageIcon, Library, Plus, Save, Trash2, Video } from 'lucide-react';
import React, { useRef, useState } from 'react';
import ExerciseLibrary from '../components/ExerciseLibrary';
import type { ExerciseLibraryItem } from '../data/exercises';
import type { DayOfWeek, Exercise, Workout } from '../types';

interface WorkoutEditorProps {
  workout: Workout | null;
  onSave: (workout: Workout) => void;
  onCancel: () => void;
}

const SortableExerciseItem = ({ exercise, onRemove, onUpdate }: {
  exercise: Exercise;
  onRemove: (id: string) => void;
  onUpdate: (id: string, updates: Partial<Exercise>) => void;
}) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: exercise.id });
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasImageError, setHasImageError] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdate(exercise.id, { image: reader.result as string });
        setHasImageError(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const getPreview = () => {
    if (exercise.image) return exercise.image;
    if (exercise.gifUrl) return exercise.gifUrl;
    return null;
  };

  const preview = getPreview();

  return (
    <div ref={setNodeRef} style={{ ...style, ...exerciseItemStyle }} className="card">
      <div style={{ display: 'flex', alignItems: 'center', width: '100%', gap: 12 }}>
        <div {...attributes} {...listeners} style={gripStyle}>
          <GripVertical size={20} color="var(--text-secondary)" />
        </div>

        <div className="exercise-preview-small">
          {preview && !hasImageError ? (
            <img
              src={preview}
              alt=""
              onError={() => setHasImageError(true)}
            />
          ) : (
            <div className="error-placeholder-small">
              <span>{exercise.name.charAt(0) || '?'}</span>
            </div>
          )}
        </div>

        <div style={exerciseContentStyle}>
          <input
            value={exercise.name}
            onChange={(e) => onUpdate(exercise.id, { name: e.target.value })}
            placeholder="Nome do Exercício"
            style={inputFlatStyle}
          />
          <div style={exerciseRowStyle}>
            <span className="text-secondary text-sm">
              {exercise.type === 'reps' ? `${exercise.reps} reps` : `${exercise.duration}s`} • {exercise.restTime}s descanso
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 4 }}>
          <button onClick={() => setIsExpanded(!isExpanded)} className="icon-btn">
            {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>
          <button onClick={() => onRemove(exercise.id)} style={removeButtonStyle}>
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="exercise-edit-details">
          <div className="edit-grid">
            <div className="edit-col">
              <label>Tipo</label>
              <select
                value={exercise.type}
                onChange={(e) => onUpdate(exercise.id, { type: e.target.value as any })}
                style={selectSmallStyle}
              >
                <option value="reps">Reps</option>
                <option value="time">Tempo</option>
              </select>
            </div>

            <div className="edit-col">
              <label>{exercise.type === 'reps' ? 'Reps' : 'Segundos'}</label>
              <input
                type="number"
                value={exercise.type === 'reps' ? (exercise.reps || '') : (exercise.duration || '')}
                onChange={(e) => onUpdate(exercise.id, exercise.type === 'reps' ? { reps: parseInt(e.target.value) || 0 } : { duration: parseInt(e.target.value) || 0 })}
                style={inputSmallStyle}
              />
            </div>

            <div className="edit-col">
              <label>Descanso (s)</label>
              <input
                type="number"
                value={exercise.restTime}
                onChange={(e) => onUpdate(exercise.id, { restTime: parseInt(e.target.value) || 0 })}
                style={inputSmallStyle}
              />
            </div>
          </div>

          <div className="media-edit">
            <label>Opções de Mídia</label>
            <div className="media-actions">
              <button
                className={`media-btn ${exercise.image ? 'active' : ''}`}
                onClick={() => fileInputRef.current?.click()}
              >
                <ImageIcon size={18} />
                <span>{exercise.image ? 'Trocar Imagem' : 'Subir Imagem'}</span>
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                style={{ display: 'none' }}
              />

              <div className="video-url-input">
                <Video size={18} color="#888" />
                <input
                  type="text"
                  placeholder="Colar URL do YouTube/Vídeo"
                  value={exercise.videoUrl || ''}
                  onChange={(e) => onUpdate(exercise.id, { videoUrl: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .exercise-preview-small {
    width: 48px;
    height: 48px;
    background: #333;
    border-radius: 8px;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .exercise-preview-small img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    background: #2a2a2a;
  }
  .error-placeholder-small {
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, #4f46e5, #9333ea);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 20px;
    font-weight: 800;
  }
  .preview-placeholder {
    width: 100%;
    height: 100%;
  }
        .exercise-edit-details {
          margin-top: 16px;
          padding-top: 16px;
          border-top: 1px solid #333;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .edit-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
        }
        .edit-col {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .edit-col label {
          font-size: 11px;
          color: #888;
          text-transform: uppercase;
          font-weight: 700;
        }
        .media-edit label {
          font-size: 11px;
          color: #888;
          text-transform: uppercase;
          font-weight: 700;
          display: block;
          margin-bottom: 8px;
        }
        .media-actions {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .media-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #333;
          color: white;
          border: none;
          padding: 8px 12px;
          border-radius: 8px;
          font-size: 13px;
          cursor: pointer;
        }
        .media-btn.active {
          background: #4f46e5;
        }
        .video-url-input {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #1a1a1a;
          border: 1px solid #333;
          padding: 4px 12px;
          border-radius: 8px;
        }
        .video-url-input input {
          background: transparent;
          border: none;
          color: white;
          font-size: 13px;
          width: 100%;
          padding: 6px 0;
          outline: none;
        }
        .icon-btn {
          background: none;
          border: none;
          color: #888;
          padding: 4px;
          cursor: pointer;
        }
      `}</style>
    </div>
  );
};

const WorkoutEditor: React.FC<WorkoutEditorProps> = ({ workout, onSave, onCancel }) => {
  const [name, setName] = useState(workout?.name || '');
  const [daysOfWeek, setDaysOfWeek] = useState<DayOfWeek[]>(workout?.daysOfWeek || []);
  const [exercises, setExercises] = useState<Exercise[]>(workout?.exercises || []);
  const [showLibrary, setShowLibrary] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const toggleDay = (day: DayOfWeek) => {
    setDaysOfWeek(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day].sort()
    );
  };

  const addCustomExercise = () => {
    const newExercise: Exercise = {
      id: crypto.randomUUID(),
      name: '',
      type: 'reps',
      reps: 10,
      restTime: 60,
    };
    setExercises([...exercises, newExercise]);
  };

  const addFromLibrary = (libEx: ExerciseLibraryItem) => {
    const newExercise: Exercise = {
      id: crypto.randomUUID(),
      name: libEx.name,
      type: 'reps',
      reps: 12,
      restTime: 60,
      libraryId: libEx.id,
      gifUrl: libEx.gifUrl,
      targetMuscles: [libEx.target],
      instructions: libEx.instructions,
    };
    setExercises([...exercises, newExercise]);
    setShowLibrary(false);
  };

  const removeExercise = (id: string) => {
    setExercises(exercises.filter(e => e.id !== id));
  };

  const updateExercise = (id: string, updates: Partial<Exercise>) => {
    setExercises(exercises.map(e => e.id === id ? { ...e, ...updates } : e));
  };

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      setExercises((items) => {
        const oldIndex = items.findIndex(i => i.id === active.id);
        const newIndex = items.findIndex(i => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const handleSave = () => {
    if (!name.trim()) return alert('Por favor, insira um nome para o treino');
    if (exercises.length === 0) return alert('Adicione pelo menos um exercício');

    onSave({
      id: workout?.id || crypto.randomUUID(),
      name,
      daysOfWeek,
      exercises,
      createdAt: workout?.createdAt || new Date().toISOString()
    });
  };

  const days = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

  return (
    <div className="screen-container">
      <div style={headerStyle}>
        <button onClick={onCancel} style={iconButtonStyle}><ArrowLeft size={24} /></button>
        <h1 className="h2" style={{ margin: 0 }}>{workout ? 'Editar Treino' : 'Novo Treino'}</h1>
        <button onClick={handleSave} style={saveButtonStyle}><Save size={20} /><span>Salvar</span></button>
      </div>

      <div className="card">
        <label className="text-secondary text-xs" style={{ display: 'block', marginBottom: 8, textTransform: 'uppercase', fontWeight: 700 }}>Nome do Treino</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="ex: Membros Superiores"
          style={inputLargeStyle}
        />

        <label className="text-secondary text-xs" style={{ display: 'block', marginBottom: 12, marginTop: 20, textTransform: 'uppercase', fontWeight: 700 }}>Dias de Treino</label>
        <div style={daysGridStyle}>
          {days.map((day, i) => (
            <button
              key={i}
              onClick={() => toggleDay(i as DayOfWeek)}
              style={{
                ...dayButtonStyle,
                backgroundColor: daysOfWeek.includes(i as DayOfWeek) ? 'var(--primary)' : 'var(--surface-light)',
                color: daysOfWeek.includes(i as DayOfWeek) ? 'white' : 'var(--text-secondary)',
                border: 'none'
              }}
            >
              {day}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 className="h2" style={{ margin: 0 }}>Exercícios</h2>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={() => setShowLibrary(true)} className="action-btn-outline">
            <Library size={18} />
            <span>Biblioteca</span>
          </button>
          <button onClick={addCustomExercise} className="action-btn">
            <Plus size={18} />
            <span>Personalizado</span>
          </button>
        </div>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={exercises.map(e => e.id)} strategy={verticalListSortingStrategy}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 100 }}>
            {exercises.map(exercise => (
              <SortableExerciseItem
                key={exercise.id}
                exercise={exercise}
                onRemove={removeExercise}
                onUpdate={updateExercise}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {showLibrary && (
        <ExerciseLibrary
          onSelect={addFromLibrary}
          onClose={() => setShowLibrary(false)}
        />
      )}

      <style>{`
        .action-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          background: var(--primary);
          color: white;
          border: none;
          padding: 8px 14px;
          border-radius: 10px;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
        }
        .action-btn-outline {
          display: flex;
          align-items: center;
          gap: 6px;
          background: rgba(79, 70, 229, 0.1);
          color: var(--primary);
          border: 1px solid rgba(79, 70, 229, 0.2);
          padding: 8px 14px;
          border-radius: 10px;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
        }
      `}</style>
    </div>
  );
};

const headerStyle: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 };
const iconButtonStyle: React.CSSProperties = { background: 'none', color: 'var(--text-primary)', padding: 8, border: 'none', cursor: 'pointer' };
const saveButtonStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 8, backgroundColor: 'var(--accent-green)', color: 'white', padding: '8px 16px', fontWeight: 700, borderRadius: 10, border: 'none', cursor: 'pointer' };
const inputLargeStyle: React.CSSProperties = { width: '100%', padding: '14px', borderRadius: 12, border: '1px solid var(--surface-light)', backgroundColor: 'var(--bg-color)', color: 'white', fontSize: 16, outline: 'none' };
const daysGridStyle: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8 };
const dayButtonStyle: React.CSSProperties = { width: '100%', aspectRatio: '1', borderRadius: '50%', fontSize: 13, fontWeight: 700, cursor: 'pointer' };
const exerciseItemStyle: React.CSSProperties = { display: 'flex', padding: 16, flexDirection: 'column', gap: 0, marginBottom: 0 };
const gripStyle: React.CSSProperties = { cursor: 'grab', padding: 4 };
const exerciseContentStyle: React.CSSProperties = { flex: 1, display: 'flex', flexDirection: 'column', gap: 2 };
const inputFlatStyle: React.CSSProperties = { background: 'none', border: 'none', color: 'white', fontSize: 16, fontWeight: 700, padding: 0, width: '100%', outline: 'none' };
const exerciseRowStyle: React.CSSProperties = { display: 'flex', gap: 12, alignItems: 'center' };
const selectSmallStyle: React.CSSProperties = { backgroundColor: '#333', color: 'white', border: 'none', padding: '8px 12px', borderRadius: 8, fontSize: 14, outline: 'none' };
const inputSmallStyle: React.CSSProperties = { backgroundColor: '#333', color: 'white', border: 'none', padding: '8px 12px', borderRadius: 8, fontSize: 14, width: '100%', outline: 'none' };
const removeButtonStyle: React.CSSProperties = { background: 'none', color: 'var(--accent-red)', padding: 8, border: 'none', cursor: 'pointer' };

export default WorkoutEditor;
