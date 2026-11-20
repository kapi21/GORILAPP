import { Dumbbell, Calendar, TrendingUp, User, Timer } from 'lucide-react';

const NAV_ITEMS = [
    { id: 'workouts', label: 'Rutinas', icon: Dumbbell },
    { id: 'timer', label: 'Timer', icon: Timer },
    { id: 'history', label: 'Historial', icon: Calendar },
    { id: 'progress', label: 'Progreso', icon: TrendingUp },
    { id: 'profile', label: 'Perfil', icon: User }
];

export default function Layout({ children, currentView, onNavigate }) {
    return (
        <div className="app-shell">
            <a href="#contenido" className="skip-link">Saltar al contenido</a>

            <header className="app-header">
                <div className="container app-header-inner">
                    <div className="brand-mark">
                        <img src="/Gorilapp-solo-gorila.png" alt="" aria-hidden="true" />
                    </div>
                    <div>
                        <p className="brand-name">GorilApp</p>
                        <p className="brand-tag">Registro de entrenamientos</p>
                    </div>
                </div>
            </header>

            <main id="contenido" className="app-main">
                {children}
            </main>

            <nav className="tabbar" aria-label="Navegación principal">
                <div className="tabbar-inner">
                    {NAV_ITEMS.map(item => {
                        const Icon = item.icon;
                        const isActive = currentView === item.id;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => onNavigate(item.id)}
                                className="tab"
                                aria-current={isActive ? 'page' : undefined}
                            >
                                <Icon size={22} aria-hidden="true" />
                                <span>{item.label}</span>
                            </button>
                        );
                    })}
                </div>
            </nav>
        </div>
    );
}
