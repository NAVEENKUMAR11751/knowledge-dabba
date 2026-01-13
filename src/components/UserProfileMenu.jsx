import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { LogOut, User, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const UserProfileMenu = () => {
    const { logout, userProfile, isAuthenticated } = useApp();
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef(null);

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // If not authenticated (shouldn't happen in protected layout), show Login? 
    // Usually we just don't render this if not auth, but for now let's assume auth.
    if (!isAuthenticated) return null;

    const displayName = userProfile?.name || 'Admin User';
    const displayEmail = userProfile?.email || 'admin@mystudyos.local';
    const photoUrl = userProfile?.picture;

    return (
        <div className="relative" ref={menuRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '4px',
                    borderRadius: '99px',
                    transition: 'background 0.2s'
                }}
                className="hover:bg-black/5 dark:hover:bg-white/10"
            >
                {photoUrl ? (
                    <img
                        src={photoUrl}
                        alt="Profile"
                        style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary)' }}
                    />
                ) : (
                    <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        background: 'var(--primary-light)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--primary)'
                    }}>
                        <User size={20} />
                    </div>
                )}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        style={{
                            position: 'absolute',
                            top: '120%',
                            right: 0,
                            width: '240px',
                            background: 'var(--bg-surface)',
                            // Use the same glass effect style we established
                            backgroundColor: 'rgba(255, 255, 255, 0.9)',
                            backdropFilter: 'blur(10px)',
                            borderRadius: '16px',
                            boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
                            padding: '1rem',
                            border: '1px solid rgba(0,0,0,0.05)',
                            zIndex: 1000,
                            overflow: 'hidden'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                            {photoUrl ? (
                                <img src={photoUrl} alt="" style={{ width: '40px', height: '40px', borderRadius: '50%' }} />
                            ) : (
                                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--bg-card)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Shield size={20} color="var(--primary)" />
                                </div>
                            )}
                            <div style={{ overflow: 'hidden' }}>
                                <div style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.95rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{displayName}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{displayEmail}</div>
                            </div>
                        </div>

                        <button
                            onClick={() => {
                                logout();
                                setIsOpen(false);
                            }}
                            style={{
                                width: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.75rem',
                                padding: '0.75rem',
                                borderRadius: '8px',
                                border: 'none',
                                background: 'transparent', // Hover handled by CSS or inline hover state if complex, but simple for now
                                color: 'var(--danger)',
                                cursor: 'pointer',
                                fontSize: '0.9rem',
                                fontWeight: 500
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = 'var(--danger-light)'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                            <LogOut size={18} />
                            Sign Out
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default UserProfileMenu;
