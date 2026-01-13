import React, { useState, useEffect, useRef } from 'react';

const PremiumTabs = ({ tabs, activeTab, onChange }) => {
    const [indicatorStyle, setIndicatorStyle] = useState({});
    const tabsRef = useRef([]);

    useEffect(() => {
        const activeIndex = tabs.findIndex(t => t.id === activeTab);
        const currentTab = tabsRef.current[activeIndex];

        if (currentTab) {
            setIndicatorStyle({
                left: currentTab.offsetLeft,
                width: currentTab.offsetWidth,
            });
        }
    }, [activeTab, tabs]);

    return (
        <div style={{
            position: 'relative',
            display: 'flex',
            backgroundColor: 'rgba(255, 255, 255, 0.5)',
            backdropFilter: 'blur(10px)',
            padding: '0.4rem',
            borderRadius: '16px',
            border: '1px solid rgba(255,255,255,0.6)',
            boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
            marginBottom: '2rem',
            width: 'fit-content',
            minWidth: '300px',
            maxWidth: '100%',
            overflowX: 'auto',
            scrollbarWidth: 'none', // Hide scrollbar for cleaner look
            msOverflowStyle: 'none'
        }}>
            <div
                style={{
                    position: 'absolute',
                    height: 'calc(100% - 0.8rem)',
                    top: '0.4rem',
                    backgroundColor: '#fff',
                    borderRadius: '12px',
                    transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                    ...indicatorStyle
                }}
            />
            {tabs.map((tab, index) => (
                <button
                    key={tab.id}
                    ref={el => tabsRef.current[index] = el}
                    onClick={() => onChange(tab.id)}
                    style={{
                        position: 'relative',
                        zIndex: 1,
                        background: 'none',
                        border: 'none',
                        padding: '0.6rem 1.5rem',
                        fontSize: '0.95rem',
                        fontWeight: 600,
                        color: activeTab === tab.id ? 'var(--primary-color)' : '#64748b',
                        cursor: 'pointer',
                        transition: 'color 0.2s',
                        whiteSpace: 'nowrap',
                        flex: 1,
                        textAlign: 'center'
                    }}
                >
                    {tab.label}
                </button>
            ))}
        </div>
    );
};

export default PremiumTabs;
