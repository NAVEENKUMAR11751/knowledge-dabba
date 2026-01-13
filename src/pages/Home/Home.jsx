import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
    Clock, BookOpen, Quote,
    Zap, Activity, Calendar,
    LayoutGrid, Star, ArrowRight,
    Play, Pause, MapPin
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import SplitText from '../../components/SplitText';
import TextType from '../../components/TextType';

const Home = () => {
    const { timetableData, userName, weeklySchedule, revisionData } = useApp();
    const navigate = useNavigate();
    const [currentTime, setCurrentTime] = useState(new Date());

    // Keeping the timer for logic (Now Playing), but removing display
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // --- Stats & Logic ---
    const stats = useMemo(() => {
        const activeNotes = timetableData.length;
        const masteredTopics = revisionData.filter(t => t.confidence >= 4).length;
        const totalTopics = revisionData.length;
        const masteryRate = totalTopics > 0 ? Math.round((masteredTopics / totalTopics) * 100) : 0;

        return { activeNotes, masteryRate };
    }, [timetableData, revisionData]);

    const getGreeting = () => {
        const hour = currentTime.getHours();
        if (hour < 5) return 'Late Night Hustle,';
        if (hour < 12) return 'Good Morning,';
        if (hour < 17) return 'Good Afternoon,';
        if (hour < 22) return 'Good Evening,';
        return 'Late Night Hustle,';
    };

    // --- "Now Playing" Logic (Live Schedule) ---
    const currentActivity = useMemo(() => {
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const currentDay = days[currentTime.getDay()];
        const currentHour = currentTime.getHours().toString();

        const slot = weeklySchedule.find(s => s.day === currentDay && s.hour === currentHour);

        if (slot) {
            return {
                title: slot.type || 'Activity',
                details: slot.activity,
                color: slot.type === 'Deep Work' ? '#3b82f6' :
                    slot.type === 'Revision' ? '#eab308' :
                        slot.type === 'Study' ? '#22c55e' : '#8b5cf6',
                isFree: false
            };
        }

        return {
            title: 'Free Time',
            details: 'Recover & Recharge',
            color: '#94a3b8',
            isFree: true
        };
    }, [currentTime, weeklySchedule]);

    // Animation Variants
    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            style={{
                maxWidth: '1200px',
                margin: '0 auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '3rem',
                paddingBottom: '8rem',
                minHeight: '80vh',
                position: 'relative',
                overflow: 'hidden', // Prevent horizontal scroll
                width: '100%' // Ensure it doesn't exceed parent
            }}
        >
            {/* Subtle ambient glow */}
            {/* Ambient Pulse Background */}
            <motion.div
                animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.3, 0.5, 0.3],
                }}
                transition={{
                    duration: 8,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
                style={{
                    position: 'absolute',
                    top: '-20%',
                    left: '50%',
                    translateX: '-50%',
                    width: 'min(600px, 90vw)', // Responsive width
                    height: 'min(600px, 90vw)', // Responsive height
                    background: 'radial-gradient(circle at center, rgba(99, 102, 241, 0.25) 0%, transparent 70%)',
                    zIndex: -1,
                    pointerEvents: 'none'
                }}
            />

            {/* 1. Immersive Hero (Split Layout) */}
            <header className="hero-section">

                {/* Left: Greeting */}
                <motion.div variants={item} className="hero-text">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '1.5px', fontSize: '0.8rem' }}>
                        <Zap size={16} /> Personal Dashboard
                    </div>
                    <h1 style={{
                        fontSize: 'clamp(2.5rem, 5vw, 4rem)',
                        fontWeight: 800,
                        lineHeight: 1.1,
                        margin: '0',
                        letterSpacing: '-1px',
                        color: 'var(--text-main)',
                        textAlign: 'left'
                    }}>
                        <motion.span
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2, duration: 0.8 }}
                        >
                            Welcome to
                        </motion.span> <br />
                        <span style={{
                            background: 'linear-gradient(to right, var(--primary), #ec4899, var(--primary))',
                            backgroundSize: '200% auto',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            animation: 'textShine 4s linear infinite'
                        }}>
                            Knowledge Dabba
                        </span>
                    </h1>
                    <div style={{
                        fontSize: '1rem',
                        color: 'var(--text-secondary)',
                        marginTop: '1rem',
                        lineHeight: '1.6',
                        maxWidth: '500px',
                        minHeight: '3.2rem' // Prevent layout shift
                    }}>
                        <TextType
                            text={[
                                "Your complete personal learning operating system. Plan your week, master your subjects, and track your performance with intelligent insights."
                            ]}
                            typingSpeed={40}
                            deletingSpeed={20}
                            loop={false}
                            cursorCharacter="|"
                        />
                    </div>
                </motion.div>

                {/* Right: Big Clock Card */}
                <motion.div
                    variants={item}
                    className="clock-card"
                    whileHover={{ scale: 1.02, rotate: 1 }}
                    transition={{ type: "spring", stiffness: 300 }}
                >
                    <div style={{ fontSize: '3.5rem', fontWeight: 800, lineHeight: 1, letterSpacing: '-1px', color: '#1e293b', fontVariantNumeric: 'tabular-nums' }}>
                        {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }).toLowerCase()}
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: 600, color: '#64748b', marginTop: '0.25rem' }}>
                        {currentTime.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })}
                    </div>
                </motion.div>

            </header>

            {/* 2. "Now Playing" Activity Card */}
            <motion.div
                variants={item}
                className="now-playing-wrapper"
                style={{ display: 'flex', justifyContent: 'center', padding: '0 1rem' }}
            >
                <motion.div
                    className="now-playing-card"
                    whileHover={{ y: -5, boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)' }}
                >
                    <div className="activity-icon-box" style={{ backgroundColor: `${currentActivity.color}`, color: 'white', boxShadow: `0 10px 20px -5px ${currentActivity.color}60` }}>
                        <motion.div
                            animate={!currentActivity.isFree ? { scale: [1, 1.1, 1] } : {}}
                            transition={{ duration: 2, repeat: Infinity }}
                        >
                            {currentActivity.isFree ? <Pause fill="white" size={32} /> : <Play fill="white" size={32} />}
                        </motion.div>
                    </div>
                    <div style={{ flex: 1 }}>
                        <div style={{ textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '1px', color: '#64748b', marginBottom: '0.25rem' }}>
                            Happening Now
                        </div>
                        <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.25rem', lineHeight: 1.1 }}>
                            {currentActivity.details}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', fontWeight: 600, color: currentActivity.color }}>
                            {currentActivity.title}
                            {!currentActivity.isFree && (
                                <motion.div
                                    style={{ width: 8, height: 8, borderRadius: '50%', background: 'currentColor' }}
                                    animate={{ opacity: [1, 0.4, 1] }}
                                    transition={{ duration: 1.5, repeat: Infinity }}
                                />
                            )}
                        </div>
                    </div>
                </motion.div>
            </motion.div>

            {/* 3. Quick Stats Grid */}
            <div className="stats-grid">

                {/* Notes Stat */}
                <motion.div
                    variants={item}
                    className="stat-card"
                    onClick={() => navigate('/timetable')}
                    whileHover={{ scale: 1.05, backgroundColor: 'rgba(255,255,255,0.9)' }}
                    whileTap={{ scale: 0.95 }}
                >
                    <div className="stat-icon" style={{ background: '#ec489910', color: '#ec4899' }}><Zap size={24} /></div>
                    <div>
                        <div className="stat-value">{stats.activeNotes}</div>
                        <div className="stat-label">Active Notes</div>
                    </div>
                </motion.div>

                {/* Revision Stat */}
                <motion.div
                    variants={item}
                    className="stat-card"
                    onClick={() => navigate('/revision')}
                    whileHover={{ scale: 1.05, backgroundColor: 'rgba(255,255,255,0.9)' }}
                    whileTap={{ scale: 0.95 }}
                >
                    <div className="stat-icon" style={{ background: '#eab30810', color: '#eab308' }}><Star size={24} /></div>
                    <div>
                        <div className="stat-value">{stats.masteryRate}%</div>
                        <div className="stat-label">Topic Mastery</div>
                    </div>
                </motion.div>

                {/* Motivation Pill */}
                <motion.div variants={item} className="quote-card span-2">
                    <Quote size={20} style={{ opacity: 0.5, marginBottom: '0.5rem' }} />
                    <p style={{ fontStyle: 'italic', fontWeight: 500, opacity: 0.9, fontSize: '1.1rem' }}>
                        "Focus is not about doing more. It is about doing less, better."
                    </p>
                </motion.div>

            </div>

            {/* 4. Quick Action Dock (Floating Bottom) */}
            <motion.div
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5, type: 'spring' }}
                className="dock-container"
            >
                <div className="dock">
                    <DockItem icon={<Clock />} label="Plan" onClick={() => navigate('/timetable')} color="#3b82f6" />
                    <DockItem icon={<BookOpen />} label="Revise" onClick={() => navigate('/revision')} color="#eab308" />
                    <DockItem icon={<LayoutGrid />} label="Data" onClick={() => navigate('/savedata')} color="#8b5cf6" />
                    <DockItem icon={<Activity />} label="Report" onClick={() => navigate('/reports')} color="#22c55e" />
                </div>
            </motion.div>

            <style>{`
                .hero-section {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-end;
                    padding: 2rem 1rem;
                    max-width: 1000px;
                    margin: 0 auto;
                    width: 100%;
                }
                .hero-text {
                    text-align: left;
                }
                .clock-card {
                    background: rgba(255, 255, 255, 0.6);
                    backdrop-filter: blur(20px);
                    border: 1px solid rgba(255, 255, 255, 0.8);
                    padding: 1.5rem 3rem;
                    border-radius: 24px;
                    text-align: right;
                    box-shadow: 0 10px 30px -5px rgba(0,0,0,0.05);
                    min-width: 200px;
                    display: flex;
                    flex-direction: column;
                    align-items: flex-end;
                }

                @media (max-width: 768px) {
                    .hero-section {
                        flex-direction: column;
                        align-items: center;
                        text-align: center;
                        gap: 2rem;
                    }
                    .hero-text {
                        text-align: center;
                        align-items: center;
                        display: flex;
                        flex-direction: column;
                    }
                    .clock-card {
                        align-items: center;
                        text-align: center;
                        width: 100%;
                    }
                }
                .live-clock-pill {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.5rem 1.25rem;
                    background: rgba(255, 255, 255, 0.8);
                    backdrop-filter: blur(8px);
                    border: 1px solid rgba(var(--primary-rgb), 0.2);
                    border-radius: 50px;
                    font-family: monospace;
                    font-weight: 700;
                    color: var(--primary);
                    font-size: 1.1rem;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
                }
                .dot {
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                    background-color: var(--primary);
                    animation: pulse 1s infinite;
                }
                @keyframes pulse {
                    0% { opacity: 1; }
                    50% { opacity: 0.4; }
                    100% { opacity: 1; }
                }

                .now-playing-card {
                    background: rgba(255, 255, 255, 0.6);
                    backdrop-filter: blur(20px);
                    border: 1px solid rgba(255, 255, 255, 0.8);
                    box-shadow: 0 20px 40px -10px rgba(0, 0, 0, 0.1);
                    border-radius: 28px;
                    padding: 2rem;
                    width: 100%;
                    max-width: 500px;
                    display: flex;
                    align-items: center;
                    gap: 1.5rem;
                    transition: transform 0.2s;
                }
                .now-playing-card:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.15);
                }
                .activity-icon-box {
                    width: 72px;
                    height: 72px;
                    border-radius: 24px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                }

                .stats-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
                    gap: 1.5rem;
                    padding: 0 1rem;
                    max-width: 900px;
                    margin: 0 auto;
                    width: 100%;
                }
                .stat-card {
                    background: rgba(255, 255, 255, 0.5);
                    backdrop-filter: blur(10px);
                    border-radius: 24px;
                    padding: 1.5rem;
                    display: flex;
                    align-items: center;
                    gap: 1.25rem;
                    cursor: pointer;
                    transition: all 0.2s;
                    border: 1px solid rgba(255, 255, 255, 0.5);
                }
                .stat-card:hover {
                    transform: translateY(-2px);
                    background: rgba(255, 255, 255, 0.8);
                }
                .stat-icon {
                    padding: 1rem;
                    border-radius: 18px;
                }
                .stat-value {
                    font-size: 2rem;
                    font-weight: 800;
                    line-height: 1;
                    color: #1e293b;
                    letter-spacing: -1px;
                }
                .stat-label {
                    font-size: 0.9rem;
                    color: #64748b;
                    font-weight: 600;
                    margin-top: 0.25rem;
                }
                
                .quote-card {
                    background: linear-gradient(135deg, #0f172a, #1e293b);
                    color: white;
                    padding: 2rem;
                    border-radius: 24px;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    box-shadow: 0 10px 30px -5px rgba(15, 23, 42, 0.3);
                }
                .dock-container {
                    position: fixed;
                    bottom: 2rem;
                    left: 0;
                    right: 0;
                    display: flex;
                    justify-content: center;
                    padding: 0 1rem;
                    z-index: 50;
                    pointer-events: none;
                }
                .dock {
                    pointer-events: auto;
                    background: rgba(255, 255, 255, 0.9);
                    backdrop-filter: blur(16px);
                    border: 1px solid rgba(255, 255, 255, 0.5);
                    box-shadow: 0 20px 40px -5px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(0,0,0,0.05);
                    padding: 0.75rem;
                    border-radius: 28px;
                    display: flex;
                    gap: 0.75rem;
                }
                
                @media (max-width: 600px) {
                    .now-playing-card {
                        flex-direction: column;
                        text-align: center;
                        gap: 1.5rem;
                        padding: 2rem;
                    }
                    .stats-grid {
                        grid-template-columns: 1fr;
                    }
                    .span-2 {
                        grid-column: auto;
                    }
                }
                @media (min-width: 601px) {
                     .span-2 { grid-column: span 2; }
                }
                // ... previous styles
                .hero-text h1 {
                    display: flex;
                    flex-direction: column;
                    align-items: flex-start;
                }
                .hero-welcome {
                    font-size: clamp(2rem, 4vw, 3rem);
                    font-weight: 800;
                    color: var(--text-main);
                    line-height: 1.2;
                }
                .hero-gradient-text {
                    font-size: clamp(2.5rem, 5vw, 4rem);
                    font-weight: 800;
                    line-height: 1.1;
                    background: linear-gradient(to right, var(--primary), #ec4899, var(--primary));
                    background-size: 200% auto;
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    animation: textShine 4s linear infinite;
                    display: inline-block !important; /* Override SplitText flex if needed, or ensure it works */
                }
                
                @media (max-width: 768px) {
                    .hero-text h1 {
                        align-items: center;
                    }
                }

                @keyframes textShine {
                    to {
                        background-position: 200% center;
                    }
                }
            `}</style>
        </motion.div>
    );
};

// Dock Item Component
const DockItem = ({ icon, label, onClick, color }) => {
    return (
        <motion.button
            whileHover={{ scale: 1.1, translateY: -4 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClick}
            style={{
                border: 'none',
                background: 'transparent',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '6px',
                padding: '0.75rem 1rem',
                cursor: 'pointer',
                minWidth: '68px',
                color: '#475569'
            }}
        >
            <div style={{
                color: color,
                filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.05))',
                background: `${color}15`,
                padding: '10px',
                borderRadius: '16px'
            }}>
                {React.cloneElement(icon, { size: 26 })}
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, opacity: 0.8 }}>{label}</span>
        </motion.button>
    );
};

export default Home;
