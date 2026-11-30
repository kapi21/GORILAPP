import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import ExerciseMedia from './ExerciseMedia';

/**
 * Vista ampliada del GIF/técnica. Se monta en document.body para quedar
 * por encima del sticky header y del temporizador de descanso.
 */
export default function ExercisePreviewModal({ exercise, onClose }) {
    if (!exercise || typeof document === 'undefined') return null;

    return createPortal(
        <div
            className="modal-overlay exercise-preview-overlay"
            style={{ zIndex: 10000 }}
            onClick={onClose}
            role="presentation"
        >
            <div
                className="modal-content"
                style={{ maxWidth: '420px' }}
                onClick={e => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-label={`Técnica: ${exercise.name}`}
            >
                <div className="modal-header">
                    <div>
                        {exercise.muscleGroup && (
                            <span style={{
                                display: 'inline-block',
                                background: 'var(--red-25)',
                                color: 'var(--color-accent-soft)',
                                border: '1px solid var(--primary)',
                                padding: '2px 8px',
                                borderRadius: '4px',
                                fontSize: '0.7rem',
                                fontWeight: 800,
                                marginBottom: '4px'
                            }}>
                                {exercise.muscleGroup}
                            </span>
                        )}
                        <h3 style={{ margin: '4px 0 0 0', fontSize: '1.2rem' }}>{exercise.name}</h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="btn-icon"
                        style={{ background: 'var(--w-10)', color: 'white' }}
                        aria-label="Cerrar vista del ejercicio"
                    >
                        <X size={20} />
                    </button>
                </div>

                <ExerciseMedia
                    exerciseName={exercise.name}
                    exerciseDbId={exercise.exerciseDbId}
                    gifUrl={exercise.gifUrl}
                    height="min(52vh, 320px)"
                    width="100%"
                    autoAnimate={true}
                />

                <div style={{
                    marginTop: 'var(--space-md)',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '8px',
                    background: 'var(--bg-input)',
                    padding: '10px',
                    borderRadius: 'var(--radius-md)',
                    textAlign: 'center'
                }}>
                    <div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>REPS OBJ.</div>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{exercise.reps}</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>RIR OBJ.</div>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-accent-soft)' }}>{exercise.rir || '-'}</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>DESCANSO</div>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{exercise.rest || '2\''}</div>
                    </div>
                </div>

                {exercise.notes && (
                    <p style={{ marginTop: 'var(--space-md)', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        Nota: {exercise.notes}
                    </p>
                )}

                <button type="button" onClick={onClose} className="btn btn-secondary btn-block" style={{ marginTop: 'var(--space-md)' }}>
                    Seguir entrenando
                </button>
            </div>
        </div>,
        document.body
    );
}
