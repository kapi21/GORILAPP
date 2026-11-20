import { useOrientation } from '../../hooks/useOrientation';

/**
 * LED-style 7-segment display digit component
 * Inspired by Rogue fitness timer displays
 */
export default function LEDDigitalDisplay({ time, size = 'md', label = '' }) {
    const orientation = useOrientation();

    // Size configurations
    const sizeConfig = {
        sm: {
            digitWidth: orientation === 'landscape' ? '60px' : '40px',
            digitHeight: orientation === 'landscape' ? '100px' : '70px',
            colonSize: orientation === 'landscape' ? '50px' : '35px',
            fontSize: orientation === 'landscape' ? '80px' : '60px',
            padding: 'var(--spacing-md)'
        },
        md: {
            digitWidth: orientation === 'landscape' ? '90px' : '60px',
            digitHeight: orientation === 'landscape' ? '150px' : '100px',
            colonSize: orientation === 'landscape' ? '70px' : '50px',
            fontSize: orientation === 'landscape' ? '120px' : '80px',
            padding: 'var(--spacing-lg)'
        },
        lg: {
            digitWidth: orientation === 'landscape' ? '120px' : '80px',
            digitHeight: orientation === 'landscape' ? '200px' : '140px',
            colonSize: orientation === 'landscape' ? '90px' : '65px',
            fontSize: orientation === 'landscape' ? '160px' : '110px',
            padding: 'var(--spacing-xl)'
        }
    };

    const config = sizeConfig[size] || sizeConfig.md;

    // Split time into individual characters
    const characters = time.split('');

    return (
        <div style={{
            background: 'var(--color-paper)',
            borderRadius: 'var(--radius-lg)',
            padding: config.padding,
            border: '3px solid var(--color-paper-2)',
            boxShadow: `
                inset 0 4px 12px var(--k-90),
                0 0 30px var(--red-20),
                0 0 60px var(--red-10)
            `,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: orientation === 'landscape' ? '250px' : '180px'
        }}>
            {label && (
                <div style={{
                    color: 'var(--color-muted)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    marginBottom: 'var(--spacing-sm)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.15em',
                    fontFamily: 'var(--font-body)'
                }}>
                    {label}
                </div>
            )}

            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontFamily: 'var(--font-led)',
                fontWeight: 700
            }}>
                {characters.map((char, index) => {
                    if (char === ':') {
                        return (
                            <div
                                key={index}
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '12px',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    height: config.digitHeight
                                }}
                            >
                                <div style={{
                                    width: '12px',
                                    height: '12px',
                                    borderRadius: '50%',
                                    background: 'var(--live-red)',
                                    boxShadow: `
                                        0 0 10px var(--live-80),
                                        0 0 20px var(--live-60),
                                        0 0 30px var(--live-40),
                                        inset 0 0 5px var(--livesoft-50)
                                    `
                                }} />
                                <div style={{
                                    width: '12px',
                                    height: '12px',
                                    borderRadius: '50%',
                                    background: 'var(--live-red)',
                                    boxShadow: `
                                        0 0 10px var(--live-80),
                                        0 0 20px var(--live-60),
                                        0 0 30px var(--live-40),
                                        inset 0 0 5px var(--livesoft-50)
                                    `
                                }} />
                            </div>
                        );
                    }

                    return (
                        <div
                            key={index}
                            style={{
                                width: config.digitWidth,
                                height: config.digitHeight,
                                background: 'var(--color-paper)',
                                border: '2px solid var(--color-paper-2)',
                                borderRadius: '6px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: config.fontSize,
                                color: 'var(--live-red)',
                                fontWeight: 900,
                                textShadow: `
                                    0 0 5px var(--live-100),
                                    0 0 10px var(--live-80),
                                    0 0 20px var(--live-60),
                                    0 0 30px var(--live-40),
                                    0 0 40px var(--live-20)
                                `,
                                boxShadow: 'inset 0 2px 8px var(--k-80)',
                                position: 'relative',
                                overflow: 'hidden'
                            }}
                        >
                            {/* Subtle scanline effect */}
                            <div style={{
                                position: 'absolute',
                                inset: 0,
                                background: 'linear-gradient(transparent 50%, var(--k-10) 50%)',
                                backgroundSize: '100% 4px',
                                pointerEvents: 'none'
                            }} />

                            {char}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
