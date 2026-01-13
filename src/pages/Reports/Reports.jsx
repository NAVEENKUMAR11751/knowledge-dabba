import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
    BarChart2, Activity, Award, TrendingUp, CheckCircle,
    PieChart, Clock, BookOpen, Star, Calendar, Zap
} from 'lucide-react';

const Reports = () => {
    const {
        timetableData, // Sticky Notes
        revisionData,
        weeklySchedule // Weekly Plan
    } = useApp();

    const stats = useMemo(() => {
        // --- Sticky Notes Stats ---
        const totalNotes = timetableData.length;
        const dailyNotes = timetableData.filter(t => t.type !== 'monthly').length;
        const pinnedNotes = timetableData.filter(t => t.type === 'monthly').length;

        // --- Revision Stats ---
        const totalTopics = revisionData.length;
        const totalConfidence = revisionData.reduce((acc, curr) => acc + (curr.confidence || 0), 0);
        const avgConfidence = totalTopics > 0 ? (totalConfidence / totalTopics).toFixed(1) : 0;

        // Count Mastery (Confidence 4 or 5)
        const masteredTopics = revisionData.filter(t => t.confidence >= 4).length;
        const masteryRate = totalTopics > 0 ? Math.round((masteredTopics / totalTopics) * 100) : 0;

        // --- Weekly Schedule Stats ---
        // Calculate hours per category
        const scheduleDistribution = weeklySchedule.reduce((acc, curr) => {
            const type = curr.type || 'Study';
            acc[type] = (acc[type] || 0) + 1;
            return acc;
        }, {});

        const totalScheduledHours = weeklySchedule.length;

        // Find top category
        let topCategory = 'None';
        let maxCount = 0;
        Object.entries(scheduleDistribution).forEach(([cat, count]) => {
            if (count > maxCount) {
                maxCount = count;
                topCategory = cat;
            }
        });

        return {
            totalNotes,
            dailyNotes,
            pinnedNotes,
            totalTopics,
            avgConfidence,
            masteryRate,
            scheduleDistribution,
            totalScheduledHours,
            topCategory
        };
    }, [timetableData, revisionData, weeklySchedule]);

    // Helper for circular progress
    const CircleProgress = ({ percentage, color, size = 60, strokeWidth = 6 }) => {
        const radius = (size - strokeWidth) / 2;
        const circumference = radius * 2 * Math.PI;
        const offset = circumference - (percentage / 100) * circumference;

        return (
            <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="#e2e8f0"
                    strokeWidth={strokeWidth}
                    fill="none"
                />
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke={color}
                    strokeWidth={strokeWidth}
                    fill="none"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 1s ease' }}
                />
                <text
                    x="50%"
                    y="50%"
                    dy="0.3em"
                    textAnchor="middle"
                    fill={color}
                    fontSize={size * 0.25}
                    fontWeight="bold"
                    transform="rotate(90 30 30)" // Cancel parent rotation for text
                    style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                >
                    {percentage}%
                </text>
            </svg>
        );
    };

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem', paddingBottom: '4rem' }}>

            {/* --- Header & Productivity Pulse --- */}
            <header style={{
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                borderRadius: '24px',
                padding: '2.5rem',
                color: 'white',
                boxShadow: '0 20px 40px -10px rgba(99, 102, 241, 0.4)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '2rem'
            }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: 800, margin: 0, letterSpacing: '-0.5px' }}>
                        Productivity Pulse
                    </h1>
                    <p style={{ opacity: 0.9, marginTop: '0.5rem', fontSize: '1.1rem' }}>
                        You're mastering <strong>{stats.masteryRate}%</strong> of your revision topics. Keep it up!
                    </p>
                </div>

                <div className="stats-container" style={{ display: 'flex', gap: '2rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <span style={{ fontSize: '2.5rem', fontWeight: 700 }}>{stats.totalNotes}</span>
                        <span style={{ fontSize: '0.85rem', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '1px' }}>Active Notes</span>
                    </div>
                    <div style={{ width: '1px', background: 'rgba(255,255,255,0.2)' }}></div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <span style={{ fontSize: '2.5rem', fontWeight: 700 }}>{stats.avgConfidence}</span>
                        <span style={{ fontSize: '0.85rem', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '1px' }}>Avg Confidence</span>
                    </div>
                </div>
            </header>

            <div className="dashboard-grid">

                {/* --- Weekly Breakdown Chart --- */}
                <div className="card glass-panel span-2">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 className="card-title"><Clock size={20} className="icon" /> Weekly Focus Distribution</h3>
                        <span className="badge">{stats.totalScheduledHours} Hours Planned</span>
                    </div>

                    {stats.totalScheduledHours === 0 ? (
                        <div className="empty-state">No schedule data yet. Head to "Weekly Plan" to build your week!</div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {['Deep Work', 'Study', 'Revision', 'Leisure', 'Health', 'Break'].map(cat => {
                                const count = stats.scheduleDistribution[cat] || 0;
                                if (count === 0) return null;
                                const pct = Math.round((count / stats.totalScheduledHours) * 100);
                                const colorMap = {
                                    'Deep Work': '#3b82f6',
                                    'Study': '#22c55e',
                                    'Revision': '#eab308',
                                    'Leisure': '#8b5cf6',
                                    'Health': '#ec4899',
                                    'Break': '#9ca3af'
                                };
                                const color = colorMap[cat] || '#cbd5e1';

                                return (
                                    <div key={cat}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.25rem', fontWeight: 500 }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: color }}></span>
                                                {cat}
                                            </span>
                                            <span>{count} hrs ({pct}%)</span>
                                        </div>
                                        <div style={{ width: '100%', height: '8px', backgroundColor: '#f1f5f9', borderRadius: '4px', overflow: 'hidden' }}>
                                            <div style={{ width: `${pct}%`, height: '100%', backgroundColor: color, borderRadius: '4px', transition: 'width 0.5s ease' }} />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* --- Revision Mastery --- */}
                <div className="card glass-panel">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 className="card-title"><Award size={20} className="icon" /> Topic Mastery</h3>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem 0' }}>
                        <div style={{ position: 'relative', width: '140px', height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div style={{
                                position: 'absolute', inset: 0, borderRadius: '50%',
                                border: '10px solid #f1f5f9'
                            }} />
                            <svg width="140" height="140" style={{ transform: 'rotate(-90deg)', position: 'absolute' }}>
                                <circle
                                    cx="70" cy="70" r="65"
                                    stroke="var(--primary)" strokeWidth="10" fill="none"
                                    strokeDasharray={408}
                                    strokeDashoffset={408 - (408 * stats.masteryRate) / 100}
                                    strokeLinecap="round"
                                />
                            </svg>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>{stats.masteryRate}%</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Mastered</div>
                            </div>
                        </div>
                    </div>

                    <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        You have strong confidence (4★+) in <strong>{stats.masteryRate}%</strong> of your {stats.totalTopics} topics.
                    </div>
                </div>

                {/* --- Quick Sticky Stats --- */}
                <div className="card glass-panel span-3">
                    <h3 className="card-title" style={{ marginBottom: '1rem' }}><Zap size={20} className="icon" /> Quick Stats</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
                        <div className="mini-stat">
                            <span className="label">Daily Notes</span>
                            <span className="value">{stats.dailyNotes}</span>
                        </div>
                        <div className="mini-stat">
                            <span className="label">Pinned Items</span>
                            <span className="value">{stats.pinnedNotes}</span>
                        </div>
                        <div className="mini-stat">
                            <span className="label">Avg Confidence</span>
                            <span className="value">{stats.avgConfidence}</span>
                        </div>
                        <div className="mini-stat">
                            <span className="label">Main Focus</span>
                            <span className="value" style={{ fontSize: '1.2rem' }}>{stats.topCategory}</span>
                        </div>
                    </div>
                </div>

            </div>

            <style>{`
                .glass-panel {
                    background: rgba(255, 255, 255, 0.8);
                    backdrop-filter: blur(12px);
                    border: 1px solid rgba(255,255,255,0.6);
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
                }
                .card {
                    padding: 1.5rem;
                    border-radius: 20px;
                }
                .card-title {
                    margin: 0;
                    font-size: 1.1rem;
                    font-weight: 700;
                    color: #1e293b;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }
                .icon { color: var(--primary); }
                .badge {
                    background: #f1f5f9;
                    color: #64748b;
                    padding: 0.25rem 0.75rem;
                    border-radius: 20px;
                    font-size: 0.8rem;
                    font-weight: 600;
                }
                .dashboard-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 1.5rem;
                }
                .span-2 { grid-column: span 2; }
                .span-3 { grid-column: span 3; }
                .empty-state {
                    text-align: center;
                    padding: 3rem;
                    color: #94a3b8;
                    font-style: italic;
                }
                .mini-stat {
                    background: #f8fafc;
                    padding: 1rem;
                    border-radius: 12px;
                    text-align: center;
                    display: flex;
                    flex-direction: column;
                    gap: 0.25rem;
                }
                .mini-stat .label {
                    font-size: 0.8rem;
                    color: #64748b;
                    text-transform: uppercase;
                    font-weight: 600;
                    letter-spacing: 0.5px;
                }
                .mini-stat .value {
                    font-size: 1.5rem;
                    font-weight: 700;
                    color: #334155;
                }

                @media (max-width: 900px) {
                    .dashboard-grid {
                        grid-template-columns: 1fr;
                    }
                    .span-2, .span-3 {
                        grid-column: auto !important;
                    }
                }

                @media (max-width: 600px) {
                    header {
                        padding: 1.5rem !important;
                        align-items: center !important; 
                        text-align: center;
                    }
                    header h1 {
                        font-size: 1.75rem !important;
                    }
                    header .stats-container {
                        width: 100%;
                        justify-content: center;
                        gap: 2rem !important;
                        margin-top: 1rem;
                    }
                    /* Hide the vertical divider on mobile if centered */
                    header .stats-container > div[style*="width: '1px'"] {
                        display: none;
                    }
                    .mini-stat .value {
                        font-size: 1.25rem !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default Reports;
