import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { TrendingUp, Trophy } from 'lucide-react';
import { getWorkouts, getExercisesByWorkout, getExerciseSets } from '../db/database';
import { summarizeSessions, computeStats, sessionsInRange } from '../utils/analytics';

// Recharts pesa mucho: solo se descarga al abrir Progreso
const ProgressChart = lazy(() => import('./ProgressChart'));

const RANGES = [
    { id: 30, label: '30 días' },
    { id: 90, label: '90 días' },
    { id: 180, label: '6 meses' },
    { id: 0, label: 'Todo' }
];

const METRIC_OPTIONS = [
    { id: 'e1rm', label: '1RM estimado' },
    { id: 'topWeight', label: 'Peso máximo' },
    { id: 'volume', label: 'Volumen' }
];

export default function ProgressCharts() {
    const [exercises, setExercises] = useState([]);
    const [selectedExercise, setSelectedExercise] = useState(null);
    const [allSessions, setAllSessions] = useState([]);
    const [range, setRange] = useState(90);
    const [metric, setMetric] = useState('e1rm');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        async function loadExercises() {
            const workouts = await getWorkouts();
            const lists = await Promise.all(workouts.map(async w => {
                const items = await getExercisesByWorkout(w.id);
                return items.map(ex => ({ ...ex, workoutName: w.name }));
            }));
            if (cancelled) return;
            const flat = lists.flat();
            setExercises(flat);
            if (flat.length > 0) setSelectedExercise(flat[0].id);
            else setLoading(false);
        }
        loadExercises();
        return () => { cancelled = true; };
    }, []);

    useEffect(() => {
        if (selectedExercise == null) return;
        let cancelled = false;
        async function loadProgress() {
            setLoading(true);
            const sets = await getExerciseSets(selectedExercise);
            if (cancelled) return;
            setAllSessions(summarizeSessions(sets));
            setLoading(false);
        }
        loadProgress();
        return () => { cancelled = true; };
    }, [selectedExercise]);

    const sessions = useMemo(() => sessionsInRange(allSessions, range), [allSessions, range]);
    const stats = useMemo(() => computeStats(sessions), [sessions]);
    const lastRecord = useMemo(() => [...sessions].reverse().find(s => s.isWeightPR || s.isE1rmPR), [sessions]);
    const selectedName = exercises.find(e => e.id === selectedExercise)?.name || '';

    return (
        <div className="container page animate-fadeIn">
            <h2 className="page-title">Progreso</h2>

            <div className="form-group">
                <label htmlFor="exercise-select">Ejercicio</label>
                <select
                    id="exercise-select"
                    className="input"
                    value={selectedExercise ?? ''}
                    onChange={(e) => setSelectedExercise(parseInt(e.target.value, 10))}
                >
                    {exercises.map(exercise => (
                        <option key={exercise.id} value={exercise.id}>
                            {exercise.name} ({exercise.workoutName})
                        </option>
                    ))}
                </select>
            </div>

            <div className="chips" role="group" aria-label="Periodo">
                {RANGES.map(r => (
                    <button key={r.id} type="button" className="chip" aria-pressed={range === r.id} onClick={() => setRange(r.id)}>
                        {r.label}
                    </button>
                ))}
            </div>

            {stats && (
                <div className="stats section-gap">
                    <div className="stat">
                        <div className="stat-label">Mejor peso</div>
                        <div className="stat-value">{stats.bestWeight}<span className="stat-unit">kg</span></div>
                    </div>
                    <div className="stat">
                        <div className="stat-label">1RM estimado</div>
                        <div className="stat-value stat-accent">{stats.bestE1rm}<span className="stat-unit">kg</span></div>
                    </div>
                    <div className="stat">
                        <div className="stat-label">Volumen medio</div>
                        <div className="stat-value">{stats.avgVolume}<span className="stat-unit">kg</span></div>
                    </div>
                    <div className="stat">
                        <div className="stat-label">Tendencia 1RM</div>
                        {stats.trend === null ? (
                            <div className="stat-value muted" title="Hace falta más de una sesión en el periodo">–</div>
                        ) : (
                            <div className={`stat-value ${stats.trend >= 0 ? 'stat-up' : 'stat-down'}`}>
                                {stats.trend > 0 ? '+' : ''}{stats.trend}<span className="stat-unit">%</span>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {stats && lastRecord && (
                <div className="record-banner section-gap">
                    <Trophy size={20} aria-hidden="true" />
                    <span>
                        <strong>{stats.records} {stats.records === 1 ? 'récord' : 'récords'}</strong> en este periodo. El último, {lastRecord.topWeight} kg con 1RM estimado de {lastRecord.e1rm} kg.
                    </span>
                </div>
            )}

            {sessions.length > 0 ? (
                <section className="card section-gap" aria-labelledby="chart-title">
                    <h4 id="chart-title">{selectedName}</h4>
                    <div className="chips" role="group" aria-label="Métrica">
                        {METRIC_OPTIONS.map(m => (
                            <button key={m.id} type="button" className="chip" aria-pressed={metric === m.id} onClick={() => setMetric(m.id)}>
                                {m.label}
                            </button>
                        ))}
                    </div>
                    <div className="mt-md">
                        <Suspense fallback={<div className="chart-box row justify-center"><div className="spinner" /></div>}>
                            <ProgressChart data={sessions} metric={metric} />
                        </Suspense>
                    </div>
                    <p className="meta mt-md" style={{ marginBottom: 0 }}>
                        El 1RM se estima con la media de Epley y Brzycki. Los puntos rojos marcan récords personales.
                    </p>
                </section>
            ) : (
                <div className="card section-gap empty-state">
                    <TrendingUp size={44} aria-hidden="true" />
                    <p>{loading ? 'Cargando datos…' : 'No hay series de este ejercicio en el periodo elegido.'}</p>
                    {!loading && <p className="meta">Completa sesiones para ver tu evolución.</p>}
                </div>
            )}
        </div>
    );
}
