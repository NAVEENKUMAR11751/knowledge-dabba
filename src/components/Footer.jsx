import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="footer" style={{
            padding: '1.5rem 2rem',
            borderTop: '1px solid var(--glass-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            color: 'var(--text-muted)',
            fontSize: '0.85rem',
            zIndex: 10,
            position: 'relative'
        }}>
            <div>
                &copy; {new Date().getFullYear()} KNOWLEDGE DABBA. All rights reserved.
            </div>
            <div style={{ display: 'flex', gap: '1.5rem' }}>
                <Link to="/privacy" style={{ cursor: 'pointer', transition: 'color 0.2s', textDecoration: 'none', color: 'inherit' }} className="footer-link">Privacy Policy</Link>
                <Link to="/terms" style={{ cursor: 'pointer', transition: 'color 0.2s', textDecoration: 'none', color: 'inherit' }} className="footer-link">Terms of Service</Link>
                <Link to="/support" style={{ cursor: 'pointer', transition: 'color 0.2s', textDecoration: 'none', color: 'inherit' }} className="footer-link">Support</Link>
            </div>
            <style>{`
                .footer-link:hover {
                    color: var(--primary);
                }
            `}</style>
        </footer>
    );
};

export default Footer;
