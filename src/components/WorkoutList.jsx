import { useState, useEffect, useCallback } from 'react';
import { ChevronRight, Calendar, Play, Pause, X, Dumbbell, Layers } from 'lucide-react';
import { getWorkouts, getSessionsByWorkout } from '../db/database';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { getSavedSession, clearSession } from '../utils/sessionStorage';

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

    return (
        <div className="container page">
            <div className="row-between page-title">
                <div>
                    <h2 style={{ marginBottom: 0 }}>Rutina Septiembre</h2>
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

            <div className="grid grid-2 section-gap">
                {workouts.map((workout, index) => {
                    const stats = sessionStats[workout.id] || { count: 0, lastSession: null };
                    const hasHistory = stats.count > 0;

                    return (
                        <button
                            key={workout.id}
                            type="button"
                            className="card card-interactive workout-card animate-fadeIn"
                            onClick={() => onSelectWorkout(workout)}
                            style={{ animationDelay: `${index * 60}ms` }}
                        >
                            <span className="badge badge-primary">Sesión {workout.order || index + 1}</span>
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

            {workouts.length === 0 && (
                <div className="empty-state">
                    <Dumbbell size={40} aria-hidden="true" />
                    <p>Cargando sesiones…</p>
                </div>
            )}
        </div>
    );
}
