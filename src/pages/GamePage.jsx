import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import Navbar from '../components/layout/Navbar';
import PatternActivity from '../components/activities/PatternActivity';
import SortingActivity from '../components/activities/SortingActivity';
import SequencingActivity from '../components/activities/SequencingActivity';
import { ArrowLeft, Camera } from 'lucide-react';
import html2canvas from 'html2canvas';

const TABS = ['pattern', 'sorting', 'sequencing'];

const GamePage = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { enterScreen, logTimeOnTask } = useGame();

    const initialTab = searchParams.get('tab') || 'pattern';
    const [activeTab, setActiveTab] = useState(
        TABS.includes(initialTab) ? initialTab : 'pattern'
    );
    const [capturing, setCapturing] = useState(false);
    const cardRef = useRef(null);
    const tabStartRef = useRef(Date.now());

    useEffect(() => {
        enterScreen('game');
    }, [enterScreen]);

    // Log time on task when switching tabs or leaving
    const switchTab = (tab) => {
        const elapsed = Math.round((Date.now() - tabStartRef.current) / 1000);
        logTimeOnTask(activeTab, elapsed);
        tabStartRef.current = Date.now();
        setActiveTab(tab);
    };

    useEffect(() => {
        return () => {
            // Log time when leaving the game page
            const elapsed = Math.round((Date.now() - tabStartRef.current) / 1000);
            logTimeOnTask(activeTab, elapsed);
        };
    }, [activeTab, logTimeOnTask]);

    // ── Screen Capture ──────────────────────────────────────────────────
    const handleCapture = async () => {
        if (!cardRef.current || capturing) return;
        setCapturing(true);
        try {
            const canvas = await html2canvas(cardRef.current, {
                backgroundColor: '#ffffff',
                scale: 2,
                useCORS: true,
            });
            const link = document.createElement('a');
            link.download = `thinkplay-${activeTab}-${Date.now()}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        } catch (e) {
            console.error('Capture failed', e);
        } finally {
            setCapturing(false);
        }
    };

    const renderActivity = () => {
        switch (activeTab) {
            case 'pattern': return <PatternActivity />;
            case 'sorting': return <SortingActivity />;
            case 'sequencing': return <SequencingActivity />;
            default: return <PatternActivity />;
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: 'var(--color-bg-main)' }}>
            <Navbar />

            <main style={{ maxWidth: 880, margin: '0 auto', padding: '2rem 1.5rem' }}>

                {/* Top bar */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <button
                        onClick={() => navigate('/')}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '0.4rem',
                            padding: '0.5rem 1rem', borderRadius: '2rem',
                            background: 'white', border: '1px solid #E2E8F0',
                            color: 'var(--color-text-main)', cursor: 'pointer', fontWeight: 600,
                        }}
                    >
                        <ArrowLeft size={16} /> Back
                    </button>

                    <button
                        onClick={handleCapture}
                        disabled={capturing}
                        title="Save screenshot of this activity"
                        style={{
                            display: 'flex', alignItems: 'center', gap: '0.4rem',
                            padding: '0.5rem 1.1rem', borderRadius: '2rem',
                            background: capturing ? '#E2E8F0' : 'var(--color-primary-dark)',
                            color: 'white', border: 'none', cursor: capturing ? 'default' : 'pointer',
                            fontWeight: 600, fontSize: '0.9rem',
                            transition: 'background 0.2s',
                        }}
                    >
                        <Camera size={16} />
                        {capturing ? 'Saving…' : 'Screenshot'}
                    </button>
                </div>

                {/* Tab switcher */}
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    {TABS.map(tab => (
                        <button
                            key={tab}
                            onClick={() => switchTab(tab)}
                            style={{
                                padding: '0.65rem 1.5rem',
                                borderRadius: '2rem',
                                background: activeTab === tab ? 'var(--color-primary-dark)' : 'white',
                                color: activeTab === tab ? 'white' : 'var(--color-text-main)',
                                fontWeight: 700,
                                textTransform: 'capitalize',
                                boxShadow: activeTab === tab ? 'none' : 'var(--shadow-sm)',
                                transition: 'all 0.2s ease',
                                border: activeTab === tab ? 'none' : '1px solid #E2E8F0',
                                cursor: 'pointer',
                            }}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Activity card — this is what gets captured */}
                <div
                    ref={cardRef}
                    style={{
                        background: 'var(--color-bg-card)',
                        borderRadius: 'var(--radius-xl)',
                        padding: '2.5rem 2rem',
                        boxShadow: 'var(--shadow-lg)',
                        minHeight: '60vh',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        animation: 'fadeIn 0.3s ease-in-out',
                    }}
                >
                    {renderActivity()}
                </div>
            </main>
        </div>
    );
};

export default GamePage;
