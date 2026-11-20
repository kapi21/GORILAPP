import { useOrientation } from '../../hooks/useOrientation';

export default function DigitalDisplay({ time, size = 'md', label = '' }) {
    const orientation = useOrientation();

    // Size configurations
    const sizeConfig = {
        sm: {
            fontSize: orientation === 'landscape' ? '3rem' : '2rem',
            padding: 'var(--spacing-md)',
            letterSpacing: '0.1em'
        },
        md: {
            fontSize: orientation === 'landscape' ? '5rem' : '3.5rem',
            padding: 'var(--spacing-lg)',
            letterSpacing: '0.15em'
        },
        lg: {
            fontSize: orientation === 'landscape' ? '7rem' : '5rem',
            padding: 'var(--spacing-xl)',
            letterSpacing: '0.2em'
        }
    };

    const config = sizeConfig[size] || sizeConfig.md;

    return (
        <div style={{
            background: 'var(--color-black)',
            borderRadius: 'var(--radius-lg)',
            padding: config.padding,
            border: '2px solid var(--color-paper-2)',
            boxShadow: 'inset 0 2px 8px var(--k-80), 0 0 20px var(--red-30)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: orientation === 'landscape' ? '200px' : '150px'
        }}>
            {label && (
                <div style={{
                    color: 'var(--color-accent)',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    marginBottom: 'var(--spacing-sm)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    opacity: 0.8
                }}>
                    {label}
                </div>
            )}

            <div style={{
                fontFamily: 'var(--font-mono)',
                fontSize: config.fontSize,
                fontWeight: 700,
                color: 'var(--live-red)',
                textShadow: `
                    0 0 10px var(--led-80),
                    0 0 20px var(--led-60),
                    0 0 30px var(--led-40),
                    0 0 40px var(--led-20)
                `,
                letterSpacing: config.letterSpacing,
                lineHeight: 1,
                userSelect: 'none',
                WebkitUserSelect: 'none',
                MozUserSelect: 'none',
                msUserSelect: 'none'
            }}>
                {time}
            </div>
        </div>
    );
}
