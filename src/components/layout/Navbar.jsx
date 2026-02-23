import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Brain, BarChart2, Home, User, Gamepad2 } from 'lucide-react';

const Navbar = () => {
    const navigate = useNavigate();

    const linkStyle = ({ isActive }) => ({
        display: 'flex',
        alignItems: 'center',
        gap: '0.4rem',
        padding: '0.5rem 1.1rem',
        borderRadius: '2rem',
        fontWeight: 600,
        fontSize: '0.95rem',
        textDecoration: 'none',
        transition: 'all 0.2s ease',
        color: isActive ? 'white' : 'var(--color-primary-dark)',
        background: isActive ? 'var(--color-primary-dark)' : 'transparent',
    });

    return (
        <nav style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.75rem 2rem',
            background: 'white',
            boxShadow: 'var(--shadow-sm)',
            position: 'sticky',
            top: 0,
            zIndex: 100,
        }}>
            {/* Logo */}
            <div
                onClick={() => navigate('/')}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
            >
                <Brain size={28} color="var(--color-primary-dark)" />
                <span style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--color-primary-dark)' }}>
                    ThinkPlay
                </span>
            </div>

            {/* Center links */}
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <NavLink to="/" end style={linkStyle}>
                    <Home size={16} /> Home
                </NavLink>
                <NavLink to="/game" style={linkStyle}>
                    <Gamepad2 size={16} /> Play
                </NavLink>
                <NavLink to="/analytics" style={linkStyle}>
                    <BarChart2 size={16} /> Analytics
                </NavLink>
            </div>

            {/* Right actions */}
            <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                {/* Cross-link to Buddy Steps */}
                <a
                    href="https://buddy-steps-updated.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open Buddy Steps companion app"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        padding: '0.5rem 1.1rem',
                        borderRadius: '2rem',
                        background: 'linear-gradient(135deg, #06D6A0, #219EBC)',
                        color: 'white',
                        fontWeight: 600,
                        fontSize: '0.88rem',
                        textDecoration: 'none',
                        boxShadow: '0 2px 8px rgba(6,214,160,0.35)',
                        transition: 'opacity 0.2s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
                    onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                >
                    🐾 Buddy Steps ↗
                </a>

                {/* About Developer */}
                <a
                    href="https://mugilportfolio-jet.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        padding: '0.5rem 1.2rem',
                        borderRadius: '2rem',
                        background: 'linear-gradient(135deg, var(--color-primary-dark), var(--color-accent))',
                        color: 'white',
                        fontWeight: 600,
                        fontSize: '0.9rem',
                        textDecoration: 'none',
                        boxShadow: 'var(--shadow-md)',
                        transition: 'opacity 0.2s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
                    onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                >
                    <User size={16} /> About Developer
                </a>
            </div>
        </nav>
    );
};

export default Navbar;
