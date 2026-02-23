import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { Brain, Puzzle, ArrowUpDown, Layers, BarChart2, User } from 'lucide-react';

const activities = [
    {
        key: 'pattern',
        icon: <Puzzle size={36} />,
        title: 'Pattern Matching',
        desc: 'Complete the repeating shape pattern by choosing the right piece.',
        color: '#8ECAE6',
        bg: '#EBF7FD',
    },
    {
        key: 'sequencing',
        icon: <ArrowUpDown size={36} />,
        title: 'Size Sequencing',
        desc: 'Arrange shapes from smallest to largest in the right order.',
        color: '#06D6A0',
        bg: '#E8FBF6',
    },
    {
        key: 'sorting',
        icon: <Layers size={36} />,
        title: 'Sorting Challenge',
        desc: 'Sort items into the correct groups by color or shape type.',
        color: '#FFB703',
        bg: '#FFF8E7',
    },
];

const HomePage = () => {
    const navigate = useNavigate();
    const { enterScreen } = useGame();

    useEffect(() => {
        enterScreen('home');
        return () => { }; // cleanup handled by next enterScreen call
    }, [enterScreen]);

    return (
        <div style={{ minHeight: '100vh', background: 'var(--color-bg-main)' }}>
            {/* Hero */}
            <section style={{
                textAlign: 'center',
                padding: '4rem 2rem 2rem',
                background: 'linear-gradient(160deg, #EBF7FD 0%, #FFF8E7 100%)',
                position: 'relative',
            }}>
                {/* Top-right cross-link to Buddy Steps */}
                <a
                    href="https://buddy-steps-updated.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                        position: 'absolute',
                        top: '1rem',
                        right: '1.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        padding: '0.45rem 1rem',
                        borderRadius: '2rem',
                        background: 'linear-gradient(135deg, #06D6A0, #219EBC)',
                        color: 'white',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        textDecoration: 'none',
                        boxShadow: '0 2px 10px rgba(6,214,160,0.4)',
                        transition: 'opacity 0.2s, transform 0.2s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.opacity = '0.85'; e.currentTarget.style.transform = 'scale(1.04)'; }}
                    onMouseLeave={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.transform = 'scale(1)'; }}
                >
                    🐾 Buddy Steps ↗
                </a>
                <div style={{
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    width: 80, height: 80, borderRadius: '50%',
                    background: 'white', boxShadow: 'var(--shadow-md)', marginBottom: '1.5rem',
                }}>
                    <Brain size={40} color="var(--color-primary-dark)" />
                </div>
                <h1 style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--color-primary-dark)', marginBottom: '1rem' }}>
                    ThinkPlay
                </h1>
                <p style={{
                    fontSize: '1.15rem', color: 'var(--color-text-light)',
                    maxWidth: 520, margin: '0 auto 2.5rem',
                    lineHeight: 1.7,
                }}>
                    A calm, structured space to explore <strong>patterns</strong>, <strong>order</strong>, and <strong>sorting</strong> — at your own pace.
                </p>
                <button
                    onClick={() => navigate('/game')}
                    style={{
                        padding: '0.9rem 2.5rem',
                        background: 'var(--color-primary-dark)',
                        color: 'white', borderRadius: '2rem',
                        fontSize: '1.1rem', fontWeight: 700,
                        boxShadow: 'var(--shadow-md)',
                        border: 'none', cursor: 'pointer',
                        transition: 'transform 0.15s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.04)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                >
                    Start Playing 🎮
                </button>
            </section>

            {/* Activity Cards */}
            <section style={{ maxWidth: 900, margin: '3rem auto', padding: '0 1.5rem' }}>
                <h2 style={{ textAlign: 'center', color: 'var(--color-text-main)', marginBottom: '2rem', fontSize: '1.4rem' }}>
                    Choose an Activity
                </h2>
                <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                    {activities.map(act => (
                        <div
                            key={act.key}
                            onClick={() => navigate(`/game?tab=${act.key}`)}
                            style={{
                                flex: '1 1 240px', maxWidth: 280,
                                background: act.bg,
                                borderRadius: 'var(--radius-xl)',
                                padding: '2rem 1.5rem',
                                textAlign: 'center',
                                cursor: 'pointer',
                                boxShadow: 'var(--shadow-md)',
                                transition: 'transform 0.2s, box-shadow 0.2s',
                                border: `2px solid ${act.color}22`,
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.transform = 'translateY(-6px)';
                                e.currentTarget.style.boxShadow = '0 16px 32px rgba(0,0,0,0.12)';
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                            }}
                        >
                            <div style={{
                                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                                width: 68, height: 68, borderRadius: '50%',
                                background: 'white', marginBottom: '1rem',
                                color: act.color, boxShadow: 'var(--shadow-sm)',
                            }}>
                                {act.icon}
                            </div>
                            <h3 style={{ color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>{act.title}</h3>
                            <p style={{ color: 'var(--color-text-light)', fontSize: '0.9rem', lineHeight: 1.6 }}>{act.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Quick links */}
            <section style={{ textAlign: 'center', padding: '2rem', display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <button
                    onClick={() => navigate('/analytics')}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '0.5rem',
                        padding: '0.65rem 1.5rem', borderRadius: '2rem',
                        background: 'white', border: '2px solid var(--color-primary)',
                        color: 'var(--color-primary-dark)', fontWeight: 600,
                        cursor: 'pointer', fontSize: '0.95rem',
                    }}
                >
                    <BarChart2 size={16} /> View Analytics
                </button>
                <a
                    href="https://mugilportfolio-jet.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                        display: 'flex', alignItems: 'center', gap: '0.5rem',
                        padding: '0.65rem 1.5rem', borderRadius: '2rem',
                        background: 'white', border: '2px solid var(--color-accent)',
                        color: 'var(--color-accent)', fontWeight: 600,
                        textDecoration: 'none', fontSize: '0.95rem',
                    }}
                >
                    <User size={16} /> About Developer
                </a>
            </section>
        </div>
    );
};

export default HomePage;
