// Analítica de entrenamiento: 1RM estimado, volumen, récords y tendencia.

/** 1RM estimado: media de Epley y Brzycki hasta 12 reps; Epley por encima (Brzycki se dispara). */
export function estimate1RM(weight, reps) {
    const w = Number(weight);
    const r = Number(reps);
    if (!(w > 0) || !(r > 0)) return 0;
    if (r === 1) return w;
    const epley = w * (1 + r / 30);
    if (r > 12) return epley;
    const brzycki = w * (36 / (37 - r));
    return (epley + brzycki) / 2;
}

function dayKey(iso) {
    const d = new Date(iso);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${month}-${day}`;
}

const round1 = (n) => Math.round(n * 10) / 10;

/**
 * Agrupa las series por día y calcula, para cada día, peso máximo, 1RM estimado,
 * volumen y marca los récords personales (superar estrictamente el mejor anterior).
 */
export function summarizeSessions(sets) {
    const byDay = new Map();
    for (const set of sets) {
        const weight = Number(set.weight);
        const reps = Number(set.reps);
        if (!(weight > 0) || !(reps > 0) || !set.date) continue;
        const key = dayKey(set.date);
        if (!byDay.has(key)) {
            byDay.set(key, { key, dateISO: set.date, topWeight: 0, e1rm: 0, volume: 0, sets: 0, reps: 0 });
        }
        const day = byDay.get(key);
        day.topWeight = Math.max(day.topWeight, weight);
        day.e1rm = Math.max(day.e1rm, estimate1RM(weight, reps));
        day.volume += weight * reps;
        day.sets += 1;
        day.reps += reps;
    }

    const days = [...byDay.values()].sort((a, b) => a.key.localeCompare(b.key));
    let bestWeight = 0;
    let bestE1rm = 0;
    return days.map((day, index) => {
        const isWeightPR = index > 0 && day.topWeight > bestWeight;
        const isE1rmPR = index > 0 && day.e1rm > bestE1rm;
        bestWeight = Math.max(bestWeight, day.topWeight);
        bestE1rm = Math.max(bestE1rm, day.e1rm);
        return {
            ...day,
            e1rm: round1(day.e1rm),
            volume: Math.round(day.volume),
            isWeightPR,
            isE1rmPR
        };
    });
}

/** Resumen de una ventana de sesiones. La tendencia es null si no hay base fiable. */
export function computeStats(sessions) {
    if (sessions.length === 0) return null;
    const first = sessions[0].e1rm;
    const last = sessions[sessions.length - 1].e1rm;
    const trend = sessions.length > 1 && first > 0 ? round1(((last - first) / first) * 100) : null;
    return {
        bestWeight: Math.max(...sessions.map(s => s.topWeight)),
        bestE1rm: Math.max(...sessions.map(s => s.e1rm)),
        avgVolume: Math.round(sessions.reduce((sum, s) => sum + s.volume, 0) / sessions.length),
        trend,
        sessions: sessions.length,
        records: sessions.filter(s => s.isWeightPR || s.isE1rmPR).length
    };
}

/** Filtra sesiones de los últimos `days` días; 0 significa todo el histórico. */
export function sessionsInRange(sessions, days, now = Date.now()) {
    if (!days) return sessions;
    const cutoff = now - days * 24 * 60 * 60 * 1000;
    return sessions.filter(s => new Date(s.dateISO).getTime() >= cutoff);
}
