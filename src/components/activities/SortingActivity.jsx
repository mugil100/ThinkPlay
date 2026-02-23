import React, { useState, useEffect } from 'react';
import { DndContext, useSensor, useSensors, PointerSensor, KeyboardSensor, closestCenter } from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import Draggable from '../interaction/Draggable';
import Droppable from '../interaction/Droppable';
import { Square, Triangle, Circle, Star, Heart, Hexagon } from 'lucide-react';
import { useGame } from '../../context/GameContext';
import confetti from 'canvas-confetti';

const ROUND_POOL = [
    {
        title: 'Sort by Color',
        bins: [{ id: 'red-box', label: 'RED', labelColor: '#EF476F' }, { id: 'blue-box', label: 'BLUE', labelColor: '#118AB2' }],
        items: [
            { id: 'r1', shape: 'circle', binId: 'red-box', color: '#EF476F' },
            { id: 'r2', shape: 'square', binId: 'red-box', color: '#EF476F' },
            { id: 'b1', shape: 'triangle', binId: 'blue-box', color: '#118AB2' },
            { id: 'b2', shape: 'circle', binId: 'blue-box', color: '#118AB2' },
        ],
    },
    {
        title: 'Sort by Shape: Circles & Squares',
        bins: [{ id: 'circles-bin', label: 'CIRCLES', labelColor: '#8ECAE6' }, { id: 'squares-bin', label: 'SQUARES', labelColor: '#06D6A0' }],
        items: [
            { id: 'c1', shape: 'circle', binId: 'circles-bin', color: '#8ECAE6' },
            { id: 'c2', shape: 'circle', binId: 'circles-bin', color: '#219EBC' },
            { id: 's1', shape: 'square', binId: 'squares-bin', color: '#06D6A0' },
            { id: 's2', shape: 'square', binId: 'squares-bin', color: '#05A384' },
        ],
    },
    {
        title: 'Sort Triangles & Stars',
        bins: [{ id: 'tri-bin', label: 'TRIANGLES', labelColor: '#A8DADC' }, { id: 'star-bin', label: 'STARS', labelColor: '#FFD166' }],
        items: [
            { id: 't1', shape: 'triangle', binId: 'tri-bin', color: '#A8DADC' },
            { id: 't2', shape: 'triangle', binId: 'tri-bin', color: '#457B9D' },
            { id: 'st1', shape: 'star', binId: 'star-bin', color: '#FFD166' },
            { id: 'st2', shape: 'star', binId: 'star-bin', color: '#F4A261' },
        ],
    },
    {
        title: 'Sort by Color: Green & Purple',
        bins: [{ id: 'green-box', label: 'GREEN', labelColor: '#2DC653' }, { id: 'purple-box', label: 'PURPLE', labelColor: '#7B2FBE' }],
        items: [
            { id: 'g1', shape: 'heart', binId: 'green-box', color: '#2DC653' },
            { id: 'g2', shape: 'hexagon', binId: 'green-box', color: '#2DC653' },
            { id: 'p1', shape: 'star', binId: 'purple-box', color: '#7B2FBE' },
            { id: 'p2', shape: 'square', binId: 'purple-box', color: '#7B2FBE' },
        ],
    },
    {
        title: 'Sort Hearts & Hexagons',
        bins: [{ id: 'heart-bin', label: 'HEARTS', labelColor: '#EF476F' }, { id: 'hex-bin', label: 'HEXAGONS', labelColor: '#FB8500' }],
        items: [
            { id: 'h1', shape: 'heart', binId: 'heart-bin', color: '#EF476F' },
            { id: 'h2', shape: 'heart', binId: 'heart-bin', color: '#C9184A' },
            { id: 'hx1', shape: 'hexagon', binId: 'hex-bin', color: '#FB8500' },
            { id: 'hx2', shape: 'hexagon', binId: 'hex-bin', color: '#F4A261' },
        ],
    },
    {
        title: 'Sort by Color: Orange & Teal',
        bins: [{ id: 'orange-box', label: 'ORANGE', labelColor: '#FB8500' }, { id: 'teal-box', label: 'TEAL', labelColor: '#06D6A0' }],
        items: [
            { id: 'o1', shape: 'triangle', binId: 'orange-box', color: '#FB8500' },
            { id: 'o2', shape: 'circle', binId: 'orange-box', color: '#F4A261' },
            { id: 'te1', shape: 'square', binId: 'teal-box', color: '#06D6A0' },
            { id: 'te2', shape: 'star', binId: 'teal-box', color: '#05A384' },
        ],
    },
];

const TOTAL_ROUNDS = 5;

const getIcon = (shape, color, size = 48) => {
    switch (shape) {
        case 'circle': return <Circle size={size} fill={color} color={color} />;
        case 'square': return <Square size={size} fill={color} color={color} />;
        case 'triangle': return <Triangle size={size} fill={color} color={color} />;
        case 'star': return <Star size={size} fill={color} color={color} />;
        case 'heart': return <Heart size={size} fill={color} color={color} />;
        case 'hexagon': return <Hexagon size={size} fill={color} color={color} />;
        default: return null;
    }
};

const pickRandom = (arr, n) => [...arr].sort(() => Math.random() - 0.5).slice(0, n);
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

const SortingActivity = () => {
    const { setScore, logAttempt, logBounce, logRoundStart, logRoundDone } = useGame();

    const [rounds] = useState(() => pickRandom(ROUND_POOL, TOTAL_ROUNDS));
    const [roundIndex, setRoundIndex] = useState(0);
    const [roundDone, setRoundDone] = useState(false);
    const [allDone, setAllDone] = useState(false);

    const currentRound = rounds[roundIndex];
    const emptyBins = (r) => Object.fromEntries(r.bins.map(b => [b.id, []]));

    const [items, setItems] = useState(() => shuffle(rounds[0].items));
    const [bins, setBins] = useState(() => emptyBins(rounds[0]));

    useEffect(() => { logRoundStart('sorting'); }, [roundIndex, logRoundStart]);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    const handleDragEnd = (event) => {
        const { active, over } = event;
        if (!over) return;

        logAttempt('sorting', event.activatorEvent?.type === 'keydown' ? 'keyboard'
            : event.activatorEvent?.type === 'touchstart' ? 'touch' : 'mouse');

        const item = items.find(i => i.id === active.id);
        if (!item) return;

        if (item.binId === over.id) {
            const newBins = { ...bins, [over.id]: [...bins[over.id], item] };
            const newItems = items.filter(i => i.id !== active.id);
            setBins(newBins);
            setItems(newItems);
            setScore(s => s + 5);

            if (newItems.length === 0) {
                setRoundDone(true);
                logRoundDone('sorting', true);
                confetti({ particleCount: 150, spread: 100, origin: { y: 0.6 }, colors: ['#EF476F', '#118AB2', '#FFD166', '#06D6A0'] });
            }
        } else {
            logBounce('sorting');
        }
    };

    const handleNext = () => {
        const next = roundIndex + 1;
        if (next >= TOTAL_ROUNDS) { setAllDone(true); return; }
        const nextRound = rounds[next];
        setRoundIndex(next);
        setItems(shuffle(nextRound.items));
        setBins(emptyBins(nextRound));
        setRoundDone(false);
    };

    if (allDone) return (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
            <div style={{ fontSize: '4rem' }}>🎉</div>
            <h2 style={{ color: 'var(--color-success)', marginTop: '1rem' }}>All {TOTAL_ROUNDS} Rounds Complete!</h2>
            <p style={{ color: 'var(--color-text-light)', marginBottom: '2rem' }}>You're a sorting champion!</p>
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

                <div style={{ display: 'flex', justifyContent: 'center', gap: '3rem', marginBottom: '3rem', flexWrap: 'wrap' }}>
                    {currentRound.bins.map(bin => (
                        <div key={bin.id} style={{ textAlign: 'center' }}>
                            <Droppable id={bin.id}>
                                <div style={{ minHeight: '140px', minWidth: '140px', display: 'flex', flexWrap: 'wrap', gap: '4px', alignContent: 'flex-start' }}>
                                    {bins[bin.id].map(item => (
                                        <div key={item.id}>{getIcon(item.shape, item.color, 38)}</div>
                                    ))}
                                    {bins[bin.id].length === 0 && (
                                        <span style={{ color: bin.labelColor, fontWeight: 'bold', fontSize: '1rem', alignSelf: 'center', margin: 'auto' }}>{bin.label}</span>
                                    )}
                                </div>
                            </Droppable>
                        </div>
                    ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', padding: '1.5rem', background: 'var(--color-bg-main)', borderRadius: 'var(--radius-lg)', minHeight: '100px', flexWrap: 'wrap' }}>
                    {items.map(item => (
                        <Draggable key={item.id} id={item.id}>
                            <div style={{ padding: '0.5rem', background: 'white', borderRadius: '50%', boxShadow: 'var(--shadow-sm)', cursor: 'grab' }}>
                                {getIcon(item.shape, item.color, 48)}
                            </div>
                        </Draggable>
                    ))}
                    {items.length === 0 && !roundDone && <p style={{ color: 'var(--color-text-light)' }}>All sorted!</p>}
                </div>

                {roundDone && (
                    <div style={{ marginTop: '2rem', animation: 'fadeIn 0.5s' }}>
                        <h3 style={{ color: 'var(--color-success)', fontSize: '1.5rem' }}>All Done! 🌟</h3>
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
export default SortingActivity;
