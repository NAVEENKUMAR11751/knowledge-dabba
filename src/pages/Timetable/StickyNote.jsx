import React, { useState, useEffect, useRef } from 'react';
import { X, Check } from 'lucide-react';

const StickyNote = ({ id, initialTitle, initialBody, initialColor = '#fff2ab', onSave, onDelete, type = 'daily' }) => {
    const [title, setTitle] = useState(initialTitle);
    const [body, setBody] = useState(initialBody);
    const [color, setColor] = useState(initialColor);
    const [isEditing, setIsEditing] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const textareaRef = useRef(null);

    // Sync state with props
    useEffect(() => { setTitle(initialTitle); }, [initialTitle]);
    useEffect(() => { setBody(initialBody); }, [initialBody]);
    useEffect(() => { setColor(initialColor); }, [initialColor]);

    // Microsoft Sticky Notes Palette
    const colors = [
        '#fff2ab', // Yellow
        '#caffb9', // Green
        '#fbcff3', // Pink
        '#dcd4f9', // Purple
        '#b7ffff', // Blue
        '#e0e0e0', // Gray
    ];

    const handleBlur = () => {
        setIsEditing(false);
        // Save if any change occurred
        if (title !== initialTitle || body !== initialBody || color !== initialColor) {
            onSave(id, { title, body, color });
        }
    };

    const handleColorChange = (newColor, e) => {
        e.stopPropagation();
        setColor(newColor);
        onSave(id, { title, body, color: newColor });
    };

    const isDarkColor = color === '#333333';

    return (
        <div
            className="sticky-note-container"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            style={{
                backgroundColor: color,
                width: '260px',
                height: '260px',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
                transform: isHovered ? 'translateY(-2px)' : 'none',
                transition: 'all 0.2s cubic-bezier(0.25, 0.8, 0.25, 1)',
                fontFamily: '"Segoe UI", "Roboto", "Helvetica Neue", sans-serif',
                boxShadow: isHovered
                    ? '0 12px 24px rgba(0,0,0,0.12)'
                    : '0 4px 8px rgba(0,0,0,0.08)'
            }}
        >
            {/* Header / Toolbar - Always visible but transparent unless hovered */}
            <div style={{
                height: '32px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0 0.5rem',
                backgroundColor: 'rgba(0,0,0,0.05)', // Subtle header distinction
                transition: 'background-color 0.2s',
                opacity: isHovered || isEditing ? 1 : 0.6,
            }}>
                {/* Plus Icon (Mock) or just filler */}
                <div style={{ display: 'flex', gap: '6px', opacity: isHovered ? 1 : 0, transition: 'opacity 0.2s' }}>
                    {colors.map(c => (
                        <div
                            key={c}
                            onClick={(e) => handleColorChange(c, e)}
                            style={{
                                width: '12px',
                                height: '12px',
                                borderRadius: '50%',
                                backgroundColor: c,
                                cursor: 'pointer',
                                border: color === c ? '1px solid #666' : '1px solid transparent',
                            }}
                        />
                    ))}
                </div>

                <button
                    onClick={() => onDelete(id)}
                    style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0,
                        color: isDarkColor ? '#fff' : '#000',
                        opacity: 0.6,
                        display: 'flex',
                        alignItems: 'center'
                    }}
                    className="delete-btn"
                >
                    <X size={16} />
                </button>
            </div>

            {/* Content Area */}
            <div
                style={{ flex: 1, padding: '1rem', overflowY: 'auto', cursor: 'text', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
                onClick={() => setIsEditing(true)}
            >
                {isEditing ? (
                    <>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            onBlur={handleBlur}
                            placeholder="Heading"
                            style={{
                                width: '100%',
                                background: 'transparent',
                                border: 'none',
                                outline: 'none',
                                fontSize: '1.2rem',
                                fontWeight: 700,
                                fontFamily: 'inherit',
                                color: isDarkColor ? '#fff' : '#111827',
                                marginBottom: '0.25rem'
                            }}
                        />
                        <textarea
                            ref={textareaRef}
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                            onBlur={handleBlur}
                            placeholder="Take a note..."
                            spellCheck={false}
                            style={{
                                width: '100%',
                                flex: 1,
                                background: 'transparent',
                                border: 'none',
                                outline: 'none',
                                resize: 'none',
                                fontSize: '1rem',
                                fontWeight: 400,
                                lineHeight: '1.5',
                                fontFamily: 'inherit',
                                color: isDarkColor ? '#eee' : '#374151'
                            }}
                        />
                    </>
                ) : (
                    <>
                        {title && (
                            <h4 style={{
                                margin: 0,
                                fontSize: '1.2rem',
                                fontWeight: 700,
                                color: isDarkColor ? '#fff' : '#111827',
                                marginBottom: '0.25rem'
                            }}>
                                {title}
                            </h4>
                        )}
                        <p style={{
                            margin: 0,
                            whiteSpace: 'pre-wrap',
                            color: body ? (isDarkColor ? '#eee' : '#374151') : (isDarkColor ? '#aaa' : '#6b7280'),
                            fontSize: '1rem',
                            lineHeight: '1.5',
                            fontWeight: 400,
                            flex: 1
                        }}>
                            {body || "Take a note..."}
                        </p>
                    </>
                )}
            </div>

            {/* Footer / Type Indicator */}
            {type === 'monthly' && (
                <div style={{
                    position: 'absolute',
                    bottom: '0.5rem',
                    right: '0.75rem',
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    color: '#d946ef', // Making it pink/purple to stand out
                    pointerEvents: 'none'
                }}>
                    Important
                </div>
            )}

            <style>{`
                .delete-btn:hover { opacity: 1 !important; }
            `}</style>
        </div>
    );
};

export default StickyNote;
