import { useState, useEffect } from 'react';
import { Download, Upload, Trash2, Database, RefreshCw, Check } from 'lucide-react';
import { exportData, importData, clearAllData, getDatabaseStats } from '../db/backup';
import { syncRutinaSeptiembre, importCompletedSessionSeed } from '../db/database';
import InstallPwaPrompt from './InstallPwaPrompt';
import { useFeedback } from './Feedback';

const APP_VERSION = '2.3.1';

const NEWS = [
    { title: 'GIF en sesión', text: 'Durante el entreno: toca el GIF, «Ver GIF / técnica» o el icono de ampliar (también en el descanso).' },
    { title: 'Mesociclo 2', text: '4 sesiones nuevas (5–8) con GIFs, RIR y notas del plan Curro López (inicio 30/11/2026).' },
    { title: 'Análisis de progreso', text: 'Récords personales, 1RM estimado, volumen por sesión y tendencia fiable en cada ejercicio.' },
    { title: 'Avisos propios', text: 'Confirmaciones y mensajes integrados en la app, sin ventanas del navegador.' }
];

const FEATURES = [
    { title: '100 % privado y offline', text: 'IndexedDB (Dexie) local y PWA instalable.' },
    { title: 'Timers pro', text: 'Tabata, EMOM, AMRAP, For Time y Clock.' }
];

export default function Profile() {
    const { toast, confirm } = useFeedback();
    const [stats, setStats] = useState(null);
    const [syncing, setSyncing] = useState(false);

    useEffect(() => {
        loadStats();
    }, []);

    async function loadStats() {
        const dbStats = await getDatabaseStats();
        setStats(dbStats);
    }

    async function handleSyncSeptiembre() {
        setSyncing(true);
        try {
            const res = await syncRutinaSeptiembre();
            toast(res.message);
            await loadStats();
        } catch (err) {
            toast('Error al sincronizar: ' + err.message, 'error');
        } finally {
            setSyncing(false);
        }
    }

    async function handleLoadSeedSession() {
        const ok = await confirm({
            title: '¿Cargar la sesión de ejemplo?',
            message: 'Sustituye el historial, las series y las notas actuales por la sesión de ejemplo.',
            confirmLabel: 'Cargar y sustituir',
            danger: true
        });
        if (!ok) return;
        try {
            const res = await importCompletedSessionSeed();
            toast(res.message);
            await loadStats();
        } catch (err) {
            toast('Error al cargar la sesión: ' + err.message, 'error');
        }
    }

    async function handleExport() {
        const result = await exportData();
        toast(result.message, result.success === false ? 'error' : 'success');
    }

    async function handleImport(event) {
        const file = event.target.files[0];
        if (!file) return;

        const replace = await confirm({
            title: '¿Cómo importar la copia?',
            message: 'Reemplazar borra los datos actuales y carga la copia. Añadir mantiene los actuales y suma los de la copia.',
            confirmLabel: 'Reemplazar todo',
            cancelLabel: 'Añadir a lo existente',
            danger: true
        });

        const result = await importData(file, replace);
        toast(result.message, result.success ? 'success' : 'error');
        if (result.success) loadStats();
        event.target.value = '';
    }

    async function handleClearData() {
        const first = await confirm({
            title: '¿Borrar todos los datos?',
            message: 'Se eliminarán el historial, las series y las notas. Exporta una copia antes de continuar.',
            confirmLabel: 'Continuar',
            danger: true
        });
        if (!first) return;

        const second = await confirm({
            title: 'Última confirmación',
            message: 'Esta acción no se puede deshacer.',
            confirmLabel: 'Borrar todo',
            cancelLabel: 'Me lo pienso',
            danger: true
        });
        if (!second) return;

        const result = await clearAllData();
        toast(result.message, result.success ? 'success' : 'error');
        if (result.success) loadStats();
    }

    return (
        <div className="container page animate-fadeIn">
            <h2 className="page-title">Perfil</h2>

            <section className="card profile-hero">
                <img src="/logo.png" alt="GorilApp" className="profile-logo" />
                <h3>GorilApp</h3>
                <p className="text-secondary">Tu gymbro de entrenamiento</p>
                <p className="meta">Versión {APP_VERSION} · Desarrollado por Jimmy80</p>
            </section>

            <section className="card section-gap" aria-labelledby="news-title">
                <h4 id="news-title">Novedades de la versión {APP_VERSION}</h4>
                <ul className="feature-list">
                    {NEWS.map(item => (
                        <li key={item.title}>
                            <Check size={18} aria-hidden="true" className="feature-icon" />
                            <span><strong>{item.title}.</strong> {item.text}</span>
                        </li>
                    ))}
                    {FEATURES.map(item => (
                        <li key={item.title}>
                            <Check size={18} aria-hidden="true" className="feature-icon feature-icon-ok" />
                            <span><strong>{item.title}.</strong> {item.text}</span>
                        </li>
                    ))}
                </ul>
            </section>

            <div className="section-gap">
                <InstallPwaPrompt />
            </div>

            {stats && (
                <section className="card section-gap" aria-labelledby="db-title">
                    <h4 id="db-title" className="row">
                        <Database size={20} aria-hidden="true" />
                        Datos en este dispositivo
                    </h4>
                    <div className="stats">
                        <div className="stat"><div className="stat-value stat-accent">{stats.sessions}</div><div className="stat-label">Sesiones</div></div>
                        <div className="stat"><div className="stat-value stat-accent">{stats.sets}</div><div className="stat-label">Series</div></div>
                        <div className="stat"><div className="stat-value stat-accent">{stats.exercises}</div><div className="stat-label">Ejercicios</div></div>
                        <div className="stat"><div className="stat-value stat-accent">{stats.notes}</div><div className="stat-label">Notas</div></div>
                    </div>
                </section>
            )}

            <section className="card section-gap" aria-labelledby="routine-title">
                <h4 id="routine-title">Programación de rutinas</h4>
                <p className="meta">
                    Carga o restablece el catálogo: <strong>Rutina Septiembre</strong> + <strong>Mesociclo 2</strong> (8 sesiones, GIFs y RIR). No borra tu historial.
                </p>
                <button type="button" onClick={handleSyncSeptiembre} disabled={syncing} className="btn btn-primary btn-block">
                    <RefreshCw size={18} aria-hidden="true" className={syncing ? 'animate-spin' : ''} />
                    {syncing ? 'Sincronizando…' : 'Sincronizar rutinas'}
                </button>
            </section>

            <section className="card section-gap" aria-labelledby="backup-title">
                <h4 id="backup-title">Copia de seguridad</h4>
                <p className="meta">Exporta tus datos o impórtalos desde otro dispositivo.</p>
                <div className="stack">
                    <button type="button" onClick={handleExport} className="btn btn-primary btn-block">
                        <Download size={20} aria-hidden="true" />
                        Exportar datos
                    </button>
                    <label className="btn btn-secondary btn-block file-button">
                        <Upload size={20} aria-hidden="true" />
                        Importar datos
                        <input type="file" accept=".json" onChange={handleImport} className="visually-hidden-input" />
                    </label>
                    <button type="button" onClick={handleLoadSeedSession} className="btn btn-secondary btn-block">
                        <RefreshCw size={18} aria-hidden="true" />
                        Cargar sesión de ejemplo
                    </button>
                    <button type="button" onClick={handleClearData} className="btn btn-danger btn-block">
                        <Trash2 size={20} aria-hidden="true" />
                        Borrar todos los datos
                    </button>
                </div>
            </section>
        </div>
    );
}
