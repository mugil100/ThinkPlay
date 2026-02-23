import React, { useState, useEffect } from 'react';
import { DndContext, useSensor, useSensors, PointerSensor, KeyboardSensor, closestCenter } from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import Draggable from '../interaction/Draggable';
import Droppable from '../interaction/Droppable';
import { Star, Circle, Square, Triangle, Heart, Hexagon } from 'lucide-react';
import { useGame } from '../../context/GameContext';
import confetti from 'canvas-confetti';

const ROUND_POOL = [
    { title: 'Order Stars by Size', icon: (sz) => { const px = sz === 1 ? 32 : sz === 2 ? 52 : 72; return <Star size={px} fill="#FFD166" color="#FFD166" />; } },
    { title: 'Order Circles by Size', icon: (sz) => { const px = sz === 1 ? 32 : sz === 2 ? 52 : 72; return <Circle size={px} fill="#8ECAE6" color="#8ECAE6" />; } },
    { title: 'Order Hearts by Size', icon: (sz) => { const px = sz === 1 ? 32 : sz === 2 ? 52 : 72; return <Heart size={px} fill="#EF476F" color="#EF476F" />; } },
    { title: 'Order Squares by Size', icon: (sz) => { const px = sz === 1 ? 32 : sz === 2 ? 52 : 72; return <Square size={px} fill="#06D6A0" color="#06D6A0" />; } },
    { title: 'Order Hexagons by Size', icon: (sz) => { const px = sz === 1 ? 32 : sz === 2 ? 52 : 72; return <Hexagon size={px} fill="#FB8500" color="#FB8500" />; } },
    { title: 'Order Triangles by Size', icon: (sz) => { const px = sz === 1 ? 32 : sz === 2 ? 52 : 72; return <Triangle size={px} fill="#A8DADC" color="#A8DADC" />; } },
];

const TOTAL_ROUNDS = 5;
const pickRandom = (arr, n) => [...arr].sort(() => Math.random() - 0.5).slice(0, n);
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

const makeItems = (prefix) => [
    { id: `${prefix}-s`, size: 1, label: 'Small' },
    { id: `${prefix}-m`, size: 2, label: 'Medium' },
    { id: `${prefix}-l`, size: 3, label: 'Large' },
];

const SequencingActivity = () => {
    const { setScore, logAttempt, logBounce, logRoundStart, logRoundDone } = useGame();

    const [rounds] = useState(() => pickRandom(ROUND_POOL, TOTAL_ROUNDS));
    const [roundIndex, setRoundIndex] = useState(0);
    const [roundDone, setRoundDone] = useState(false);
    const [allDone, setAllDone] = useState(false);
    const [items, setItems] = useState(() => shuffle(makeItems('r0')));
    const [slots, setSlots] = useState({ 1: null, 2: null, 3: null });

    const currentRound = rounds[roundIndex];
    useEffect(() => { logRoundStart('sequencing'); }, [roundIndex, logRoundStart]);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    const handleDragEnd = (event) => {
        const { active, over } = event;
        if (!over) return;

        logAttempt('sequencing', event.activatorEvent?.type === 'keydown' ? 'keyboard'
            : event.activatorEvent?.type === 'touchstart' ? 'touch' : 'mouse');

        const slotId = parseInt(over.id.replace('slot-', ''));
        const item = items.find(i => i.id === active.id);
        if (!item || isNaN(slotId)) return;

        if (item.size === slotId) {
            const newSlots = { ...slots, [slotId]: item };
            const newItems = items.filter(i => i.id !== active.id);
            setSlots(newSlots);
            setItems(newItems);
            setScore(s => s + 10);

            if (newItems.length === 0) {
                setRoundDone(true);
                logRoundDone('sequencing', true);
                confetti({ particleCount: 150, spread: 100, origin: { y: 0.6 }, colors: ['#FFD166', '#8ECAE6', '#EF476F'] });
            }
        } else {
            logBounce('sequencing');
        }
    };

    const handleNext = () => {
        const next = roundIndex + 1;
        if (next >= TOTAL_ROUNDS) { setAllDone(true); return; }
        setRoundIndex(next);
        setItems(shuffle(makeItems(`r${next}`)));
        setSlots({ 1: null, 2: null, 3: null });
        setRoundDone(false);
    };

    if (allDone) return (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
            <div style={{ fontSize: '4rem' }}>🎉</div>
            <h2 style={{ color: 'var(--color-success)', marginTop: '1rem' }}>All {TOTAL_ROUNDS} Rounds Complete!</h2>
            <p style={{ color: 'var(--color-text-light)', marginBottom: '2rem' }}>You're a sequencing star!</p>
            <button onClick={() => window.location.reload()} style={btnStyle}>Play Again</button>
        </div>
    );

    return (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <div style={{ width: '100%', textAlign: 'center' }}>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    {rounds.map((_, i) => (
                        <span key={i} style={{
                            width: 14, height: 14, borderRadius: '50%', display: 'inline-block', transition: 'background 0.3s',
                            background: i < roundIndex ? 'var(--color-success)' : i === roundIndex ? 'var(--color-primary)' : '#E2E8F0',
                        }} />
                    ))}
                </div>
                <p style={{ color: 'var(--color-text-light)', fontSize: '0.9rem', marginBottom: '0.25rem' }}>Round {roundIndex + 1} of {TOTAL_ROUNDS}</p>
                <h2 style={{ marginBottom: '2rem', color: 'var(--color-primary-dark)' }}>{currentRound.title}</h2>

                <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginBottom: '3rem', alignItems: 'flex-end' }}>
                    {[1, 2, 3].map(num => (
                        <div key={num} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                            <Droppable id={`slot-${num}`}>
                                {slots[num] ? currentRound.icon(slots[num].size)
                                    : <span style={{ color: 'var(--color-text-light)', opacity: 0.5, fontSize: '1.5rem' }}>{num}</span>}
                            </Droppable>
                            <span style={{ fontWeight: 'bold', color: 'var(--color-text-light)', fontSize: '0.9rem' }}>
                                {num === 1 ? 'Small' : num === 2 ? 'Medium' : 'Large'}
                            </span>
                        </div>
                    ))}
                </div>

                {items.length > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', padding: '2rem', background: 'var(--color-bg-main)', borderRadius: 'var(--radius-lg)' }}>
                        {items.map(item => (
                            <Draggable key={item.id} id={item.id}>
                                <div style={{ padding: '1rem', background: 'white', borderRadius: '1rem', boxShadow: 'var(--shadow-md)', cursor: 'grab' }}>
                                    {currentRound.icon(item.size)}
                                </div>
                            </Draggable>
                        ))}
                    </div>
                )}

                {roundDone && (
                    <div style={{ marginTop: '2rem', animation: 'fadeIn 0.5s' }}>
                        <h3 style={{ color: 'var(--color-success)', fontSize: '1.5rem' }}>Perfect! 🌟</h3>
                        <button onClick={handleNext} style={{ ...btnStyle, marginTop: '1rem' }}>
                            {roundIndex + 1 >= TOTAL_ROUNDS ? 'See Results' : 'Next Round →'}
                        </button>
                    </div>
                )}
            </div>
        </DndContext>
    );
};

const btnStyle = { padding: '0.75rem 2rem', background: 'var(--color-primary)', color: 'white', borderRadius: 'var(--radius-lg)', fontSize: '1.1rem', fontWeight: 'bold', cursor: 'pointer', border: 'none' };
export default SequencingActivity;
