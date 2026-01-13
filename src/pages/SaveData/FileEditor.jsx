import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { Save, Edit2, ArrowLeft } from 'lucide-react';

const FileEditor = ({ file, onBack }) => {
    const { updateFileContent } = useApp();
    const [content, setContent] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const textareaRef = useRef(null);

    useEffect(() => {
        if (file) {
            setContent(file.content || '');
            setIsEditing(false); // Reset edit mode on file change
        }
    }, [file]);

    useEffect(() => {
        if (isEditing && textareaRef.current) {
            textareaRef.current.focus();
        }
    }, [isEditing]);

    const handleChange = (e) => {
        setContent(e.target.value);
    };

    const handleSave = () => {
        if (file) {
            setIsSaving(true);
            updateFileContent(file.id, content);
            setTimeout(() => setIsSaving(false), 500);
            setIsEditing(false);
        }
    };

    const toggleEdit = () => {
        setIsEditing(true);
    };

    const handleBlur = () => {
        if (file && file.content !== content) {
            updateFileContent(file.id, content);
        }
    }

    if (!file) {
        return (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
                <div style={{ textAlign: 'center' }}>
                    <p>Select a file to view or edit content</p>
                </div>
            </div>
        );
    }

    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--card-bg)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    {onBack && (
                        <button onClick={onBack} className="btn secondary" style={{ padding: '0.5rem', marginRight: '0.5rem' }}>
                            <ArrowLeft size={18} />
                        </button>
                    )}
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>{file.name}</h2>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {!isEditing && (
                        <button className="btn secondary" onClick={toggleEdit} title="Edit Content">
                            <Edit2 size={16} /> Edit
                        </button>
                    )}
                    <button className="btn primary" onClick={handleSave} disabled={!isEditing && !isSaving}>
                        <Save size={16} />
                        {isSaving ? 'Saved' : 'Save'}
                    </button>
                </div>
            </div>
            <textarea
                ref={textareaRef}
                value={content}
                onChange={handleChange}
                onBlur={handleBlur}
                readOnly={!isEditing}
                style={{
                    flex: 1,
                    width: '100%',
                    border: 'none',
                    resize: 'none',
                    padding: '2rem',
                    fontSize: '1rem',
                    lineHeight: '1.6',
                    marginTop: '0',
                    backgroundColor: 'var(--bg-surface)', // Matches card body
                    color: 'var(--text-main)',
                    outline: 'none',
                    fontFamily: 'monospace',
                    cursor: isEditing ? 'text' : 'default'
                }}
                placeholder="Start typing..."
            />
        </div>
    );
};

export default FileEditor;
