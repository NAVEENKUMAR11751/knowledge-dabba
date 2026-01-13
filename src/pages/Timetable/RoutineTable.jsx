import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Plus, Trash2, GripVertical, Edit2, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const RoutineTable = () => {
    const { routineData, updateRoutineItem, addRoutineItem, deleteRoutineItem } = useApp();
    const [editingId, setEditingId] = useState(null);

    const getTypeColor = (type) => {
        switch (type) {
            case 'Study': return '#e0f2fe'; // Blue
            case 'Revision': return '#ffedd5'; // Orange
            case 'Health': return '#dcfce7'; // Green
            case 'Break': return '#f1f5f9'; // Grey
            default: return '#f1f5f9';
        }
    };

    const getTextColor = (type) => {
        switch (type) {
            case 'Study': return '#0369a1';
            case 'Revision': return '#c2410c';
            case 'Health': return '#15803d';
            case 'Break': return '#475569';
            default: return '#475569';
        }
    };

    const handleEditClick = (id) => {
        setEditingId(id);
    };

    const handleSaveClick = () => {
        setEditingId(null);
    };

    // Sort routine data by time
    const sortedRoutineData = [...routineData].sort((a, b) => {
        const getTimeValue = (timeStr) => {
            if (!timeStr) return 0;
            // Extract "HH:MM" start time
            const startTime = timeStr.split('-')[0].trim();
            const [hours, minutes] = startTime.split(':').map(Number);
            return (hours || 0) * 60 + (minutes || 0);
        };
        return getTimeValue(a.time) - getTimeValue(b.time);
    });

    return (
        <div className="card" style={{ padding: 0, overflow: 'hidden', border: '1px solid var(--border-color)' }}>
            <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--table-header-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)' }}>Daily Standard Routine</h3>
                <button onClick={addRoutineItem} className="btn primary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}>
                    <Plus size={14} /> Add Slot
                </button>
            </div>
            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', minWidth: '600px', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                    <thead>
                        <tr style={{ backgroundColor: 'var(--table-header-bg)', borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                            <th style={{ padding: '0.75rem 1rem', width: '5%' }}></th>
                            <th style={{ padding: '0.75rem 1rem', width: '20%', color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Time Slot</th>
                            <th style={{ padding: '0.75rem 1rem', width: '15%', color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Type</th>
                            <th style={{ padding: '0.75rem 1rem', width: '50%', color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Activity</th>
                            <th style={{ padding: '0.75rem 1rem', width: '10%' }}></th>
                        </tr>
                    </thead>
                    <tbody>
                        <AnimatePresence>
                            {sortedRoutineData.map((item, index) => {
                                const isEditing = editingId === item.id;

                                return (
                                    <motion.tr
                                        key={item.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        transition={{ duration: 0.2, delay: index * 0.05 }}
                                        style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--card-bg)' }}
                                        className="routine-row"
                                    >
                                        <td style={{ padding: '0.5rem', textAlign: 'center', color: 'var(--text-muted)', cursor: 'grab' }}>
                                            <GripVertical size={16} />
                                        </td>
                                        <td style={{ padding: '0.5rem 1rem' }}>
                                            {isEditing ? (
                                                <input
                                                    type="text"
                                                    value={item.time}
                                                    onChange={(e) => updateRoutineItem(item.id, 'time', e.target.value)}
                                                    className="editable-input"
                                                    style={{ width: '100%', fontWeight: 500, color: 'var(--text-main)' }}
                                                    placeholder="00:00 - 00:00"
                                                />
                                            ) : (
                                                <span style={{ fontWeight: 500, color: 'var(--text-main)', padding: '4px 8px' }}>{item.time}</span>
                                            )}
                                        </td>
                                        <td style={{ padding: '0.5rem 1rem' }}>
                                            {isEditing ? (
                                                <select
                                                    value={item.type}
                                                    onChange={(e) => updateRoutineItem(item.id, 'type', e.target.value)}
                                                    style={{
                                                        backgroundColor: getTypeColor(item.type),
                                                        color: getTextColor(item.type),
                                                        border: 'none',
                                                        padding: '2px 8px',
                                                        borderRadius: '3px',
                                                        fontWeight: 700,
                                                        fontSize: '0.75rem',
                                                        textTransform: 'uppercase',
                                                        cursor: 'pointer',
                                                        outline: 'none',
                                                        width: 'auto'
                                                    }}
                                                >
                                                    <option value="Study">Study</option>
                                                    <option value="Revision">Revision</option>
                                                    <option value="Health">Health</option>
                                                    <option value="Break">Break</option>
                                                    <option value="Other">Other</option>
                                                </select>
                                            ) : (
                                                <span style={{
                                                    backgroundColor: getTypeColor(item.type),
                                                    color: getTextColor(item.type),
                                                    padding: '2px 8px',
                                                    borderRadius: '3px',
                                                    fontWeight: 700,
                                                    fontSize: '0.75rem',
                                                    display: 'inline-block',
                                                    textTransform: 'uppercase'
                                                }}>
                                                    {item.type}
                                                </span>
                                            )}
                                        </td>
                                        <td style={{ padding: '0.5rem 1rem' }}>
                                            {isEditing ? (
                                                <input
                                                    type="text"
                                                    value={item.activity}
                                                    onChange={(e) => updateRoutineItem(item.id, 'activity', e.target.value)}
                                                    className="editable-input"
                                                    style={{ width: '100%', color: 'var(--text-main)' }}
                                                    autoFocus
                                                />
                                            ) : (
                                                <span style={{ color: 'var(--text-main)', padding: '4px 8px', display: 'block' }}>{item.activity}</span>
                                            )}
                                        </td>
                                        <td style={{ padding: '0.5rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            {isEditing ? (
                                                <button onClick={handleSaveClick} style={{ color: 'var(--success)', cursor: 'pointer', padding: '4px' }} title="Done">
                                                    <Check size={16} />
                                                </button>
                                            ) : (
                                                <button onClick={() => handleEditClick(item.id)} style={{ color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }} title="Edit">
                                                    <Edit2 size={16} />
                                                </button>
                                            )}

                                            <button onClick={() => deleteRoutineItem(item.id)} style={{ color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }} className="delete-btn" title="Delete">
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </motion.tr>
                                );
                            })}
                        </AnimatePresence>
                    </tbody>
                </table>
            </div>
            <style>{`
        .editable-input {
            border: 1px solid var(--primary);
            background: var(--bg-surface);
            font-size: 0.9rem;
            padding: 4px 8px;
            border-radius: 4px;
            transition: all 0.2s;
        }
        .routine-row:hover {
            background-color: var(--item-hover-bg) !important;
        }
        .delete-btn:hover {
            color: var(--danger) !important;
        }

        @media (max-width: 768px) {
            table, thead, tbody, th, td, tr { 
                display: block; 
            }
            
            table {
                min-width: 0 !important;
                width: 100% !important;
            }

            thead tr { 
                position: absolute;
                top: -9999px;
                left: -9999px;
            }

            tr { 
                border: 1px solid var(--border-color);
                border-radius: 12px;
                margin-bottom: 1rem;
                padding: 1rem;
                background: var(--bg-surface);
                box-shadow: 0 4px 6px rgba(0,0,0,0.02);
            }

            td { 
                border: none;
                border-bottom: 1px solid var(--border-color); 
                position: relative;
                padding: 0.75rem 0 !important;
                display: flex !important;
                align-items: center;
                justify-content: space-between;
                text-align: right;
                min-height: 40px;
                width: 100% !important;
            }

            td:last-child {
                border-bottom: none;
                justify-content: flex-end;
            }

            /* Hide the drag handle on mobile if irrelevant, or keep it */
            td:nth-of-type(1) { display: none !important; } 

            /* Labels */
            td:nth-of-type(2):before { content: "Time Slot"; font-weight: 600; color: var(--text-secondary); }
            td:nth-of-type(3):before { content: "Type"; font-weight: 600; color: var(--text-secondary); }
            td:nth-of-type(4):before { content: "Activity"; font-weight: 600; color: var(--text-secondary); }
            
            td input, td select {
                width: auto !important;
                max-width: 60%;
                text-align: right;
            }
        }
      `}</style>
        </div>
    );
};

export default RoutineTable;
