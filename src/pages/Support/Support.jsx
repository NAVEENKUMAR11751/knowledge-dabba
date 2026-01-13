import React from 'react';
import { HelpCircle, Mail, MessageCircle } from 'lucide-react';

const Support = () => {
    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', color: 'var(--text-main)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                <HelpCircle size={32} color="var(--success)" />
                <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Support Center</h1>
            </div>

            <div className="card" style={{ padding: '2rem' }}>
                <p style={{ fontSize: '1.1rem', marginBottom: '2rem', color: 'var(--text-secondary)' }}>
                    Need help with KNOWLEDGE DABBA? We're here to assist you.
                </p>

                <div style={{ display: 'grid', gap: '1.5rem' }}>
                    <div style={{
                        padding: '1.5rem',
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: 'var(--item-bg)',
                        border: '1px solid var(--border-color)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1.5rem'
                    }}>
                        <div style={{ padding: '12px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '50%', color: 'var(--success)' }}>
                            <Mail size={24} />
                        </div>
                        <div>
                            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>Email Support</h3>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Get in touch with our team directly.</p>
                            <a href="mailto:support@mystudyos.com" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 500 }}>support@mystudyos.com</a>
                        </div>
                    </div>

                    <div style={{
                        padding: '1.5rem',
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: 'var(--item-bg)',
                        border: '1px solid var(--border-color)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1.5rem'
                    }}>
                        <div style={{ padding: '12px', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '50%', color: '#3b82f6' }}>
                            <MessageCircle size={24} />
                        </div>
                        <div>
                            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>Community Forum</h3>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Join the discussion with other students.</p>
                            <span style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: 500 }}>Visit Community &rarr;</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Support;
