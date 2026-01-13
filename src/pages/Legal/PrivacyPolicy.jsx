import React from 'react';
import { Shield } from 'lucide-react';

const PrivacyPolicy = () => {
    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', color: 'var(--text-main)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                <Shield size={32} color="var(--primary)" />
                <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Privacy Policy</h1>
            </div>

            <div className="card" style={{ padding: '2rem' }}>
                <p style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>Last updated: {new Date().toLocaleDateString()}</p>

                <section style={{ marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--primary)' }}>1. Data Collection</h2>
                    <p style={{ lineHeight: '1.6', marginBottom: '1rem' }}>
                        KNOWLEDGE DABBA is designed with privacy first. All your data, including notes, timetable, and revision history, is stored <strong>locally on your device</strong>.
                        We do not collect, transmit, or store any of your personal study data on external servers.
                    </p>
                </section>

                <section style={{ marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--primary)' }}>2. Local Storage</h2>
                    <p style={{ lineHeight: '1.6', marginBottom: '1rem' }}>
                        We utilize your browser's Local Storage API to persist your settings, themes, and study materials.
                        Clearing your browser cache may result in the loss of this data if not backed up.
                    </p>
                </section>

                <section>
                    <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--primary)' }}>3. Contact</h2>
                    <p style={{ lineHeight: '1.6' }}>
                        If you have any questions about this Privacy Policy, please contact us via our Support page.
                    </p>
                </section>
            </div>
        </div>
    );
};

export default PrivacyPolicy;
