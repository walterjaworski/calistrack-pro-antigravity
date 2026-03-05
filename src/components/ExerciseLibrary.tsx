import { motion } from 'framer-motion';
import { Info, Plus, Search, X } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import type { ExerciseLibraryItem } from '../data/exercises';
import { EXERCISE_LIBRARY } from '../data/exercises';

interface ExerciseLibraryProps {
  onSelect: (exercise: ExerciseLibraryItem) => void;
  onClose: () => void;
}

const ExerciseListItem = ({ ex, onSelect }: { ex: ExerciseLibraryItem, onSelect: (ex: ExerciseLibraryItem) => void }) => {
  const [hasError, setHasError] = useState(false);
  const showPlaceholder = !ex.gifUrl || hasError;

  return (
    <motion.div
      className="exercise-card"
      whileTap={{ scale: 0.98 }}
      onClick={() => onSelect(ex)}
    >
      <div className="exercise-preview">
        {!showPlaceholder ? (
          <img
            src={ex.gifUrl}
            alt={ex.name}
            loading="lazy"
            onError={() => setHasError(true)}
          />
        ) : (
          <div className="error-placeholder">
            <span>{ex.name.charAt(0)}</span>
          </div>
        )}
        <div className="preview-badge">{ex.target}</div>
      </div>
      <div className="exercise-info">
        <h3>{ex.name}</h3>
        <p>{ex.bodyPart} • {ex.equipment}</p>
        {ex.instructions && (
          <p className="exercise-hint">{ex.instructions}</p>
        )}
      </div>
      <div className="add-action">
        <Plus size={20} />
      </div>
    </motion.div>
  );
};

const ExerciseLibrary: React.FC<ExerciseLibraryProps> = ({ onSelect, onClose }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = useMemo(() => {
    const cats = new Set(EXERCISE_LIBRARY.map(ex => ex.bodyPart));
    return Array.from(cats);
  }, []);

  const filteredExercises = useMemo(() => {
    return EXERCISE_LIBRARY.filter(ex => {
      const matchesSearch = ex.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = !selectedCategory || ex.bodyPart === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div className="exercise-library-overlay">
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="exercise-library-sheet"
      >
        <div className="library-header">
          <button onClick={onClose} className="close-btn">
            <X size={24} />
          </button>
          <h2>Biblioteca de Exercícios</h2>
        </div>

        <div className="search-container">
          <div className="search-bar">
            <Search size={20} className="search-icon" />
            <input
              type="text"
              placeholder="Buscar exercícios..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
          </div>
        </div>

        <div className="category-filters">
          <button
            className={`filter-chip ${!selectedCategory ? 'active' : ''}`}
            onClick={() => setSelectedCategory(null)}
          >
            Todos
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              className={`filter-chip ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>

        <div className="exercise-list">
          {filteredExercises.length > 0 ? (
            filteredExercises.map(ex => (
              <ExerciseListItem key={ex.id} ex={ex} onSelect={onSelect} />
            ))
          ) : (
            <div className="empty-results">
              <Info size={48} opacity={0.5} />
              <p>Nenhum exercício encontrado</p>
            </div>
          )}
        </div>
      </motion.div>

      <style>{`
        .exercise-library-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.8);
          backdrop-filter: blur(8px);
          z-index: 2000;
          display: flex;
          align-items: flex-end;
        }
        .exercise-library-sheet {
          width: 100%;
          height: 90vh;
          background: #1a1a1a;
          border-radius: 24px 24px 0 0;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          box-shadow: 0 -10px 40px rgba(0,0,0,0.5);
        }
        .library-header {
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 16px;
          border-bottom: 1px solid #333;
        }
        .library-header h2 {
          margin: 0;
          font-size: 20px;
          font-weight: 700;
          color: white;
        }
        .close-btn {
          background: #333;
          border: none;
          color: white;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }
        .search-container {
          padding: 16px 20px;
        }
        .search-bar {
          background: #2a2a2a;
          border-radius: 14px;
          padding: 0 16px;
          display: flex;
          align-items: center;
          gap: 12px;
          height: 50px;
          border: 1px solid transparent;
          transition: border-color 0.2s;
        }
        .search-bar:focus-within {
          border-color: #4f46e5;
        }
        .search-icon {
          color: #888;
        }
        .search-bar input {
          background: transparent;
          border: none;
          color: white;
          width: 100%;
          height: 100%;
          font-size: 16px;
          outline: none;
        }
        .category-filters {
          padding: 0 20px 16px;
          display: flex;
          gap: 8px;
          overflow-x: auto;
          scrollbar-width: none;
        }
        .category-filters::-webkit-scrollbar { display: none; }
        .filter-chip {
          background: #2a2a2a;
          border: none;
          color: #aaa;
          padding: 6px 14px;
          border-radius: 20px;
          white-space: nowrap;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.2s;
        }
        .filter-chip.active {
          background: #4f46e5;
          color: white;
        }
        .exercise-list {
          flex: 1;
          overflow-y: auto;
          padding: 0 20px 40px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .exercise-card {
          background: #2a2a2a;
          border-radius: 16px;
          padding: 12px;
          display: flex;
          align-items: center;
          gap: 16px;
          cursor: pointer;
        }
        .exercise-preview {
          width: 80px;
          height: 80px;
          background: white;
          border-radius: 12px;
          overflow: hidden;
          position: relative;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .exercise-preview img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .error-placeholder {
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #4f46e5, #9333ea);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 32px;
          font-weight: 900;
        }
        .preview-badge {
          position: absolute;
          bottom: 4px;
          left: 4px;
          right: 4px;
          background: rgba(0,0,0,0.6);
          color: white;
          font-size: 10px;
          font-weight: 700;
          padding: 2px;
          border-radius: 4px;
          text-align: center;
          text-transform: uppercase;
        }
        .exercise-info {
          flex: 1;
        }
        .exercise-info h3 {
          margin: 0 0 4px;
          font-size: 16px;
          font-weight: 700;
          color: white;
          line-height: 1.2;
        }
        .exercise-info p {
          margin: 0;
          font-size: 13px;
          color: #888;
          text-transform: capitalize;
        }
        .exercise-hint {
          margin: 4px 0 0 !important;
          font-size: 11px !important;
          color: #666 !important;
          font-style: italic;
          text-transform: none !important;
          line-height: 1.4;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .add-action {
          color: #4f46e5;
          background: rgba(79, 70, 229, 0.1);
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .empty-results {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px 20px;
          color: #888;
          text-align: center;
        }
        .empty-results p {
          margin-top: 16px;
          font-size: 16px;
        }
      `}</style>
    </div>
  );
};

export default ExerciseLibrary;
