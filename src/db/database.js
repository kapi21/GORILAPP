import Dexie from 'dexie';

export const db = new Dexie('GorilAppDB');

db.version(4).stores({
  workouts: '++id, name, day, order, block',
  exercises: '++id, workoutId, name, muscleGroup, sets, reps, rir, rest, order, exerciseDbId, gifUrl',
  sessions: '++id, workoutId, date, duration, notes, block, motivation',
  sets: '++id, sessionId, exerciseId, setNumber, weight, reps, rir, rpe, date',
  notes: '++id, exerciseId, note, date'
});

// Mutex to prevent concurrent initializations (e.g. React StrictMode)
let initPromise = null;

// Initialize database with seeded workouts (fixed IDs) & zero duplicates
export function initializeDatabase() {
  if (!initPromise) {
    initPromise = (async () => {
      try {
        const { workoutData } = await import('../data/workoutData');
        const seedCount = workoutData.length;

        await db.transaction('rw', [db.workouts, db.exercises, db.sessions, db.sets, db.notes], async () => {
        // 1. Clean up any workouts outside the seed range or without id
        const existingWorkouts = await db.workouts.toArray();
        for (const w of existingWorkouts) {
          if (!w.id || w.id > seedCount) {
            await db.exercises.where('workoutId').equals(w.id).delete();
            await db.workouts.delete(w.id);
          }
        }

        // 2. Insert or update seed sessions idempotently with fixed IDs 1..N
        for (let i = 0; i < workoutData.length; i++) {
          const workout = workoutData[i];
          const workoutId = i + 1;

          await db.workouts.put({
            id: workoutId,
            name: workout.name,
            day: workout.day,
            order: workout.order || workoutId,
            block: workout.block || 'Rutina Septiembre'
          });

          // Clean existing exercises for this workoutId first to avoid duplicates
          await db.exercises.where('workoutId').equals(workoutId).delete();

          for (let eIdx = 0; eIdx < workout.exercises.length; eIdx++) {
            const exercise = workout.exercises[eIdx];
            await db.exercises.put({
              id: (workoutId * 100) + eIdx + 1,
              workoutId,
              name: exercise.name,
              muscleGroup: exercise.muscleGroup || '',
              sets: exercise.sets,
              reps: exercise.reps,
              rir: exercise.rir,
              rest: exercise.rest,
              order: exercise.order || eIdx + 1,
              exerciseDbId: exercise.exerciseDbId || '',
              gifUrl: exercise.gifUrl || '',
              notes: exercise.notes || ''
            });
          }
        }

        // 3. Remap orphan sessions whose workoutId is outside the seed
        const allSessions = await db.sessions.toArray();
        for (const s of allSessions) {
          if (!s.workoutId || s.workoutId > seedCount) {
            const mappedWorkoutId = (((s.workoutId || 1) - 1) % seedCount) + 1;
            await db.sessions.update(s.id, { workoutId: mappedWorkoutId });
          }
        }

        // 4. Asegurar Sesión 1 (18 series) si no existe
        const session1 = await db.sessions.get(1);
        if (!session1) {
          await db.sessions.put({
            id: 1,
            workoutId: 1,
            date: '2026-09-21T15:10:37.184Z',
            duration: 3,
            notes: '',
            motivation: '',
            block: 'Rutina Septiembre'
          });

          const setsDataS1 = [
            { id: 1, sessionId: 1, exerciseId: 101, setNumber: 1, weight: 52, reps: 10, rir: '0', date: '2026-09-21T15:10:54.599Z' },
            { id: 2, sessionId: 1, exerciseId: 101, setNumber: 2, weight: 52, reps: 10, rir: '0', date: '2026-09-21T15:10:57.702Z' },
            { id: 3, sessionId: 1, exerciseId: 101, setNumber: 3, weight: 52, reps: 10, rir: 'F', date: '2026-09-21T15:11:01.559Z' },
            { id: 4, sessionId: 1, exerciseId: 102, setNumber: 1, weight: 50, reps: 8, rir: '0', date: '2026-09-21T15:11:18.958Z' },
            { id: 5, sessionId: 1, exerciseId: 102, setNumber: 2, weight: 45, reps: 10, rir: '0', date: '2026-09-21T15:11:29.812Z' },
            { id: 6, sessionId: 1, exerciseId: 103, setNumber: 1, weight: 54, reps: 10, rir: '0', date: '2026-09-21T15:11:42.858Z' },
            { id: 7, sessionId: 1, exerciseId: 103, setNumber: 2, weight: 54, reps: 10, rir: '1', date: '2026-09-21T15:11:47.518Z' },
            { id: 8, sessionId: 1, exerciseId: 103, setNumber: 3, weight: 54, reps: 10, rir: '0', date: '2026-09-21T15:11:53.367Z' },
            { id: 9, sessionId: 1, exerciseId: 104, setNumber: 1, weight: 41, reps: 10, rir: '0', date: '2026-09-21T15:12:22.087Z' },
            { id: 10, sessionId: 1, exerciseId: 104, setNumber: 2, weight: 41, reps: 10, rir: '1', date: '2026-09-21T15:12:32.779Z' },
            { id: 11, sessionId: 1, exerciseId: 105, setNumber: 1, weight: 65, reps: 8, rir: '0', date: '2026-09-21T15:13:07.193Z' },
            { id: 12, sessionId: 1, exerciseId: 105, setNumber: 2, weight: 50, reps: 10, rir: '0', date: '2026-09-21T15:13:16.790Z' },
            { id: 13, sessionId: 1, exerciseId: 106, setNumber: 1, weight: 140, reps: 8, rir: 'F', date: '2026-09-21T15:13:36.634Z' },
            { id: 14, sessionId: 1, exerciseId: 106, setNumber: 2, weight: 140, reps: 8, rir: 'F', date: '2026-09-21T15:13:42.290Z' },
            { id: 15, sessionId: 1, exerciseId: 107, setNumber: 1, weight: 73, reps: 10, rir: '1', date: '2026-09-21T15:13:57.363Z' },
            { id: 16, sessionId: 1, exerciseId: 107, setNumber: 2, weight: 73, reps: 10, rir: '0', date: '2026-09-21T15:14:01.530Z' },
            { id: 17, sessionId: 1, exerciseId: 108, setNumber: 1, weight: 91, reps: 10, rir: '0', date: '2026-09-21T15:14:10.954Z' },
            { id: 18, sessionId: 1, exerciseId: 108, setNumber: 2, weight: 91, reps: 10, rir: 'F', date: '2026-09-21T15:14:14.929Z' }
          ];

          for (const s of setsDataS1) {
            await db.sets.put(s);
          }
        }

        // 5. Vincular y asegurar Sesión 2 recuperada (16 series de hoy)
        const session2 = await db.sessions.get(16);
        if (!session2) {
          await db.sessions.put({
            id: 16,
            workoutId: 2,
            date: '2026-10-20T05:11:19.199Z',
            duration: 60,
            notes: '',
            motivation: '',
            block: 'Rutina Septiembre'
          });

          const setsDataS2 = [
            { id: 150, sessionId: 16, exerciseId: 201, setNumber: 1, weight: 40, reps: 6, rir: '0', rpe: null, date: '2026-10-20T05:11:19.199Z' },
            { id: 151, sessionId: 16, exerciseId: 201, setNumber: 2, weight: 45, reps: 5, rir: '1', rpe: null, date: '2026-10-20T05:14:13.309Z' },
            { id: 152, sessionId: 16, exerciseId: 202, setNumber: 1, weight: 10, reps: 10, rir: '0', rpe: null, date: '2026-10-20T05:20:31.578Z' },
            { id: 153, sessionId: 16, exerciseId: 202, setNumber: 2, weight: 10, reps: 10, rir: 'F', rpe: null, date: '2026-10-20T05:23:16.160Z' },
            { id: 154, sessionId: 16, exerciseId: 202, setNumber: 3, weight: 10, reps: 9, rir: 'PARCIALES', rpe: null, date: '2026-10-20T05:27:02.596Z' },
            { id: 155, sessionId: 16, exerciseId: 203, setNumber: 1, weight: 40, reps: 9, rir: '2', rpe: null, date: '2026-10-20T05:32:04.636Z' },
            { id: 156, sessionId: 16, exerciseId: 203, setNumber: 2, weight: 40, reps: 9, rir: '1', rpe: null, date: '2026-10-20T05:43:21.257Z' },
            { id: 157, sessionId: 16, exerciseId: 204, setNumber: 1, weight: 12.7, reps: 9, rir: '0', rpe: null, date: '2026-10-20T05:51:25.841Z' },
            { id: 158, sessionId: 16, exerciseId: 204, setNumber: 2, weight: 12.7, reps: 9, rir: 'F', rpe: null, date: '2026-10-20T05:51:28.538Z' },
            { id: 159, sessionId: 16, exerciseId: 204, setNumber: 3, weight: 12.7, reps: 9, rir: 'F', rpe: null, date: '2026-10-20T05:51:33.728Z' },
            { id: 160, sessionId: 16, exerciseId: 205, setNumber: 1, weight: 14.7, reps: 10, rir: '0', rpe: null, date: '2026-10-20T05:55:12.536Z' },
            { id: 161, sessionId: 16, exerciseId: 205, setNumber: 2, weight: 14.7, reps: 10, rir: '0', rpe: null, date: '2026-10-20T05:56:36.447Z' },
            { id: 162, sessionId: 16, exerciseId: 206, setNumber: 1, weight: 7.5, reps: 13, rir: '0', rpe: null, date: '2026-10-20T06:03:10.349Z' },
            { id: 163, sessionId: 16, exerciseId: 206, setNumber: 2, weight: 7.5, reps: 10, rir: 'F', rpe: null, date: '2026-10-20T06:06:00.009Z' },
            { id: 164, sessionId: 16, exerciseId: 207, setNumber: 1, weight: 10, reps: 10, rir: '1', rpe: null, date: '2026-10-20T06:07:48.425Z' },
            { id: 165, sessionId: 16, exerciseId: 207, setNumber: 2, weight: 10, reps: 9, rir: '1', rpe: null, date: '2026-10-20T06:11:29.689Z' }
          ];

          for (const s of setsDataS2) {
            await db.sets.put(s);
          }
        }

        // 6. Cargar notas personales si no existen
        const notesData = [
          { id: 1, exerciseId: 104, note: 'Dice el bro que paseo marítimo', date: '2026-09-28T05:31:31.137Z' },
          { id: 2, exerciseId: 204, note: 'Crusaito', date: '2026-09-29T05:35:07.058Z' },
          { id: 3, exerciseId: 402, note: 'Lesión manguito', date: '2026-10-08T05:16:34.488Z' }
        ];
        for (const n of notesData) {
          const exists = await db.notes.get(n.id);
          if (!exists) {
            await db.notes.put(n);
          }
        }
      });
      console.log('GorilApp: Base de datos sincronizada con Sesión 1, Sesión 2 y notas.');
    } catch (err) {
      initPromise = null;
      console.error('Error inicializando Dexie DB:', err);
      throw err;
    }
  })();
}
return initPromise;
}

export async function importCompletedSessionSeed() {
  await db.sessions.clear();
  await db.sets.clear();
  await db.notes.clear();

  await db.sessions.put({
    id: 1,
    workoutId: 1,
    date: '2026-09-21T15:10:37.184Z',
    duration: 3,
    notes: '',
    motivation: '',
    block: 'Rutina Septiembre'
  });

  await db.sessions.put({
    id: 16,
    workoutId: 2,
    date: '2026-10-20T05:11:19.199Z',
    duration: 60,
    notes: '',
    motivation: '',
    block: 'Rutina Septiembre'
  });

  const allSets = [
    { id: 1, sessionId: 1, exerciseId: 101, setNumber: 1, weight: 52, reps: 10, rir: '0', date: '2026-09-21T15:10:54.599Z' },
    { id: 2, sessionId: 1, exerciseId: 101, setNumber: 2, weight: 52, reps: 10, rir: '0', date: '2026-09-21T15:10:57.702Z' },
    { id: 3, sessionId: 1, exerciseId: 101, setNumber: 3, weight: 52, reps: 10, rir: 'F', date: '2026-09-21T15:11:01.559Z' },
    { id: 4, sessionId: 1, exerciseId: 102, setNumber: 1, weight: 50, reps: 8, rir: '0', date: '2026-09-21T15:11:18.958Z' },
    { id: 5, sessionId: 1, exerciseId: 102, setNumber: 2, weight: 45, reps: 10, rir: '0', date: '2026-09-21T15:11:29.812Z' },
    { id: 6, sessionId: 1, exerciseId: 103, setNumber: 1, weight: 54, reps: 10, rir: '0', date: '2026-09-21T15:11:42.858Z' },
    { id: 7, sessionId: 1, exerciseId: 103, setNumber: 2, weight: 54, reps: 10, rir: '1', date: '2026-09-21T15:11:47.518Z' },
    { id: 8, sessionId: 1, exerciseId: 103, setNumber: 3, weight: 54, reps: 10, rir: '0', date: '2026-09-21T15:11:53.367Z' },
    { id: 9, sessionId: 1, exerciseId: 104, setNumber: 1, weight: 41, reps: 10, rir: '0', date: '2026-09-21T15:12:22.087Z' },
    { id: 10, sessionId: 1, exerciseId: 104, setNumber: 2, weight: 41, reps: 10, rir: '1', date: '2026-09-21T15:12:32.779Z' },
    { id: 11, sessionId: 1, exerciseId: 105, setNumber: 1, weight: 65, reps: 8, rir: '0', date: '2026-09-21T15:13:07.193Z' },
    { id: 12, sessionId: 1, exerciseId: 105, setNumber: 2, weight: 50, reps: 10, rir: '0', date: '2026-09-21T15:13:16.790Z' },
    { id: 13, sessionId: 1, exerciseId: 106, setNumber: 1, weight: 140, reps: 8, rir: 'F', date: '2026-09-21T15:13:36.634Z' },
    { id: 14, sessionId: 1, exerciseId: 106, setNumber: 2, weight: 140, reps: 8, rir: 'F', date: '2026-09-21T15:13:42.290Z' },
    { id: 15, sessionId: 1, exerciseId: 107, setNumber: 1, weight: 73, reps: 10, rir: '1', date: '2026-09-21T15:13:57.363Z' },
    { id: 16, sessionId: 1, exerciseId: 107, setNumber: 2, weight: 73, reps: 10, rir: '0', date: '2026-09-21T15:14:01.530Z' },
    { id: 17, sessionId: 1, exerciseId: 108, setNumber: 1, weight: 91, reps: 10, rir: '0', date: '2026-09-21T15:14:10.954Z' },
    { id: 18, sessionId: 1, exerciseId: 108, setNumber: 2, weight: 91, reps: 10, rir: 'F', date: '2026-09-21T15:14:14.929Z' },
    { id: 150, sessionId: 16, exerciseId: 201, setNumber: 1, weight: 40, reps: 6, rir: '0', rpe: null, date: '2026-10-20T05:11:19.199Z' },
    { id: 151, sessionId: 16, exerciseId: 201, setNumber: 2, weight: 45, reps: 5, rir: '1', rpe: null, date: '2026-10-20T05:14:13.309Z' },
    { id: 152, sessionId: 16, exerciseId: 202, setNumber: 1, weight: 10, reps: 10, rir: '0', rpe: null, date: '2026-10-20T05:20:31.578Z' },
    { id: 153, sessionId: 16, exerciseId: 202, setNumber: 2, weight: 10, reps: 10, rir: 'F', rpe: null, date: '2026-10-20T05:23:16.160Z' },
    { id: 154, sessionId: 16, exerciseId: 202, setNumber: 3, weight: 10, reps: 9, rir: 'PARCIALES', rpe: null, date: '2026-10-20T05:27:02.596Z' },
    { id: 155, sessionId: 16, exerciseId: 203, setNumber: 1, weight: 40, reps: 9, rir: '2', rpe: null, date: '2026-10-20T05:32:04.636Z' },
    { id: 156, sessionId: 16, exerciseId: 203, setNumber: 2, weight: 40, reps: 9, rir: '1', rpe: null, date: '2026-10-20T05:43:21.257Z' },
    { id: 157, sessionId: 16, exerciseId: 204, setNumber: 1, weight: 12.7, reps: 9, rir: '0', rpe: null, date: '2026-10-20T05:51:25.841Z' },
    { id: 158, sessionId: 16, exerciseId: 204, setNumber: 2, weight: 12.7, reps: 9, rir: 'F', rpe: null, date: '2026-10-20T05:51:28.538Z' },
    { id: 159, sessionId: 16, exerciseId: 204, setNumber: 3, weight: 12.7, reps: 9, rir: 'F', rpe: null, date: '2026-10-20T05:51:33.728Z' },
    { id: 160, sessionId: 16, exerciseId: 205, setNumber: 1, weight: 14.7, reps: 10, rir: '0', rpe: null, date: '2026-10-20T05:55:12.536Z' },
    { id: 161, sessionId: 16, exerciseId: 205, setNumber: 2, weight: 14.7, reps: 10, rir: '0', rpe: null, date: '2026-10-20T05:56:36.447Z' },
    { id: 162, sessionId: 16, exerciseId: 206, setNumber: 1, weight: 7.5, reps: 13, rir: '0', rpe: null, date: '2026-10-20T06:03:10.349Z' },
    { id: 163, sessionId: 16, exerciseId: 206, setNumber: 2, weight: 7.5, reps: 10, rir: 'F', rpe: null, date: '2026-10-20T06:06:00.009Z' },
    { id: 164, sessionId: 16, exerciseId: 207, setNumber: 1, weight: 10, reps: 10, rir: '1', rpe: null, date: '2026-10-20T06:07:48.425Z' },
    { id: 165, sessionId: 16, exerciseId: 207, setNumber: 2, weight: 10, reps: 9, rir: '1', rpe: null, date: '2026-10-20T06:11:29.689Z' }
  ];

  for (const s of allSets) {
    await db.sets.put(s);
  }

  const allNotes = [
    { id: 1, exerciseId: 104, note: 'Dice el bro que paseo marítimo', date: '2026-09-28T05:31:31.137Z' },
    { id: 2, exerciseId: 204, note: 'Crusaito', date: '2026-09-29T05:35:07.058Z' },
    { id: 3, exerciseId: 402, note: 'Lesión manguito', date: '2026-10-08T05:16:34.488Z' }
  ];

  for (const n of allNotes) {
    await db.notes.put(n);
  }

  return { success: true, message: 'Sesiones 1 y 2 cargadas correctamente (34 series, 3 notas).' };
}

// Helper functions
export async function getWorkouts() {
  return await db.workouts.orderBy('order').toArray();
}

export async function getAvailableBlocks() {
  const allWorkouts = await db.workouts.toArray();
  const blocks = Array.from(new Set(allWorkouts.map(w => w.block || 'Rutina Base (PPL 5 Días)')));
  const priority = ['Rutina Septiembre', 'Mesociclo 2'];
  return blocks.sort((a, b) => {
    const ia = priority.indexOf(a);
    const ib = priority.indexOf(b);
    if (ia !== -1 || ib !== -1) {
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    }
    return a.localeCompare(b);
  });
}

export async function getWorkoutsByBlock(block) {
  if (!block) return await getWorkouts();
  return await db.workouts.where('block').equals(block).sortBy('order');
}

export async function getWorkoutById(id) {
  return await db.workouts.get(id);
}

export async function getExercisesByWorkout(workoutId) {
  return await db.exercises.where('workoutId').equals(workoutId).sortBy('order');
}

export async function getExerciseById(id) {
  return await db.exercises.get(id);
}

export async function addExercise(exerciseData) {
  const lastExercise = await db.exercises
    .where('workoutId')
    .equals(exerciseData.workoutId)
    .reverse()
    .sortBy('order');

  const order = lastExercise.length > 0 ? lastExercise[0].order + 1 : 0;

  return await db.exercises.add({
    ...exerciseData,
    order,
    muscleGroup: exerciseData.muscleGroup || '',
    gifUrl: exerciseData.gifUrl || '',
    notes: exerciseData.notes || '',
    exerciseDbId: exerciseData.exerciseDbId || 'custom'
  });
}

export async function updateExercise(id, updates) {
  return await db.exercises.update(id, updates);
}

export async function deleteExercise(id) {
  return await db.exercises.delete(id);
}

export async function createSession(workoutId, notes = '', motivation = '', block = '') {
  return await db.sessions.add({
    workoutId,
    date: new Date().toISOString(),
    duration: 0,
    notes,
    motivation,
    block
  });
}

export async function updateSession(sessionId, data) {
  return await db.sessions.update(sessionId, data);
}

export async function deleteSession(sessionId) {
  await db.sets.where('sessionId').equals(sessionId).delete();
  return await db.sessions.delete(sessionId);
}

export async function addSet(sessionId, exerciseId, setNumber, weight, reps, rir, rpe = null) {
  return await db.sets.add({
    sessionId,
    exerciseId,
    setNumber,
    weight,
    reps,
    rir: rir !== undefined ? rir : '',
    rpe,
    date: new Date().toISOString()
  });
}

export async function updateSet(setId, updates) {
  return await db.sets.update(setId, updates);
}

export async function deleteSet(setId) {
  return await db.sets.delete(setId);
}

export async function getSetsBySession(sessionId) {
  return await db.sets.where('sessionId').equals(sessionId).toArray();
}

export async function getSetsByExercise(exerciseId, limit = 10) {
  return await db.sets
    .where('exerciseId')
    .equals(exerciseId)
    .reverse()
    .limit(limit)
    .toArray();
}

export async function getSessions(limit = 30) {
  return await db.sessions.orderBy('date').reverse().limit(limit).toArray();
}

export async function getSessionsByWorkout(workoutId, limit = 10) {
  return await db.sessions
    .where('workoutId')
    .equals(workoutId)
    .reverse()
    .limit(limit)
    .toArray();
}

export async function addNote(exerciseId, note) {
  return await db.notes.add({
    exerciseId,
    note,
    date: new Date().toISOString()
  });
}

export async function getNotesByExercise(exerciseId) {
  return await db.notes
    .where('exerciseId')
    .equals(exerciseId)
    .reverse()
    .toArray();
}

export async function getProgressData(exerciseId, days = 90) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  const sets = await db.sets
    .where('exerciseId')
    .equals(exerciseId)
    .filter(set => new Date(set.date) >= cutoffDate)
    .toArray();

  const progressByDate = {};
  sets.forEach(set => {
    const date = new Date(set.date).toLocaleDateString();
    if (!progressByDate[date] || set.weight > progressByDate[date].weight) {
      progressByDate[date] = {
        dateISO: set.date,
        date,
        weight: set.weight,
        reps: set.reps
      };
    }
  });

  return Object.values(progressByDate).sort((a, b) =>
    new Date(a.dateISO) - new Date(b.dateISO)
  );
}

/** Resincroniza todo el catálogo de rutinas con IDs fijos (no borra historial). */
export async function syncRutinaSeptiembre() {
  return syncWorkoutCatalog();
}

export async function syncWorkoutCatalog() {
  const { workoutData } = await import('../data/workoutData');
  const seedCount = workoutData.length;
  let exerciseCount = 0;

  await db.transaction('rw', [db.workouts, db.exercises], async () => {
    const existing = await db.workouts.toArray();
    for (const w of existing) {
      if (!w.id || w.id > seedCount) {
        await db.exercises.where('workoutId').equals(w.id).delete();
        await db.workouts.delete(w.id);
      }
    }

    for (let i = 0; i < workoutData.length; i++) {
      const workout = workoutData[i];
      const workoutId = i + 1;

      await db.workouts.put({
        id: workoutId,
        name: workout.name,
        day: workout.day,
        order: workout.order || workoutId,
        block: workout.block || 'Rutina Septiembre'
      });

      await db.exercises.where('workoutId').equals(workoutId).delete();

      for (let eIdx = 0; eIdx < workout.exercises.length; eIdx++) {
        const exercise = workout.exercises[eIdx];
        await db.exercises.put({
          id: (workoutId * 100) + eIdx + 1,
          workoutId,
          name: exercise.name,
          muscleGroup: exercise.muscleGroup || '',
          sets: exercise.sets,
          reps: exercise.reps,
          rir: exercise.rir,
          rest: exercise.rest,
          order: exercise.order || eIdx + 1,
          exerciseDbId: exercise.exerciseDbId || '',
          gifUrl: exercise.gifUrl || '',
          notes: exercise.notes || ''
        });
        exerciseCount += 1;
      }
    }
  });

  const blocks = [...new Set(workoutData.map(w => w.block))].join(' + ');
  return {
    success: true,
    message: `${blocks}: ${seedCount} sesiones, ${exerciseCount} ejercicios actualizados`
  };
}


// Todas las series de un ejercicio (sin límite de fecha) para el análisis de progreso
export async function getExerciseSets(exerciseId) {
  return db.sets.where('exerciseId').equals(exerciseId).toArray();
}
