import React, { useState, useEffect } from 'react';
import { DndContext, useSensor, useSensors, PointerSensor, KeyboardSensor, closestCenter } from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import Draggable from '../interaction/Draggable';
import Droppable from '../interaction/Droppable';
import { Star, Square, Circle, Triangle, Heart, Hexagon } from 'lucide-react';
import { useGame } from '../../context/GameContext';
import confetti from 'canvas-confetti';

const PATTERN_POOL = [
    { sequence: ['circle', 'square', 'circle'], answer: 'square', choices: ['triangle', 'square', 'star'] },
    { sequence: ['star', 'star', 'circle', 'star', 'star'], answer: 'circle', choices: ['circle', 'square', 'triangle'] },
    { sequence: ['triangle', 'circle', 'triangle', 'circle'], answer: 'triangle', choices: ['triangle', 'square', 'heart'] },
    { sequence: ['square', 'triangle', 'square', 'triangle', 'square'], answer: 'triangle', choices: ['circle', 'triangle', 'hexagon'] },
    { sequence: ['heart', 'star', 'heart'], answer: 'star', choices: ['heart', 'star', 'circle'] },
    { sequence: ['hexagon', 'circle', 'hexagon', 'circle'], answer: 'hexagon', choices: ['star', 'square', 'hexagon'] },
    { sequence: ['circle', 'circle', 'triangle', 'circle', 'circle'], answer: 'triangle', choices: ['triangle', 'heart', 'square'] },
    { sequence: ['star', 'square', 'circle', 'star', 'square'], answer: 'circle', choices: ['triangle', 'star', 'circle'] },
];

const TOTAL_ROUNDS = 5;

const getIcon = (type, size = 56, color = 'currentColor') => {
    switch (type) {
        case 'circle': return <Circle size={size} fill={color} color={color} />;
        case 'square': return <Square size={size} fill={color} color={color} />;
        case 'triangle': return <Triangle size={size} fill={color} color={color} />;
        case 'star': return <Star size={size} fill={color} color={color} />;
        case 'heart': return <Heart size={size} fill={color} color={color} />;
        case 'hexagon': return <Hexagon size={size} fill={color} color={color} />;
        default: return null;
    }
};

const SHAPE_COLORS = {
    circle: 'var(--color-primary)', square: 'var(--color-secondary)',
    triangle: 'var(--color-accent)', star: '#FFD166', heart: '#EF476F', hexagon: '#06D6A0',
};

const pickRandom = (arr, n) => [...arr].sort(() => Math.random() - 0.5).slice(0, n);

const PatternActivity = () => {
    const { setScore, logAttempt, logBounce, logRoundStart, logRoundDone } = useGame();

    const [rounds] = useState(() => pickRandom(PATTERN_POOL, TOTAL_ROUNDS));
    const [roundIndex, setRoundIndex] = useState(0);
    const [droppedItem, setDroppedItem] = useState(null);
    const [roundDone, setRoundDone] = useState(false);
    const [allDone, setAllDone] = useState(false);

    const currentRound = rounds[roundIndex];

    // Log round start when component mounts or round advances
    useEffect(() => { logRoundStart('pattern'); }, [roundIndex, logRoundStart]);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    const handleDragEnd = (event) => {
        const { active, over } = event;
        if (!over || roundDone) return;

        logAttempt('pattern', event.activatorEvent?.type === 'keydown' ? 'keyboard'
            : event.activatorEvent?.type === 'touchstart' ? 'touch' : 'mouse');

        if (over.id === 'drop-zone') {
            if (active.id === currentRound.answer) {
                setDroppedItem(active.id);
                setRoundDone(true);
                setScore(prev => prev + 10);
                logRoundDone('pattern', true);
                confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 }, colors: ['#8ECAE6', '#FFB703', '#EF476F'] });
            } else {
                logBounce('pattern');
            }
        }
    };

    const handleNext = () => {
        if (roundIndex + 1 >= TOTAL_ROUNDS) { setAllDone(true); return; }
        setRoundIndex(prev => prev + 1);
        setDroppedItem(null);
        setRoundDone(false);
    };

    if (allDone) return (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
            <div style={{ fontSize: '4rem' }}>🎉</div>
            <h2 style={{ color: 'var(--color-success)', marginTop: '1rem' }}>All {TOTAL_ROUNDS} Rounds Complete!</h2>
            <p style={{ color: 'var(--color-text-light)', marginBottom: '2rem' }}>You're a pattern master!</p>
            <button onClick={() => window.location.reload()} style={btnStyle}>Play Again</button>
        </div>
    );

    return (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <div style={{ width: '100%', textAlign: 'center' }}>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                    {rounds.map((_, i) => (
                        <span key={i} style={{
                            width: 14, height: 14, borderRadius: '50%', display: 'inline-block', transition: 'background 0.3s',
                            background: i < roundIndex ? 'var(--color-success)' : i === roundIndex ? 'var(--color-primary)' : '#E2E8F0',
                        }} />
                    ))}
                </div>
                <p style={{ color: 'var(--color-text-light)', fontSize: '0.9rem', marginBottom: '0.25rem' }}>Round {roundIndex + 1} of {TOTAL_ROUNDS}</p>
                <h2 style={{ marginBottom: '2rem', color: 'var(--color-primary-dark)' }}>Complete the Pattern</h2>

                <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '3rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    {currentRound.sequence.map((shape, i) => (
                        <div key={i} className="pattern-item">{getIcon(shape, 60, SHAPE_COLORS[shape])}</div>
                    ))}
                    <span style={{ fontSize: '2rem', color: 'var(--color-text-light)' }}>→</span>
                    <Droppable id="drop-zone">
                        {droppedItem ? getIcon(droppedItem, 60, SHAPE_COLORS[droppedItem])
                            : <span style={{ color: 'var(--color-text-light)', fontSize: '2rem' }}>?</span>}
                    </Droppable>
                </div>

                {!roundDone && (
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', padding: '1.5rem', background: 'var(--color-bg-main)', borderRadius: 'var(--radius-lg)' }}>
                        {currentRound.choices.map(shape => (
                            <Draggable key={shape} id={shape}>
                                <div title={shape} style={{ padding: '1rem', background: 'white', borderRadius: '1rem', boxShadow: 'var(--shadow-md)', cursor: 'grab' }}>
                                    {getIcon(shape, 48, SHAPE_COLORS[shape])}
                                </div>
                            </Draggable>
                        ))}
                    </div>
                )}

                {roundDone && (
                    <div style={{ marginTop: '2rem', animation: 'fadeIn 0.5s' }}>
                        <h3 style={{ color: 'var(--color-success)', fontSize: '1.5rem' }}>Great Job! 🌟</h3>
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
export default PatternActivity;
