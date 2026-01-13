import React, { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Search, Bell, HelpCircle, User, Home, FolderOpen, Calendar, Repeat, BarChart2, Sun, Moon, Settings, Menu, X, Database } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import GoogleAuthButton from './GoogleAuthButton';
import UserProfileMenu from './UserProfileMenu';

const Header = () => {
    const { theme, toggleTheme } = useApp();
    const location = useLocation();
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 768);
            if (window.innerWidth >= 768) setIsMobileMenuOpen(false);
        };
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('resize', handleResize);
        window.addEventListener('scroll', handleScroll);
        return () => {
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    const navItems = [
        { path: '/home', name: 'Home', icon: <Home size={18} /> },
        { path: '/knowledge', name: 'Knowledge', icon: <Database size={18} /> },
        { path: '/timetable', name: 'Timetable', icon: <Calendar size={18} /> },
        { path: '/revision', name: 'Revision', icon: <Repeat size={18} /> },
        { path: '/reports', name: 'Reports', icon: <BarChart2 size={18} /> },
    ];

    const NavItem = ({ item, mobile = false }) => {
        const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
        return (
            <NavLink
                to={item.path}
                onClick={() => mobile && setIsMobileMenuOpen(false)}
                className="nav-item"
                style={{
                    position: 'relative',
                    textDecoration: 'none',
                    width: mobile ? '100%' : 'auto'
                }}
            >
                {isActive && !mobile && (
                    <motion.div
                        layoutId="nav-pill"
                        style={{
                            position: 'absolute',
                            inset: 0,
                            borderRadius: '99px',
                            background: 'var(--primary)',
                            opacity: 0.1,
                            zIndex: 0
                        }}
                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                )}
                <div style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
                    fontWeight: isActive ? 600 : 500,
                    zIndex: 1,
                    fontSize: '0.9rem',
                    padding: mobile ? '0.75rem 1rem' : '0.5rem 1rem',
                    borderRadius: mobile ? '12px' : '99px',
                    backgroundColor: mobile && isActive ? 'var(--primary-light)' : 'transparent',
                    transition: 'color 0.2s',
                    whiteSpace: 'nowrap'
                }}>
                    {React.cloneElement(item.icon, {
                        size: 18,
                        strokeWidth: isActive ? 2.5 : 2
                    })}
                    <span>{item.name}</span>
                </div>
            </NavLink>
        );
    };

    return (
        <>
            <motion.header
                className="app-header"
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                style={{
                    height: '70px',
                    padding: '0 2rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    position: 'sticky',
                    top: 0,
                    zIndex: 100,
                    background: scrolled ? 'rgba(255, 255, 255, 0.9)' : 'transparent', // Balanced opacity
                    backdropFilter: scrolled ? 'blur(10px)' : 'none', // Balanced blur
                    borderBottom: scrolled ? '1px solid rgba(0,0,0,0.05)' : '1px solid transparent',
                    transition: 'all 0.3s ease',
                    boxShadow: scrolled ? '0 4px 25px rgba(0,0,0,0.05)' : 'none' // Balanced shadow
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    {isMobile && (
                        <button onClick={() => setIsMobileMenuOpen(true)} className="icon-button">
                            <Menu size={24} />
                        </button>
                    )}

                    <div
                        onClick={() => navigate('/home')}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            cursor: 'pointer',
                            padding: '0.5rem',
                            borderRadius: '12px'
                        }}
                        className="logo-container"
                    >
                        <motion.div whileHover={{ rotate: 15 }} whileTap={{ scale: 0.9 }}>
                            <img src="/logo.png" alt="" style={{ height: '32px', width: 'auto' }} />
                        </motion.div>
                        <span style={{
                            fontSize: isMobile ? '1.1rem' : '1.25rem',
                            fontWeight: 800,
                            letterSpacing: '-0.5px',
                            background: 'linear-gradient(135deg, var(--primary), #ec4899)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            fontFamily: 'var(--font-heading)'
                        }}>
                            KNOWLEDGE DABBA
                        </span>
                    </div>
                </div>

                {!isMobile && (
                    <nav className="desktop-nav" style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        background: 'rgba(255,255,255,0.5)',
                        padding: '0.25rem',
                        borderRadius: '99px',
                        border: '1px solid rgba(0,0,0,0.05)'
                    }}>
                        {navItems.map((item) => (
                            <NavItem key={item.path} item={item} />
                        ))}
                    </nav>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <button onClick={toggleTheme} className="icon-button" title="Toggle Theme">
                        <AnimatePresence mode='wait'>
                            <motion.div
                                key={theme}
                                initial={{ y: -10, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: 10, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                            >
                                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                            </motion.div>
                        </AnimatePresence>
                    </button>

                    {!isMobile && (
                        <button className="icon-button relative">
                            <Bell size={20} />
                            <span className="notification-dot" />
                        </button>
                    )}

                    <GoogleAuthButton />
                    <UserProfileMenu />
                </div>
            </motion.header>

            {/* Mobile Sidebar */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="mobile-backdrop"
                            style={{
                                position: 'fixed',
                                inset: 0,
                                background: 'rgba(0,0,0,0.2)', // Lighter backdrop
                                backdropFilter: 'blur(3px)',   // Subtle blur
                                zIndex: 199
                            }}
                        />
                        <motion.div
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                            style={{
                                position: 'fixed',
                                top: 0,
                                left: 0,
                                bottom: 0,
                                width: '280px',
                                background: 'var(--bg-surface)', // Solid base but allows for glass if we used rgba
                                // Let's try a subtle glass for the drawer itself to match the header
                                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                backdropFilter: 'blur(10px)',
                                zIndex: 200,
                                padding: '1.5rem',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '2rem',
                                boxShadow: '5px 0 25px rgba(0,0,0,0.05)', // Softer shadow
                                borderRight: '1px solid rgba(0,0,0,0.05)'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--primary)' }}>Menu</span>
                                <button onClick={() => setIsMobileMenuOpen(false)} className="icon-button">
                                    <X size={24} />
                                </button>
                            </div>

                            <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {navItems.map((item) => (
                                    <NavItem key={item.path} item={item} mobile={true} />
                                ))}
                            </nav>

                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            <style>{`
            .icon-button {
                width: 40px;
                height: 40px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                color: var(--text-secondary);
                transition: all 0.2s;
                background: transparent;
                border: none;
                cursor: pointer;
            }
            .icon-button:hover {
                background: rgba(0,0,0,0.05);
                color: var(--text-main);
            }
            .notification-dot {
                position: absolute;
                top: 8px;
                right: 10px;
                width: 8px;
                height: 8px;
                background: #ef4444;
                border-radius: 50%;
                border: 2px solid #fff;
            }
            .relative { position: relative; }
        `}</style>
        </>
    );
};

export default Header;
