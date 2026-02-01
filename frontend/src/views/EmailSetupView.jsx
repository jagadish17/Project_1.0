import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import { Mail, RefreshCw, Save, CheckCircle, AlertCircle } from 'lucide-react';

export default function EmailSetupView() {
    const [config, setConfig] = useState({
        EMAIL_USER: '',
        EMAIL_PASS: '',
        EMAIL_TO: ''
    });
    const [status, setStatus] = useState('Checking...');
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

    useEffect(() => {
        fetch('/api/config')
            .then(res => res.json())
            .then(data => {
                setConfig(prev => ({ ...prev, ...data }));
                setStatus(data.EMAIL_USER ? 'Active' : 'Missing Config');
            });
    }, []);

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast(prev => ({ ...prev, show: false })), 3000);
    };

    const saveConfig = async () => {
        try {
            const res = await fetch('/api/config', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(config)
            });
            if (res.ok) {
                showToast('Email credentials saved!', 'success');
                setStatus('Active');
            } else {
                showToast('Failed to save settings', 'error');
            }
        } catch (e) {
            showToast('Connection error', 'error');
        }
    };

    return (
        <div style={{ position: 'relative' }}>
            {/* Toast Notification */}
            {toast.show && (
                <div style={{
                    position: 'fixed',
                    top: '24px',
                    right: '24px',
                    padding: '12px 20px',
                    background: toast.type === 'error' ? '#ef4444' : '#10b981',
                    color: 'white',
                    borderRadius: '8px',
                    boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    zIndex: 1000,
                    animation: 'slideIn 0.3s ease-out'
                }}>
                    {toast.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle size={18} />}
                    <span style={{ fontWeight: 500 }}>{toast.message}</span>
                </div>
            )}

            <style>{`
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `}</style>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Communication Setup</h2>
                <button onClick={saveConfig} className="btn-primary" style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    background: 'var(--color-primary)',
                    color: 'white',
                    padding: '12px 24px',
                    border: 'none',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    transition: 'all 0.2s',
                    boxShadow: '0 4px 6px -1px rgba(99, 102, 241, 0.2)'
                }}>
                    <Save size={18} /> Save Settings
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '24px' }}>
                <Card title="Gmail SMTP Configuration">
                    <div style={{ padding: '8px' }}>
                        <div className="form-group" style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#64748b', fontSize: '0.9rem' }}>Sender Address</label>
                            <input
                                type="email"
                                className="input-field"
                                value={config.EMAIL_USER}
                                onChange={e => setConfig({ ...config, EMAIL_USER: e.target.value })}
                                placeholder="you@gmail.com"
                                style={{
                                    width: '100%',
                                    padding: '12px',
                                    borderRadius: '10px',
                                    border: '1.5px solid #e2e8f0',
                                    outline: 'none'
                                }}
                            />
                        </div>
                        <div className="form-group" style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#64748b', fontSize: '0.9rem' }}>App Password</label>
                            <input
                                type="password"
                                className="input-field"
                                value={config.EMAIL_PASS}
                                onChange={e => setConfig({ ...config, EMAIL_PASS: e.target.value })}
                                placeholder="xxxx xxxx xxxx xxxx"
                                style={{
                                    width: '100%',
                                    padding: '12px',
                                    borderRadius: '10px',
                                    border: '1.5px solid #e2e8f0',
                                    outline: 'none'
                                }}
                            />
                            <p className="helper-text" style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '8px' }}>
                                Requires a 16-character Google App Password.
                            </p>
                        </div>
                        <div className="form-group">
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#64748b', fontSize: '0.9rem' }}>Primary Notifications (To)</label>
                            <input
                                type="email"
                                className="input-field"
                                value={config.EMAIL_TO || config.EMAIL_USER}
                                onChange={e => setConfig({ ...config, EMAIL_TO: e.target.value })}
                                placeholder="approver@example.com"
                                style={{
                                    width: '100%',
                                    padding: '12px',
                                    borderRadius: '10px',
                                    border: '1.5px solid #e2e8f0',
                                    outline: 'none'
                                }}
                            />
                        </div>
                    </div>
                </Card>

                <Card title="Security Status">
                    <div style={{ padding: '8px' }}>
                        <div style={{
                            background: status === 'Active' ? '#f0fdf4' : '#f8fafc',
                            border: `1px solid ${status === 'Active' ? '#bbf7d0' : '#e2e8f0'}`,
                            padding: '24px',
                            borderRadius: '16px',
                            textAlign: 'center'
                        }}>
                            <div style={{
                                width: '48px',
                                height: '48px',
                                background: status === 'Active' ? '#10b981' : '#cbd5e1',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 16px',
                                color: 'white'
                            }}>
                                <Mail size={24} />
                            </div>
                            <h3 style={{ margin: '0 0 4px 0', fontSize: '1.1rem', color: '#1e293b' }}>
                                Connection {status}
                            </h3>
                            <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>
                                {status === 'Active' ? 'Bot is ready to send approval drafts.' : 'Awaiting configuration...'}
                            </p>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    )
}
