import { useState, useEffect, useCallback, useMemo } from 'react';
import { ChevronRight, Calendar, Play, Pause, X, Dumbbell, Layers } from 'lucide-react';
import { getWorkouts, getSessionsByWorkout } from '../db/database';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { getSavedSession, clearSession } from '../utils/sessionStorage';

const BLOCK_ORDER = ['Rutina Septiembre', 'Mesociclo 2'];

function sortBlocks(blocks) {
    return [...blocks].sort((a, b) => {
        const ia = BLOCK_ORDER.indexOf(a);
        const ib = BLOCK_ORDER.indexOf(b);
        if (ia !== -1 || ib !== -1) {
            if (ia === -1) return 1;
            if (ib === -1) return -1;
            return ia - ib;
        }
        return a.localeCompare(b);
    });
}

export default function WorkoutList({ onSelectWorkout }) {
    const [workouts, setWorkouts] = useState([]);
    const [sessionStats, setSessionStats] = useState({}); // workoutId -> { count, lastSession }
    const [pausedSession, setPausedSession] = useState(null);

    const loadPausedSession = useCallback(() => {
        const saved = getSavedSession();
        setPausedSession(saved);
    }, []);

    const loadWorkouts = useCallback(async () => {
        const workoutList = await getWorkouts();
        setWorkouts(workoutList);

        const stats = {};
        await Promise.all(
            workoutList.map(async (w) => {
                const sessions = await getSessionsByWorkout(w.id, 50);
                stats[w.id] = {
                    count: sessions.length,
                    lastSession: sessions.length > 0 ? sessions[0] : null
                };
            })
        );
        setSessionStats(stats);
    }, []);

    useEffect(() => {
        loadWorkouts();
        loadPausedSession();
    }, [loadWorkouts, loadPausedSession]);

    const workoutsByBlock = useMemo(() => {
        const groups = new Map();
        for (const workout of workouts) {
            const block = workout.block || 'Sin bloque';
            if (!groups.has(block)) groups.set(block, []);
            groups.get(block).push(workout);
        }
        return sortBlocks([...groups.keys()]).map(block => ({
            block,
            workouts: groups.get(block).sort((a, b) => (a.order || 0) - (b.order || 0))
        }));
    }, [workouts]);

    function handleContinueSession() {
        if (pausedSession) {
            const workout = workouts.find(w => w.id === pausedSession.workoutId);
            if (workout) {
                onSelectWorkout(workout, pausedSession);
            }
        }
    }

    function handleDiscardSession() {
        clearSession();
        setPausedSession(null);
    }

    let cardIndex = 0;

    return (
        <div className="container page">
            <div className="row-between page-title">
                <div>
                    <h2 style={{ marginBottom: 0 }}>Mis rutinas</h2>
                </div>
                <span className="badge">
                    <Layers size={14} aria-hidden="true" />
                    {workouts.length} sesiones
                </span>
            </div>

            {pausedSession && (
                <section className="card resume-card section-gap" aria-labelledby="resume-title">
                    <div className="row">
                        <div className="resume-icon"><Pause size={22} aria-hidden="true" /></div>
                        <div>
                            <h3 id="resume-title" style={{ marginBottom: 0 }}>Sesión en progreso</h3>
                            <p className="meta" style={{ marginBottom: 0 }}>
                                {pausedSession.workoutName}, ejercicio {pausedSession.currentExerciseIndex + 1}
                            </p>
                        </div>
                    </div>
                    <div className="row mt-md">
                        <button type="button" onClick={handleContinueSession} className="btn btn-primary btn-lg" style={{ flex: 1 }}>
                            <Play size={20} aria-hidden="true" />
                            Continuar sesión
                        </button>
                        <button type="button" onClick={handleDiscardSession} className="btn btn-secondary btn-lg" aria-label="Descartar sesión en progreso">
                            <X size={20} aria-hidden="true" />
                        </button>
                    </div>
                </section>
            )}

            {workoutsByBlock.map(({ block, workouts: blockWorkouts }) => (
                <section key={block} className="section-gap" aria-labelledby={`block-${block}`}>
                    <div className="row-between" style={{ marginBottom: 'var(--space-sm)' }}>
                        <h3 id={`block-${block}`} style={{ marginBottom: 0, fontSize: 'var(--text-md)' }}>{block}</h3>
                        <span className="badge">{blockWorkouts.length} sesiones</span>
                    </div>
                    <div className="grid grid-2">
                        {blockWorkouts.map((workout) => {
                            const stats = sessionStats[workout.id] || { count: 0, lastSession: null };
                            const hasHistory = stats.count > 0;
                            const delay = cardIndex * 60;
                            cardIndex += 1;

                            return (
                                <button
                                    key={workout.id}
                                    type="button"
                                    className="card card-interactive workout-card animate-fadeIn"
                                    onClick={() => onSelectWorkout(workout)}
                                    style={{ animationDelay: `${delay}ms` }}
                                >
                                    <span className="badge badge-primary">Sesión {workout.order || workout.id}</span>
                                    <span className="workout-card-name">{workout.name}</span>
                                    <span className="meta">{workout.day}</span>
                                    <span className="workout-card-foot">
                                        <span className="row meta">
                                            <Calendar size={14} aria-hidden="true" />
                                            {hasHistory
                                                ? `${stats.count} ${stats.count === 1 ? 'día' : 'días'}, último ${format(new Date(stats.lastSession.date), 'd MMM', { locale: es })}`
                                                : 'Sin registros todavía'}
                                        </span>
                                        <ChevronRight size={20} aria-hidden="true" />
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </section>
            ))}

            {workouts.length === 0 && (
                <div className="empty-state">
                    <Dumbbell size={40} aria-hidden="true" />
                    <p>Cargando sesiones…</p>
                </div>
            )}
        </div>
    );
}
