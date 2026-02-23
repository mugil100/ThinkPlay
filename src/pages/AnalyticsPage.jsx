import React, { useEffect } from 'react';
import { useGame } from '../context/GameContext';
import Navbar from '../components/layout/Navbar';
import { RefreshCw } from 'lucide-react';

const ACTIVITIES = ['pattern', 'sorting', 'sequencing'];
const ACT = {
    pattern: { label: 'Pattern', main: '#8ECAE6', bg: '#EBF7FD', dark: '#219EBC' },
    sorting: { label: 'Sorting', main: '#FFB703', bg: '#FFF8E7', dark: '#FB8500' },
    sequencing: { label: 'Sequencing', main: '#06D6A0', bg: '#E8FBF6', dark: '#05A384' },
};

// ─── Stat Card ────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, sub, color }) => (
    <div style={{
        background: 'white', borderRadius: 16, padding: '1.25rem 1rem',
        textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
        borderTop: `4px solid ${color}`, flex: '1 1 120px',
    }}>
        <div style={{ fontSize: '2rem', fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#2D3748', marginTop: '0.4rem' }}>{label}</div>
        {sub && <div style={{ fontSize: '0.7rem', color: '#718096', marginTop: '0.2rem' }}>{sub}</div>}
    </div>
);

// ─── Horizontal Bar ───────────────────────────────────────────────────────────
const HBar = ({ label, value, max, color, bg, unit = '' }) => {
    const w = max === 0 ? 0 : Math.min(100, Math.round((value / max) * 100));
    return (
        <div style={{ marginBottom: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: '0.85rem' }}>
                <span style={{ fontWeight: 600, color: '#2D3748', textTransform: 'capitalize' }}>{label}</span>
                <span style={{ color: '#718096' }}>{value}{unit}</span>
            </div>
            <div style={{ height: 12, background: bg || '#F0F4F8', borderRadius: 8, overflow: 'hidden' }}>
                <div style={{
                    height: '100%', width: `${w}%`, background: color,
                    borderRadius: 8, transition: 'width 1s ease',
                }} />
            </div>
        </div>
    );
};

// ─── SVG Donut Chart ──────────────────────────────────────────────────────────
const DonutChart = ({ slices, size = 140 }) => {
    const r = 48, cx = 70, cy = 70;
    const circ = 2 * Math.PI * r;
    const total = slices.reduce((s, v) => s + v.value, 0) || 1;

    let offset = 0;
    const paths = slices.map((s) => {
        const len = (s.value / total) * circ;
        const el = (
            <circle
                key={s.label}
                cx={cx} cy={cy} r={r}
                fill="none"
                stroke={s.color}
                strokeWidth={22}
                strokeDasharray={`${len} ${circ - len}`}
                strokeDashoffset={-offset}
                style={{ transition: 'stroke-dasharray 0.8s ease' }}
            />
        );
        offset += len;
        return el;
    });

    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
            <svg width={size} height={size} viewBox="0 0 140 140" style={{ transform: 'rotate(-90deg)', flexShrink: 0 }}>
                {/* background ring */}
                <circle cx={cx} cy={cy} r={r} fill="none" stroke="#F0F4F8" strokeWidth={22} />
                {paths}
            </svg>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {slices.map(s => (
                    <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: 12, height: 12, borderRadius: '50%', background: s.color, flexShrink: 0 }} />
                        <span style={{ fontSize: '0.85rem', color: '#2D3748', fontWeight: 600 }}>{s.label}</span>
                        <span style={{ fontSize: '0.82rem', color: '#718096' }}>
                            {total === 0 ? '—' : `${Math.round((s.value / total) * 100)}%`}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};

// ─── Accuracy Sparkline (SVG polyline) ────────────────────────────────────────
const Sparkline = ({ data, color, width = 160, height = 52 }) => {
    if (!data || data.length === 0)
        return <span style={{ color: '#718096', fontSize: '0.82rem' }}>No data yet — play a round!</span>;

    // Rolling 3-round accuracy
    const pts = data.map((_, i) => {
        const slice = data.slice(Math.max(0, i - 2), i + 1);
        return Math.round((slice.reduce((a, b) => a + b, 0) / slice.length) * 100);
    });

    const pad = 6;
    const xStep = (width - pad * 2) / Math.max(pts.length - 1, 1);
    const points = pts.map((p, i) => `${pad + i * xStep},${height - pad - ((p / 100) * (height - pad * 2))}`).join(' ');
    const last = pts[pts.length - 1];

    return (
        <div>
            <svg width={width} height={height} style={{ overflow: 'visible' }}>
                {/* Grid lines */}
                {[0, 50, 100].map(v => {
                    const y = height - pad - ((v / 100) * (height - pad * 2));
                    return (
                        <line key={v} x1={pad} y1={y} x2={width - pad} y2={y}
                            stroke="#E2E8F0" strokeWidth={1} strokeDasharray="3,3" />
                    );
                })}
                {/* Area fill */}
                <polyline
                    points={`${pad},${height - pad} ${points} ${pad + (pts.length - 1) * xStep},${height - pad}`}
                    fill={color + '22'} stroke="none"
                />
                {/* Line */}
                <polyline points={points} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
                {/* Dots */}
                {pts.map((p, i) => (
                    <circle key={i}
                        cx={pad + i * xStep}
                        cy={height - pad - ((p / 100) * (height - pad * 2))}
                        r={i === pts.length - 1 ? 5 : 3}
                        fill={i === pts.length - 1 ? color : 'white'}
                        stroke={color} strokeWidth={2}
                    />
                ))}
            </svg>
            <div style={{ fontSize: '0.75rem', color: '#718096', marginTop: 2 }}>
                Latest: <strong style={{ color }}>{last}%</strong> rolling accuracy
            </div>
        </div>
    );
};

// ─── Radial Progress ──────────────────────────────────────────────────────────
const RadialProgress = ({ value, label, color, size = 90 }) => {
    const r = 36, cx = 45, cy = 45;
    const circ = 2 * Math.PI * r;
    const filled = (value / 100) * circ;
    return (
        <div style={{ textAlign: 'center', display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}>
            {/* SVG handles both the ring AND the centered text to avoid any HTML overlay issues */}
            <svg width={size} height={size} viewBox="0 0 90 90" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx={cx} cy={cy} r={r} fill="none" stroke="#F0F4F8" strokeWidth={10} />
                <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={10}
                    strokeDasharray={`${filled} ${circ - filled}`}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dasharray 1s ease' }}
                />
                {/* Counter-rotate the text so it reads upright despite outer rotate(-90deg) */}
                <text
                    x={cx} y={cy}
                    textAnchor="middle" dominantBaseline="central"
                    transform={`rotate(90, ${cx}, ${cy})`}
                    fill={color}
                    fontSize="14"
                    fontWeight="800"
                    fontFamily="Outfit, sans-serif"
                >
                    {value}%
                </text>
            </svg>
            <div style={{ fontSize: '0.72rem', color: '#718096', marginTop: '0.3rem', fontWeight: 600 }}>{label}</div>
        </div>
    );
};

// ─── Section wrapper ──────────────────────────────────────────────────────────
const Section = ({ title, children }) => (
    <div style={{
        background: 'white', borderRadius: 20, padding: '1.5rem',
        marginBottom: '1.5rem', boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
    }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#2D3748', marginBottom: '1.25rem' }}>{title}</h2>
        {children}
    </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────
const AnalyticsPage = () => {
    const {
        timeOnTask, completionRate, idleTimes,
        attemptCounts, bounceBacks, inputPreference,
        soundToggles, screenTimes, roundAccuracy, repeatCount,
        enterScreen, resetAnalytics,
    } = useGame();

    useEffect(() => { enterScreen('analytics'); }, [enterScreen]);

    const maxTime = Math.max(...ACTIVITIES.map(a => timeOnTask[a]), 1);
    const maxAttempt = Math.max(...ACTIVITIES.map(a => attemptCounts[a]), 1);
    const maxBounce = Math.max(...ACTIVITIES.map(a => bounceBacks[a]), 1);
    const maxScreen = Math.max(...Object.values(screenTimes), 1);

    const totalCompleted = ACTIVITIES.reduce((s, a) => s + completionRate[a].completed, 0);
    const totalStarted = ACTIVITIES.reduce((s, a) => s + completionRate[a].total, 0);
    const completionPct = totalStarted === 0 ? 0 : Math.round((totalCompleted / totalStarted) * 100);

    const allIdle = Object.values(idleTimes).flat();
    const avgIdleSec = allIdle.length === 0 ? 0
        : Math.round(allIdle.reduce((a, b) => a + b, 0) / allIdle.length / 1000);

    const totalAttempts = ACTIVITIES.reduce((s, a) => s + attemptCounts[a], 0);
    const totalBounces = ACTIVITIES.reduce((s, a) => s + bounceBacks[a], 0);

    // Fave activity by repeat count
    const maxRepeat = Math.max(...ACTIVITIES.map(a => repeatCount[a]));
    const favActivity = maxRepeat === 0 ? '—'
        : ACTIVITIES.filter(a => repeatCount[a] === maxRepeat).map(a => ACT[a].label).join(', ');

    return (
        <div style={{ minHeight: '100vh', background: '#F0F4F8' }}>
            <Navbar />
            <main style={{ maxWidth: 860, margin: '0 auto', padding: '2rem 1.5rem' }}>

                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.75rem' }}>
                    <div>
                        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#219EBC' }}>Session Analytics</h1>
                        <p style={{ fontSize: '0.82rem', color: '#718096', marginTop: 2 }}>
                            Comfort & growth focused — no scores, no pressure
                        </p>
                    </div>
                    <button onClick={resetAnalytics} style={{
                        display: 'flex', alignItems: 'center', gap: '0.35rem',
                        padding: '0.45rem 0.9rem', borderRadius: 20,
                        background: 'white', border: '1.5px solid #E2E8F0',
                        color: '#718096', cursor: 'pointer', fontSize: '0.82rem',
                    }}>
                        <RefreshCw size={13} /> Reset
                    </button>
                </div>

                {/* ── Top stat cards ── */}
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                    <StatCard label="Rounds Completed" value={totalCompleted} color="#219EBC" />
                    <StatCard label="Total Attempts" value={totalAttempts} sub="drag interactions" color="#FFB703" />
                    <StatCard label="Avg Pause Time" value={avgIdleSec === 0 ? '—' : `${avgIdleSec}s`} sub="thinking time" color="#06D6A0" />
                    <StatCard label="Sound Toggles" value={soundToggles} sub="sensory signal" color="#EF476F" />
                    <StatCard label="Fave Activity" value={favActivity} sub="most replayed" color="#7B2FBE" />
                </div>

                {/* ── Engagement: completion radials + time bars ── */}
                <Section title="🧠 Engagement & Comfort">
                    <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
                        {/* Radial progress rings */}
                        <div>
                            <p style={{ fontSize: '0.78rem', color: '#718096', marginBottom: '1rem', fontWeight: 600 }}>COMPLETION RATE</p>
                            <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                                <RadialProgress
                                    value={completionPct}
                                    label="Overall"
                                    color="#219EBC"
                                />
                                {ACTIVITIES.map(a => {
                                    const t = completionRate[a].total;
                                    const c = completionRate[a].completed;
                                    const p = t === 0 ? 0 : Math.round((c / t) * 100);
                                    return <RadialProgress key={a} value={p} label={ACT[a].label} color={ACT[a].main} />;
                                })}
                            </div>
                        </div>

                        {/* Time on task */}
                        <div style={{ flex: 1, minWidth: 220 }}>
                            <p style={{ fontSize: '0.78rem', color: '#718096', marginBottom: '0.75rem', fontWeight: 600 }}>TIME ON TASK</p>
                            {ACTIVITIES.map(a => (
                                <HBar key={a} label={ACT[a].label} value={timeOnTask[a]} max={maxTime} color={ACT[a].main} bg={ACT[a].bg} unit="s" />
                            ))}
                            <div style={{
                                marginTop: '0.75rem', padding: '0.75rem', background: '#F0F4F8',
                                borderRadius: 12, fontSize: '0.82rem', color: '#718096',
                            }}>
                                ⏸ Avg pause between drags: <strong style={{ color: '#2D3748' }}>{avgIdleSec === 0 ? 'No data' : `~${avgIdleSec}s`}</strong>
                                &nbsp;— pauses = thinking time, not failure
                            </div>
                        </div>
                    </div>
                </Section>

                {/* ── Interaction Behavior: attempts + bounce + input donut ── */}
                <Section title="🖱️ Interaction Behavior">
                    <div style={{ display: 'flex', gap: '2.5rem', flexWrap: 'wrap' }}>
                        {/* Bars */}
                        <div style={{ flex: 1, minWidth: 200 }}>
                            <p style={{ fontSize: '0.78rem', color: '#718096', marginBottom: '0.65rem', fontWeight: 600 }}>DRAG ATTEMPTS</p>
                            {ACTIVITIES.map(a => (
                                <HBar key={a} label={ACT[a].label} value={attemptCounts[a]} max={maxAttempt} color={ACT[a].main} bg={ACT[a].bg} />
                            ))}
                            <div style={{ height: 16 }} />
                            <p style={{ fontSize: '0.78rem', color: '#718096', marginBottom: '0.65rem', fontWeight: 600 }}>BOUNCE-BACKS (WRONG DROPS)</p>
                            {ACTIVITIES.map(a => (
                                <HBar key={a} label={ACT[a].label} value={bounceBacks[a]} max={Math.max(maxBounce, 1)} color="#EF476F" bg="#FEE8ED" />
                            ))}
                        </div>

                        {/* Input donut */}
                        <div>
                            <p style={{ fontSize: '0.78rem', color: '#718096', marginBottom: '0.75rem', fontWeight: 600 }}>INPUT PREFERENCE</p>
                            <DonutChart slices={[
                                { label: 'Mouse', value: inputPreference.mouse, color: '#8ECAE6' },
                                { label: 'Keyboard', value: inputPreference.keyboard, color: '#FFB703' },
                                { label: 'Touch', value: inputPreference.touch, color: '#06D6A0' },
                            ]} />
                            <p style={{ fontSize: '0.73rem', color: '#718096', marginTop: '0.75rem', maxWidth: 180 }}>
                                Input type reveals motor preference — helps adjust UI design.
                            </p>
                        </div>
                    </div>
                </Section>

                {/* ── Sensory: screen time bars + sound donut ── */}
                <Section title="🎨 Sensory & UI Comfort">
                    <div style={{ display: 'flex', gap: '2.5rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
                        <div style={{ flex: 1, minWidth: 200 }}>
                            <p style={{ fontSize: '0.78rem', color: '#718096', marginBottom: '0.65rem', fontWeight: 600 }}>TIME PER SCREEN (SECONDS)</p>
                            {[['home', '#8ECAE6', '#EBF7FD'], ['game', '#06D6A0', '#E8FBF6'], ['analytics', '#FFB703', '#FFF8E7']].map(([s, c, bg]) => (
                                <HBar key={s} label={s} value={screenTimes[s]} max={maxScreen} color={c} bg={bg} unit="s" />
                            ))}
                        </div>
                        <div>
                            <p style={{ fontSize: '0.78rem', color: '#718096', marginBottom: '0.75rem', fontWeight: 600 }}>SOUND ON/OFF USAGE</p>
                            <DonutChart slices={[
                                { label: 'Sound On', value: Math.max(0, 1 - (soundToggles % 2)), color: '#06D6A0' },
                                { label: 'Toggled Off', value: Math.floor(soundToggles / 2) + (soundToggles % 2), color: '#EF476F' },
                            ]} size={120} />
                            <p style={{ fontSize: '0.73rem', color: '#718096', marginTop: '0.75rem', maxWidth: 180 }}>
                                Toggled {soundToggles}× — frequent toggling may signal sensory sensitivity.
                            </p>
                        </div>
                    </div>
                </Section>

                {/* ── Learning Trends: sparklines ── */}
                <Section title="🧩 Learning Trends (no scores, growth only)">
                    <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
                        {ACTIVITIES.map(a => {
                            const data = roundAccuracy[a];
                            return (
                                <div key={a} style={{
                                    flex: '1 1 220px',
                                    background: ACT[a].bg,
                                    borderRadius: 14, padding: '1rem',
                                    border: `1.5px solid ${ACT[a].main}44`,
                                }}>
                                    <div style={{ fontWeight: 700, color: ACT[a].dark, marginBottom: '0.25rem', fontSize: '0.9rem' }}>
                                        {ACT[a].label}
                                    </div>
                                    <div style={{ fontSize: '0.72rem', color: '#718096', marginBottom: '0.75rem' }}>
                                        Played {repeatCount[a]}× · {data.filter(Boolean).length}/{data.length} correct
                                    </div>
                                    <Sparkline data={data} color={ACT[a].dark} width={180} height={56} />
                                </div>
                            );
                        })}
                    </div>
                    <div style={{
                        marginTop: '1rem', padding: '0.75rem 1rem',
                        background: '#F8F9FA', borderRadius: 12,
                        fontSize: '0.8rem', color: '#718096', display: 'flex', gap: '0.5rem', alignItems: 'center',
                    }}>
                        <span style={{ fontSize: '1rem' }}>🔁</span>
                        <span>Most replayed: <strong style={{ color: '#2D3748' }}>{favActivity}</strong> — repetition signals comfort & mastery, not boredom.</span>
                    </div>
                </Section>

            </main>
        </div>
    );
};

export default AnalyticsPage;
