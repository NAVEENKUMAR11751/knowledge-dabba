import React from 'react';
import { FileText } from 'lucide-react';

const TermsOfService = () => {
    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', color: 'var(--text-main)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                <FileText size={32} color="var(--accent)" />
                <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Terms of Service</h1>
            </div>

            <div className="card" style={{ padding: '2rem' }}>
                <p style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>Last updated: {new Date().toLocaleDateString()}</p>

                <section style={{ marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--accent)' }}>1. Acceptance of Terms</h2>
                    <p style={{ lineHeight: '1.6', marginBottom: '1rem' }}>
                        By accessing and using KNOWLEDGE DABBA, you accept and agree to be bound by the terms and provision of this agreement.
                    </p>
                </section>

                <section style={{ marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--accent)' }}>2. Use License</h2>
                    <p style={{ lineHeight: '1.6', marginBottom: '1rem' }}>
                        KNOWLEDGE DABBA is free software. You are free to use it for personal, non-commercial educational purposes.
                    </p>
                </section>

                <section>
                    <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--accent)' }}>3. Disclaimer</h2>
                    <p style={{ lineHeight: '1.6' }}>
                        The materials on KNOWLEDGE DABBA are provided "as is". We make no warranties, expressed or implied, and hereby disclaim and negate all other warranties.
                    </p>
                </section>
            </div>
        </div>
    );
};

export default TermsOfService;
