import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Plus, Check, Star, Edit2, Trash2 } from 'lucide-react';
import StarBorder from '../../components/StarBorder';

import Modal from '../../components/Modal';

const Revision = () => {
    const { revisionData, addRevisionTopic, updateRevisionStatus, updateConfidence, updateRevisionTopic, deleteRevisionTopic } = useApp();
    const [editingId, setEditingId] = useState(null);
    const [modal, setModal] = useState({ isOpen: false, subject: '', topic: '' });

    const handleAddClick = () => {
        setModal({ isOpen: true, subject: '', topic: '' });
    };

    const handleModalConfirm = () => {
        if (!modal.subject || !modal.topic) return;
        addRevisionTopic(modal.subject, modal.topic);
        setModal({ ...modal, isOpen: false });
    };

    const RevisionStage = ({ topic, stage, label }) => {
        const isDone = topic.history[stage];
        return (
            <td style={{ textAlign: 'center', minWidth: '60px' }}>
                <button
                    onClick={() => updateRevisionStatus(topic.id, stage, !isDone)}
                    style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '4px',
                        border: isDone ? 'none' : '1px solid var(--border-color)',
                        backgroundColor: isDone ? 'var(--success)' : 'transparent',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        margin: '0 auto'
                    }}
                    title={`Mark ${label} revision as done`}
                >
                    {isDone && <Check size={16} />}
                </button>
            </td>
        );
    };

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Revision Tracker</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Spaced Repetition System (1, 2, 4, 7, 15 days)</p>
                </div>
                <StarBorder onClick={handleAddClick} color="var(--primary)" speed="4s">
                    <Plus size={18} /> Add Topic
                </StarBorder>
            </div>

            <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', minWidth: '800px', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ backgroundColor: 'var(--table-header-bg)', borderBottom: '1px solid var(--border-color)' }}>
                                <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Subject</th>
                                <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Topic</th>
                                <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-secondary)', textAlign: 'center' }}>D1</th>
                                <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-secondary)', textAlign: 'center' }}>D2</th>
                                <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-secondary)', textAlign: 'center' }}>D4</th>
                                <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-secondary)', textAlign: 'center' }}>D7</th>
                                <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-secondary)', textAlign: 'center' }}>D15</th>
                                <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Confidence</th>
                                <th style={{ padding: '1rem', width: '80px' }}></th>
                            </tr>
                        </thead>
                        <tbody>
                            {revisionData.length === 0 ? (
                                <tr>
                                    <td colSpan="9" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                        No revision topics yet. Add one to start tracking!
                                    </td>
                                </tr>
                            ) : (
                                revisionData.map(topic => {
                                    const isEditing = editingId === topic.id;
                                    return (
                                        <tr key={topic.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                            <td style={{ padding: '1rem', fontWeight: 500 }}>
                                                {isEditing ? (
                                                    <input
                                                        type="text"
                                                        value={topic.subject}
                                                        onChange={(e) => updateRevisionTopic(topic.id, 'subject', e.target.value)}
                                                        className="editable-input"
                                                        style={{ width: '100px', fontWeight: 500 }}
                                                    />
                                                ) : (
                                                    <span style={{ padding: '0.25rem 0.5rem', backgroundColor: 'var(--badge-bg)', color: 'var(--badge-text)', borderRadius: '4px', fontSize: '0.8rem' }}>
                                                        {topic.subject}
                                                    </span>
                                                )}
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                {isEditing ? (
                                                    <input
                                                        type="text"
                                                        value={topic.topic}
                                                        onChange={(e) => updateRevisionTopic(topic.id, 'topic', e.target.value)}
                                                        className="editable-input"
                                                        style={{ width: '100%' }}
                                                    />
                                                ) : (
                                                    topic.topic
                                                )}
                                            </td>
                                            <RevisionStage topic={topic} stage="d1" label="Day 1" />
                                            <RevisionStage topic={topic} stage="d2" label="Day 2" />
                                            <RevisionStage topic={topic} stage="d4" label="Day 4" />
                                            <RevisionStage topic={topic} stage="d7" label="Day 7" />
                                            <RevisionStage topic={topic} stage="d15" label="Day 15" />
                                            <td style={{ padding: '1rem' }}>
                                                <div style={{ display: 'flex', gap: '2px' }}>
                                                    {[1, 2, 3, 4, 5].map(star => (
                                                        <button
                                                            key={star}
                                                            onClick={() => updateConfidence(topic.id, star)}
                                                            style={{ color: star <= topic.confidence ? '#fbbf24' : '#e2e8f0', padding: 0 }}
                                                        >
                                                            <Star size={16} fill={star <= topic.confidence ? "currentColor" : "none"} />
                                                        </button>
                                                    ))}
                                                </div>
                                            </td>
                                            <td style={{ padding: '1rem', display: 'flex', gap: '4px', alignItems: 'center' }}>
                                                {isEditing ? (
                                                    <button onClick={() => setEditingId(null)} style={{ color: 'var(--success)', cursor: 'pointer', padding: '4px' }} title="Done">
                                                        <Check size={16} />
                                                    </button>
                                                ) : (
                                                    <button onClick={() => setEditingId(topic.id)} style={{ color: '#64748b', cursor: 'pointer', padding: '4px' }} title="Edit">
                                                        <Edit2 size={16} />
                                                    </button>
                                                )}
                                                <button onClick={() => deleteRevisionTopic(topic.id)} style={{ color: '#cbd5e1', cursor: 'pointer', padding: '4px' }} className="delete-btn" title="Delete">
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                    <style>{`
                        .editable-input {
                            border: 1px solid var(--primary);
                            background: var(--bg-surface);
                            color: var(--text-main);
                            font-size: 0.9rem;
                            padding: 4px 8px;
                            border-radius: 4px;
                            transition: all 0.2s;
                        }
                        .delete-btn:hover {
                            color: var(--danger) !important;
                        }

                        @media (max-width: 768px) {
                            /* Force table to not be like tables anymore */
                            table, thead, tbody, th, td, tr { 
                                display: block; 
                            }
                            
                            table {
                                min-width: 0 !important;
                                width: 100% !important;
                            }
                            
                            /* Hide table headers (but not display: none;, for accessibility) */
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
                                /* Behave like a "row" */
                                border: none;
                                border-bottom: 1px solid var(--border-color); 
                                position: relative;
                                padding: 0.75rem 0 !important;
                                padding-left: 0 !important; /* Remove the 50% left padding */
                                display: flex !important; /* Force Flex */
                                align-items: center;
                                justify-content: space-between; /* Label Left, Value Right */
                                text-align: right !important; /* Reset text align */
                                min-height: 40px;
                                min-width: 100% !important; /* Override inline min-width */
                                width: 100% !important;
                            }
                            
                            td:last-child {
                                border-bottom: 0;
                                justify-content: flex-end;
                            }

                            /* Labeling with pseudo-elements */
                            td:before {
                                font-weight: 600;
                                color: var(--text-secondary);
                                margin-right: 1rem;
                                text-align: left;
                                flex-shrink: 0;
                            }

                            td:nth-of-type(1):before { content: "Subject"; }
                            td:nth-of-type(2):before { content: "Topic"; }
                            td:nth-of-type(3):before { content: "Day 1"; }
                            td:nth-of-type(4):before { content: "Day 2"; }
                            td:nth-of-type(5):before { content: "Day 4"; }
                            td:nth-of-type(6):before { content: "Day 7"; }
                            td:nth-of-type(7):before { content: "Day 15"; }
                            td:nth-of-type(8):before { content: "Confidence"; }
                            
                            /* Adjustments specifically for the visual content */
                            td input { 
                                width: auto !important; /* Don't force full width, let them sit on right */
                                text-align: right;
                                max-width: 60%;
                            }
                        }
                    `}</style>
                </div>
            </div>

            <Modal
                isOpen={modal.isOpen}
                onClose={() => setModal({ ...modal, isOpen: false })}
                title="Add New Topic"
                footer={
                    <>
                        <button
                            className="btn secondary"
                            onClick={() => setModal({ ...modal, isOpen: false })}
                        >
                            Cancel
                        </button>
                        <button
                            className="btn primary"
                            onClick={handleModalConfirm}
                        >
                            Create
                        </button>
                    </>
                }
            >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <label style={{ fontSize: '0.9rem', fontWeight: 500 }}>Subject</label>
                        <input
                            autoFocus
                            type="text"
                            value={modal.subject}
                            onChange={(e) => setModal({ ...modal, subject: e.target.value })}
                            className="editable-input"
                            style={{ width: '100%', background: 'var(--bg-card)' }}
                            placeholder="e.g., React, Biology"
                        />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <label style={{ fontSize: '0.9rem', fontWeight: 500 }}>Topic Name</label>
                        <input
                            type="text"
                            value={modal.topic}
                            onChange={(e) => setModal({ ...modal, topic: e.target.value })}
                            onKeyDown={(e) => e.key === 'Enter' && handleModalConfirm()}
                            className="editable-input"
                            style={{ width: '100%', background: 'var(--bg-card)' }}
                            placeholder="e.g., UseEffect Hook"
                        />
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default Revision;
