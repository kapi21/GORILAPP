import { useState, useEffect, useMemo } from 'react';
import { Calendar, Clock, ChevronRight, Pencil, ArrowLeft, Dumbbell } from 'lucide-react';
import { getSessions, getWorkoutById, getSetsBySession, getExerciseById, updateSet, deleteSet } from '../db/database';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import EditSetModal from './EditSetModal';

export default function History() {
    const [sessions, setSessions] = useState([]);
    const [filter, setFilter] = useState('all');
    const [selectedSession, setSelectedSession] = useState(null);
    const [sessionDetails, setSessionDetails] = useState(null);
    const [editingSet, setEditingSet] = useState(null);

    useEffect(() => {
        loadSessions();
    }, []);

    async function loadSessions() {
        const sessionList = await getSessions();

        const enriched = await Promise.all(
            sessionList.map(async session => {
                const [workout, sets] = await Promise.all([getWorkoutById(session.workoutId), getSetsBySession(session.id)]);
                const volume = sets.reduce((sum, s) => sum + (Number(s.weight) || 0) * (Number(s.reps) || 0), 0);
                return { ...session, workoutName: workout?.name ?? 'Rutina eliminada', setCount: sets.length, volume: Math.round(volume) };
            })
        );

        setSessions(enriched);
    }

    async function loadSessionDetails(session) {
        const sets = await getSetsBySession(session.id);

        const exerciseMap = {};
        for (const set of sets) {
            if (!exerciseMap[set.exerciseId]) {
                const exercise = await getExerciseById(set.exerciseId);
                exerciseMap[set.exerciseId] = {
                    exercise: exercise || { id: set.exerciseId, name: 'Ejercicio' },
                    sets: []
                };
            }
            exerciseMap[set.exerciseId].sets.push(set);
        }

        setSessionDetails(Object.values(exerciseMap));
        setSelectedSession(session);
    }

    async function handleSaveEditedSet(updatedSet) {
        if (updatedSet.id) {
            await updateSet(updatedSet.id, {
                weight: updatedSet.weight,
                reps: updatedSet.reps,
                rir: updatedSet.rir
            });
        }
        setEditingSet(null);
        if (selectedSession) {
            await loadSessionDetails(selectedSession);
            await loadSessions();
        }
    }

    async function handleDeleteSet(setId) {
        if (setId) {
            await deleteSet(setId);
        }
        setEditingSet(null);
        if (selectedSession) {
            await loadSessionDetails(selectedSession);
            await loadSessions();
        }
    }

    const workoutNames = useMemo(() => [...new Set(sessions.map(s => s.workoutName))], [sessions]);
    const visibleSessions = filter === 'all' ? sessions : sessions.filter(s => s.workoutName === filter);

    if (selectedSession && sessionDetails) {
        return (
            <div className="container page animate-fadeIn">
                <button
                    type="button"
                    onClick={() => {
                        setSelectedSession(null);
                        setSessionDetails(null);
                    }}
                    className="btn btn-secondary btn-sm mb-lg"
                >
                    <ArrowLeft size={16} aria-hidden="true" />
                    Volver
                </button>

                <section className="card mb-lg">
                    <h2>{selectedSession.workoutName}</h2>
                    <div className="row meta">
                        <span className="row">
                            <Calendar size={16} aria-hidden="true" />
                            {format(new Date(selectedSession.date), "d 'de' MMMM 'de' yyyy", { locale: es })}
                        </span>
                        {selectedSession.duration > 0 && (
                            <span className="row">
                                <Clock size={16} aria-hidden="true" />
                                {selectedSession.duration} min
                            </span>
                        )}
                    </div>
                </section>

                <h3>Ejercicios realizados</h3>

                <div className="stack">
                    {sessionDetails.map(({ exercise, sets }) => (
                        <section key={exercise.id} className="card">
                            <h4>{exercise.name}</h4>
                            <div className="stack-sm">
                                {sets.map(set => (
                                    <div key={set.id} className="list-row">
                                        <div className="row">
                                            <span className="set-label">Serie {set.setNumber}</span>
                                            <span className="font-semibold">{set.weight} kg × {set.reps} reps</span>
                                            {set.rir && <span className="meta">RIR {set.rir}</span>}
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setEditingSet({ ...set, exerciseName: exercise.name })}
                                            className="btn btn-secondary btn-sm"
                                            aria-label={`Editar serie ${set.setNumber} de ${exercise.name}`}
                                        >
                                            <Pencil size={14} aria-hidden="true" />
                                            Editar
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </section>
                    ))}
                </div>

                {editingSet && (
                    <EditSetModal
                        isOpen={true}
                        set={editingSet}
                        exerciseName={editingSet.exerciseName}
                        onSave={handleSaveEditedSet}
                        onDelete={handleDeleteSet}
                        onClose={() => setEditingSet(null)}
                    />
                )}
            </div>
        );
    }

    return (
        <div className="container page animate-fadeIn">
            <h2 className="page-title">Historial</h2>

            {sessions.length === 0 ? (
                <div className="card empty-state">
                    <Dumbbell size={44} aria-hidden="true" />
                    <p>Aún no has completado ninguna sesión.</p>
                    <p className="meta">Empieza tu primer entrenamiento desde Rutinas.</p>
                </div>
            ) : (
                <>
                    {workoutNames.length > 1 && (
                        <div className="chips mb-md" role="group" aria-label="Filtrar por rutina">
                            <button type="button" className="chip" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>Todas</button>
                            {workoutNames.map(name => (
                                <button key={name} type="button" className="chip" aria-pressed={filter === name} onClick={() => setFilter(name)}>
                                    {name}
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="stack">
                        {visibleSessions.map((session, index) => (
                            <button
                                key={session.id}
                                type="button"
                                className="card card-interactive history-card animate-slideInRight"
                                onClick={() => loadSessionDetails(session)}
                                style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}
                            >
                                <span className="history-card-main">
                                    <span className="history-card-title">{session.workoutName}</span>
                                    <span className="row meta">
                                        <Calendar size={14} aria-hidden="true" />
                                        {format(new Date(session.date), "d 'de' MMMM", { locale: es })}
                                    </span>
                                    <span className="row meta">
                                        {session.duration > 0 && (<><Clock size={14} aria-hidden="true" />{session.duration} min</>)}
                                        {session.setCount > 0 && <span>{session.setCount} series</span>}
                                        {session.volume > 0 && <span>{session.volume} kg de volumen</span>}
                                    </span>
                                </span>
                                <ChevronRight size={20} aria-hidden="true" className="muted" />
                            </button>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
