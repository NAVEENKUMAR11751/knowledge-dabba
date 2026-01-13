import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { MoreHorizontal, X, Check, Trash2, Plus } from 'lucide-react';

const ITEM_TYPES = [
    { id: 'Deep Work', color: '#bfdbfe', label: 'Deep Work' }, // Blue
    { id: 'Study', color: '#caffb9', label: 'Study' }, // Green
    { id: 'Revision', color: '#fef08a', label: 'Revision' }, // Yellow
    { id: 'Health', color: '#fbcff3', label: 'Health & Fitness' }, // Pink
    { id: 'Leisure', color: '#ddd6fe', label: 'Leisure' }, // Purple
    { id: 'Break', color: '#f3f4f6', label: 'Break' }, // Gray
];

const WeeklyTable = () => {
    const {
        weeklySchedule, updateWeeklySchedule,
        weeklyTimeLabels, updateTimeLabel,
        weeklyRows, addWeeklyRow, deleteWeeklyRow
    } = useApp();

    const [editingCell, setEditingCell] = useState(null); // { day, hour, rect }
    const popoverRef = useRef(null);
    const scrollContainerRef = useRef(null);

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    const getScheduleItem = (day, rowId) => {
        return weeklySchedule.find(item => item.day === day && item.hour === rowId) || {};
    };

    const getTypeColor = (typeId) => {
        const type = ITEM_TYPES.find(t => t.id === typeId);
        return type ? type.color : '#ffffff';
    };

    const handleCellClick = (day, hour, e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setEditingCell({ day, hour, rect, ...getScheduleItem(day, hour) });
    };

    const handleSave = (val, type) => {
        if (editingCell) {
            updateWeeklySchedule(editingCell.day, editingCell.hour, val, type);
            setEditingCell(null);
        }
    };

    // Close popover when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (popoverRef.current && !popoverRef.current.contains(event.target)) {
                setEditingCell(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Auto-scroll to bottom when adding new row
    useEffect(() => {
        if (scrollContainerRef.current && weeklyRows && weeklyRows.length > 0) {
            const lastRow = weeklyRows[weeklyRows.length - 1];
            if (lastRow.label === '') {
                scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
            }
        }
    }, [weeklyRows?.length]);

    const activeRows = weeklyRows || [];

    return (
        <div style={{ position: 'relative', height: 'calc(100vh - 180px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

            {/* --- Main Grid Container --- */}
            <div
                ref={scrollContainerRef}
                className="daily-grid-container"
                style={{
                    flex: 1,
                    overflow: 'auto',
                    backgroundColor: 'rgba(255,255,255,0.7)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: '24px',
                    border: '1px solid #fff',
                    boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.05)',
                    display: 'grid',
                    gridTemplateColumns: '80px repeat(7, minmax(140px, 1fr))',
                    gridAutoRows: 'min-content',
                    paddingBottom: '60px'
                }}
            >

                {/* --- Header Row --- */}
                <div style={{ position: 'sticky', top: 0, zIndex: 10, background: '#f9fafb', borderBottom: '1px solid #e5e7eb', gridColumn: '1 / -1', display: 'grid', gridTemplateColumns: 'subgrid' }}>
                    <div style={{ padding: '1rem 0.5rem', fontWeight: 600, color: '#9ca3af', fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        TIME
                    </div>
                    {days.map(day => (
                        <div key={day} style={{
                            padding: '1rem',
                            textAlign: 'center',
                            fontWeight: 700,
                            color: '#374151',
                            letterSpacing: '1px',
                            borderLeft: '1px solid #f3f4f6'
                        }}>
                            {day}
                        </div>
                    ))}
                </div>

                {/* --- Grid Body --- */}
                {activeRows.map(row => {
                    const rowId = row.id;
                    const isLegacyHour = !isNaN(rowId);

                    // Label Logic: 
                    // 1. Check weeklyTimeLabels[rowId] (User custom override)
                    // 2. If legacy hour, generate default (e.g. 7am)
                    // 3. Fallback to row.label or "New Slot"
                    let displayLabel = weeklyTimeLabels[rowId];
                    if (!displayLabel) {
                        if (isLegacyHour) {
                            const h = parseInt(rowId);
                            displayLabel = `${h > 12 ? h - 12 : h}${h >= 12 ? 'pm' : 'am'}`;
                        } else {
                            displayLabel = row.label || "Time";
                        }
                    }

                    return (
                        <React.Fragment key={rowId}>
                            {/* Time Column (Editable + Delete Action) */}
                            <div
                                className="time-cell-group"
                                style={{
                                    padding: '0.5rem',
                                    color: '#9ca3af',
                                    fontSize: '0.75rem',
                                    fontWeight: 600,
                                    textAlign: 'right',
                                    borderBottom: '1px solid #f3f4f6',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    position: 'relative',
                                    cursor: 'pointer'
                                }}
                            >
                                <span
                                    onClick={(e) => {
                                        const rect = e.currentTarget.getBoundingClientRect();
                                        setEditingCell({ isTimeLabel: true, hour: rowId, rect, label: displayLabel });
                                    }}
                                    className="time-label"
                                >
                                    {displayLabel}
                                </span>

                                {/* Delete Button (Visible on Hover) */}
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (window.confirm('Delete this row?')) deleteWeeklyRow(rowId);
                                    }}
                                    className="delete-row-btn"
                                    style={{
                                        position: 'absolute', left: '4px', top: '50%', transform: 'translateY(-50%)',
                                        background: '#fee2e2', border: 'none', borderRadius: '4px', padding: '4px',
                                        cursor: 'pointer', color: '#ef4444', display: 'none'
                                    }}
                                    title="Delete Row"
                                >
                                    <Trash2 size={12} />
                                </button>
                            </div>

                            {/* Schedule Cells */}
                            {days.map(day => {
                                const item = getScheduleItem(day, rowId);
                                const bgColor = getTypeColor(item.type);

                                return (
                                    <div
                                        key={`${day}-${rowId}`}
                                        onClick={(e) => handleCellClick(day, rowId, e)}
                                        style={{
                                            borderLeft: '1px solid #f3f4f6',
                                            borderBottom: '1px solid #f3f4f6',
                                            backgroundColor: item.activity ? bgColor : 'transparent',
                                            padding: '0.5rem',
                                            fontSize: '0.9rem',
                                            color: '#374151',
                                            cursor: 'pointer',
                                            transition: 'background-color 0.2s',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justifyContent: 'center',
                                            minHeight: '60px',
                                        }}
                                        className="grid-cell"
                                    >
                                        <div style={{ fontWeight: 600, pointerEvents: 'none' }}>{item.activity}</div>
                                    </div>
                                );
                            })}
                        </React.Fragment>
                    );
                })}
            </div>

            {/* --- Add Row Button (Floating Bottom) --- */}
            <div style={{ position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)', zIndex: 20 }}>
                <button
                    onClick={addWeeklyRow}
                    style={{
                        backgroundColor: '#111827', color: '#fff', border: 'none', borderRadius: '30px',
                        padding: '0.75rem 1.5rem', fontSize: '0.9rem', fontWeight: 600,
                        display: 'flex', alignItems: 'center', gap: '0.5rem',
                        boxShadow: '0 10px 25px rgba(0,0,0,0.2)', cursor: 'pointer',
                        transition: 'transform 0.1s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'translateX(-50%) scale(1.05)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'translateX(-50%) scale(1)'}
                >
                    <Plus size={16} />
                    Add Row
                </button>
            </div>

            {/* --- Popover Editor --- */}
            {editingCell && (
                <div
                    ref={popoverRef}
                    style={{
                        position: 'fixed',
                        top: Math.min(window.innerHeight - 300, Math.max(20, editingCell.rect.top)),
                        left: Math.min(window.innerWidth - 320, editingCell.rect.right + 10),
                        width: '300px',
                        backgroundColor: '#fff',
                        borderRadius: '16px',
                        boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
                        zIndex: 1000,
                        padding: '1.5rem',
                        animation: 'popIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                        border: '1px solid rgba(0,0,0,0.05)'
                    }}
                >
                    <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h4 style={{ margin: 0, fontSize: '1rem', color: '#111827' }}>
                            {editingCell.isTimeLabel ? `Edit Time Label` : `Edit ${editingCell.day}`}
                        </h4>
                        <button onClick={() => setEditingCell(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}><X size={18} /></button>
                    </div>

                    {editingCell.isTimeLabel ? (
                        <>
                            <label style={{ display: 'block', fontSize: '0.85rem', color: '#6b7280', marginBottom: '0.5rem', fontWeight: 600 }}>Time Label</label>
                            <input
                                autoFocus
                                type="text"
                                defaultValue={editingCell.label}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        updateTimeLabel(editingCell.hour, e.currentTarget.value);
                                        setEditingCell(null);
                                    }
                                }}
                                placeholder="e.g. 9am or Breakfast"
                                style={{
                                    width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e5e7eb', marginBottom: '0.5rem',
                                    outlineColor: '#3b82f6', fontSize: '1rem'
                                }}
                            />
                            <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Press Enter to save</div>
                        </>
                    ) : (
                        <>
                            <label style={{ display: 'block', fontSize: '0.85rem', color: '#6b7280', marginBottom: '0.5rem', fontWeight: 600 }}>Activity</label>
                            <input
                                autoFocus
                                type="text"
                                defaultValue={editingCell.activity || ''}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleSave(e.currentTarget.value, editingCell.type || 'Study');
                                }}
                                placeholder="What needs to be done?"
                                style={{
                                    width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e5e7eb', marginBottom: '1.5rem',
                                    outlineColor: '#3b82f6', fontSize: '1rem'
                                }}
                                id="activity-input"
                            />

                            <label style={{ display: 'block', fontSize: '0.85rem', color: '#6b7280', marginBottom: '0.5rem', fontWeight: 600 }}>Category</label>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                                {ITEM_TYPES.map(type => (
                                    <button
                                        key={type.id}
                                        onClick={() => {
                                            const val = document.getElementById('activity-input').value;
                                            handleSave(val, type.id);
                                        }}
                                        style={{
                                            padding: '0.5rem',
                                            borderRadius: '8px',
                                            border: 'none',
                                            backgroundColor: type.color,
                                            color: '#374151',
                                            fontSize: '0.85rem',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            opacity: 0.9,
                                            transition: 'transform 0.1s'
                                        }}
                                        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.02)'}
                                        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                                    >
                                        {type.label}
                                        {(editingCell.type === type.id) && <Check size={14} style={{ marginLeft: '4px' }} />}
                                    </button>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            )}

            <style>{`
                @keyframes popIn {
                    from { opacity: 0; transform: scale(0.95); }
                    to { opacity: 1; transform: scale(1); }
                }
                .daily-grid-container::-webkit-scrollbar {
                    width: 8px;
                    height: 8px;
                }
                .daily-grid-container::-webkit-scrollbar-track {
                    background: transparent;
                }
                .daily-grid-container::-webkit-scrollbar-thumb {
                    background: rgba(0,0,0,0.1);
                    border-radius: 4px;
                }
                .grid-cell:hover {
                    background-color: rgba(0,0,0,0.02) !important;
                }
                .time-cell-group:hover .delete-row-btn {
                    display: block !important;
                }
                
                /* Mobile Responsiveness */
                @media (max-width: 768px) {
                    .daily-grid-container {
                        /* Force horizontal scroll on mobile */
                        display: grid;
                        grid-template-columns: 60px repeat(7, 120px) !important; 
                        overflow-x: auto !important;
                        scroll-snap-type: x mandatory;
                        padding-bottom: 80px !important; /* Space for FAB */
                    }
                    /* Sticky Time Column */
                    .daily-grid-container > div:nth-child(8n+1) {
                         position: sticky;
                         left: 0;
                         background: #fff;
                         z-index: 5;
                         border-right: 1px solid #f3f4f6;
                    }
                    /* Sticky Header - Time Cell */
                    .daily-grid-container > div:first-child > div:first-child {
                        position: sticky;
                        left: 0;
                        background: #f9fafb;
                        z-index: 20;
                    }
                }
            `}</style>
        </div >
    );
};

export default WeeklyTable;
