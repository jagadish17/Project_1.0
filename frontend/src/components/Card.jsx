import React from 'react';

export default function Card({ title, children, actions }) {
    return (
        <div style={{
            background: 'var(--color-bg-card)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-sm)',
            padding: '24px',
            marginBottom: '24px'
        }}>
            {(title || actions) && (
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '20px',
                    borderBottom: '1px solid var(--color-border)',
                    paddingBottom: '16px'
                }}>
                    {title && <h3 style={{ fontSize: '1.1rem' }}>{title}</h3>}
                    {actions && <div>{actions}</div>}
                </div>
            )}
            <div>{children}</div>
        </div>
    );
}
