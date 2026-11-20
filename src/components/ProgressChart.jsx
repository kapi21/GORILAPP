import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const METRICS = {
    topWeight: { label: 'Peso máximo', unit: 'kg', prKey: 'isWeightPR' },
    e1rm: { label: '1RM estimado', unit: 'kg', prKey: 'isE1rmPR' },
    volume: { label: 'Volumen', unit: 'kg', prKey: null }
};

function RecordDot({ cx, cy, payload, metric }) {
    if (cx == null || cy == null) return null;
    const prKey = METRICS[metric].prKey;
    const isRecord = prKey && payload[prKey];
    if (isRecord) {
        return <circle cx={cx} cy={cy} r={7} fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth={2} />;
    }
    return <circle cx={cx} cy={cy} r={4} fill="var(--color-paper-2)" stroke="var(--color-ink-2)" strokeWidth={2} />;
}

function ChartTooltip({ active, payload, metric }) {
    if (!active || !payload?.length) return null;
    const point = payload[0].payload;
    const info = METRICS[metric];
    const isRecord = info.prKey && point[info.prKey];
    return (
        <div className="chart-tooltip">
            <div className="meta">{format(new Date(point.dateISO), "d 'de' MMMM yyyy", { locale: es })}</div>
            <div className="chart-tooltip-value">{point[metric]} {info.unit}</div>
            <div className="meta">{point.sets} series, {point.volume} kg de volumen</div>
            {isRecord && <span className="pr-badge">Récord personal</span>}
        </div>
    );
}

export default function ProgressChart({ data, metric }) {
    const info = METRICS[metric];
    return (
        <div className="chart-box" role="img" aria-label={`Gráfica de ${info.label.toLowerCase()} por sesión`}>
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 12, right: 12, bottom: 4, left: 0 }}>
                    <CartesianGrid stroke="var(--color-rule)" vertical={false} />
                    <XAxis
                        dataKey="dateISO"
                        tickFormatter={(value) => format(new Date(value), 'd MMM', { locale: es })}
                        stroke="var(--color-muted)"
                        tick={{ fill: 'var(--color-muted)', fontSize: 12 }}
                        tickLine={false}
                        minTickGap={24}
                    />
                    <YAxis
                        stroke="var(--color-muted)"
                        tick={{ fill: 'var(--color-muted)', fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                        width={44}
                        domain={['auto', 'auto']}
                    />
                    <Tooltip
                        content={<ChartTooltip metric={metric} />}
                        cursor={{ stroke: 'var(--color-rule-strong)' }}
                    />
                    <Line
                        type="monotone"
                        dataKey={metric}
                        stroke="var(--color-accent)"
                        strokeWidth={3}
                        dot={<RecordDot metric={metric} />}
                        activeDot={{ r: 8, fill: 'var(--color-accent)', stroke: 'var(--color-ink)', strokeWidth: 2 }}
                        isAnimationActive={false}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}
