import React from 'react';

// GameLayout is now a simple card wrapper.
// Navigation and sound are handled by Navbar (per-page) and GameContext.
const GameLayout = ({ children }) => (
    <div style={{
        background: 'var(--color-bg-card)',
        borderRadius: 'var(--radius-xl)',
        padding: '2rem',
        boxShadow: 'var(--shadow-lg)',
        width: '100%',
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
    }}>
        {children}
    </div>
);

export default GameLayout;
