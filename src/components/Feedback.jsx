import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const FeedbackContext = createContext(null);

/** Avisos y confirmaciones propios: sustituyen a alert() y confirm() del navegador. */
export function FeedbackProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const [dialog, setDialog] = useState(null);
    const nextId = useRef(1);

    const toast = useCallback((message, type = 'success', ms = 3500) => {
        const id = nextId.current++;
        setToasts(list => [...list, { id, message, type }]);
        setTimeout(() => setToasts(list => list.filter(t => t.id !== id)), ms);
    }, []);

    const confirm = useCallback((options) => new Promise(resolve => {
        setDialog({ ...options, resolve });
    }), []);

    const close = useCallback((result) => {
        setDialog(current => {
            current?.resolve(result);
            return null;
        });
    }, []);

    const value = useMemo(() => ({ toast, confirm }), [toast, confirm]);

    return (
        <FeedbackContext.Provider value={value}>
            {children}
            <div className="toast-region" role="status" aria-live="polite">
                {toasts.map(t => (
                    <div key={t.id} className={`toast ${t.type === 'error' ? 'toast-error' : t.type === 'info' ? 'toast-info' : ''}`}>
                        {t.message}
                    </div>
                ))}
            </div>
            {dialog && <ConfirmDialog dialog={dialog} onClose={close} />}
        </FeedbackContext.Provider>
    );
}

function ConfirmDialog({ dialog, onClose }) {
    const { title, message, confirmLabel = 'Aceptar', cancelLabel = 'Cancelar', danger = false } = dialog;
    const panelRef = useRef(null);
    const cancelRef = useRef(null);

    useEffect(() => {
        const previous = document.activeElement;
        cancelRef.current?.focus();
        function onKey(e) {
            if (e.key === 'Escape') {
                onClose(false);
            } else if (e.key === 'Tab' && panelRef.current) {
                const focusables = panelRef.current.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
                if (focusables.length === 0) return;
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        }
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('keydown', onKey);
            if (previous && previous.focus) previous.focus();
        };
    }, [onClose]);

    return (
        <div className="modal-overlay" onClick={() => onClose(false)}>
            <div
                ref={panelRef}
                className="modal-content animate-slideUp"
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="confirm-title"
                aria-describedby="confirm-message"
                onClick={e => e.stopPropagation()}
            >
                <h3 id="confirm-title">{title}</h3>
                <p id="confirm-message" className="text-secondary" style={{ whiteSpace: 'pre-line' }}>{message}</p>
                <div className="modal-actions">
                    <button type="button" className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={() => onClose(true)}>
                        {confirmLabel}
                    </button>
                    <button type="button" ref={cancelRef} className="btn btn-secondary" onClick={() => onClose(false)}>
                        {cancelLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}

export function useFeedback() {
    const ctx = useContext(FeedbackContext);
    if (!ctx) throw new Error('useFeedback debe usarse dentro de FeedbackProvider');
    return ctx;
}
