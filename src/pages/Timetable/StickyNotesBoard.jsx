import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Plus, Pin } from 'lucide-react';
import StickyNote from './StickyNote';

const StickyNotesBoard = () => {
    const { timetableData, addTask, updateTask, deleteTask } = useApp();

    // Microsoft Style: No Date Navigation, just a board of notes.
    // We default new notes to today for backend consistency, but show all notes.

    // Format YYYY-MM-DD local for data saving
    const formatDateForStorage = (date) => {
        const offset = date.getTimezoneOffset();
        const localDate = new Date(date.getTime() - (offset * 60 * 1000));
        return localDate.toISOString().split('T')[0];
    };
    const todayKey = formatDateForStorage(new Date());

    const monthlyNotes = timetableData.filter(t => t.type === 'monthly');
    // Show ALL non-monthly notes (ignore date filtering)
    const dailyNotes = timetableData.filter(t => t.type !== 'monthly');

    const handleAddNote = (type) => {
        const color = type === 'monthly' ? '#fce7f3' : '#fff2ab';
        addTask({
            title: "",
            date: todayKey, // Save as today, but visible forever
            color,
            type
        });
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', animation: 'fadeIn 0.5s ease' }}>

            {/* --- Header / Controls --- */}
            <div className="card" style={{
                padding: '1rem 2rem',
                display: 'flex',
                justifyContent: 'flex-end', // Align buttons to right
                alignItems: 'center',
                background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.6))',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.5)',
                boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
                borderRadius: '16px'
            }}>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                        onClick={() => handleAddNote('monthly')}
                        className="btn"
                        style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', color: '#d946ef' }}
                    >
                        <Pin size={16} style={{ marginRight: '0.5rem' }} /> Important Note
                    </button>
                    <button
                        onClick={() => handleAddNote('daily')}
                        className="btn primary"
                        style={{ boxShadow: '0 4px 14px 0 rgba(0,118,255,0.39)' }}
                    >
                        <Plus size={18} style={{ marginRight: '0.5rem' }} /> New Note
                    </button>
                </div>
            </div>

            {/* --- Important Section --- */}
            {monthlyNotes.length > 0 && (
                <div style={{
                    padding: '1.5rem',
                    borderRadius: '16px',
                    background: 'rgba(255, 255, 255, 0.3)',
                    border: '1px dashed rgba(0,0,0,0.1)'
                }}>
                    <h3 style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px', color: '#6b7280', marginBottom: '1rem', display: 'flex', items: 'center', gap: '0.5rem' }}>
                        <Pin size={14} /> Important Notes
                    </h3>
                    <div className="notes-grid" style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                        gap: '1.5rem',
                        justifyItems: 'center'
                    }}>
                        {monthlyNotes.map(note => (
                            <StickyNote
                                key={note.id}
                                {...note}
                                initialTitle={note.title}
                                initialBody={note.body}
                                initialColor={note.color}
                                onSave={(id, { title, body, color }) => updateTask(id, { title, body, color })}
                                onDelete={deleteTask}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* --- Daily Section --- */}
            <div style={{ minHeight: '400px' }}>

                {dailyNotes.length === 0 ? (
                    <div style={{
                        height: '300px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        opacity: 0.5,
                        border: '2px dashed var(--border-color)',
                        borderRadius: '16px'
                    }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📝</div>
                        <p>Empty Canvas</p>
                        <button onClick={() => handleAddNote('daily')} style={{ color: 'var(--primary)', fontWeight: 'bold', background: 'none', border: 'none', cursor: 'pointer', marginTop: '0.5rem' }}>Start a note</button>
                    </div>
                ) : (
                    <div className="notes-grid" style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                        gap: '1.5rem',
                        justifyItems: 'center'
                    }}>
                        {dailyNotes.map(note => (
                            <StickyNote
                                key={note.id}
                                {...note}
                                initialTitle={note.title}
                                initialBody={note.body}
                                initialColor={note.color}
                                onSave={(id, { title, body, color }) => updateTask(id, { title, body, color })}
                                onDelete={deleteTask}
                            />
                        ))}
                    </div>
                )}
            </div>

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                
                @media (max-width: 600px) {
                    .card {
                        flex-direction: column;
                        gap: 1rem;
                        text-align: center;
                    }
                    .btn {
                        width: 100%;
                        justify-content: center;
                    }
                    .notes-grid {
                        grid-template-columns: 1fr; /* Stack on very small screens */
                    }
                }
            `}</style>
        </div>
    );
};

export default StickyNotesBoard;
