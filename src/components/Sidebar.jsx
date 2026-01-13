import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, FolderOpen, Calendar, Repeat, BarChart2, Settings, BookOpen, Sun, Moon } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { motion } from 'framer-motion';

const Sidebar = () => {
    const { theme, toggleTheme } = useApp();
    const location = useLocation();

    const navItems = [
        { path: '/home', name: 'Home', icon: <Home size={20} /> },
        { path: '/', name: 'Knowledge', icon: <FolderOpen size={20} /> },
        { path: '/timetable', name: 'Timetable', icon: <Calendar size={20} /> },
        { path: '/revision', name: 'Revision', icon: <Repeat size={20} /> },
        { path: '/reports', name: 'Reports', icon: <BarChart2 size={20} /> },
    ];

    const NavItem = ({ item }) => {
        const isActive = location.pathname === item.path;
        return (
            <NavLink
                to={item.path}
                style={{ position: 'relative', textDecoration: 'none', display: 'block' }}
            >
                {isActive && (
                    <motion.div
                        layoutId="active-nav"
                        style={{
                            position: 'absolute',
                            inset: 0,
                            backgroundColor: 'var(--nav-active-bg)',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--primary-color)',
                            zIndex: 0
                        }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                )}
                <div style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.75rem 1rem',
                    color: isActive ? 'var(--primary-color)' : 'var(--text-secondary)',
                    fontWeight: isActive ? 600 : 500,
                    zIndex: 1,
                    transition: 'color 0.2s'
                }}>
                    {item.icon}
                    <span>{item.name}</span>
                </div>
            </NavLink>
        );
    };

    return (
        <aside className="sidebar" style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '1.5rem' }}>
            {/* Logo Section */}
            <div style={{ marginBottom: '3rem', display: 'flex', alignItems: 'center', gap: '1rem', paddingLeft: '0.5rem' }}>
                <div style={{
                    width: '40px', height: '40px', borderRadius: '10px',
                    background: 'linear-gradient(135deg, #a855f7, #ec4899)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 4px 12px rgba(168, 85, 247, 0.4)'
                }}>
                    <BookOpen size={22} color="#fff" />
                </div>
                <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>KNOWLEDGE DABBA</span>
            </div>

            {/* Navigation */}
            <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
                {navItems.map((item) => (
                    <NavItem key={item.path} item={item} />
                ))}
            </nav>

            {/* Bottom Section */}
            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                {/* Theme Toggle */}
                <button
                    onClick={toggleTheme}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        padding: '0.75rem 1rem',
                        borderRadius: 'var(--radius-sm)',
                        color: 'var(--text-secondary)',
                        backgroundColor: 'transparent',
                        border: 'none',
                        width: '100%',
                        cursor: 'pointer',
                        textAlign: 'left',
                        fontWeight: 500
                    }}
                >
                    {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                    <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
                </button>

                {/* Settings Link */}
                <NavLink
                    to="/settings"
                    style={({ isActive }) => ({
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        padding: '0.75rem 1rem',
                        borderRadius: 'var(--radius-sm)',
                        color: isActive ? 'var(--primary-color)' : 'var(--text-secondary)',
                        textDecoration: 'none',
                        fontWeight: isActive ? 600 : 500,
                    })}
                >
                    <Settings size={20} />
                    <span>Settings</span>
                </NavLink>
            </div>
        </aside>
    );
};

export default Sidebar;
