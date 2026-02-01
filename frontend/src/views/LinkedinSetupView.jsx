import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import { Shield, Key, Save, CheckCircle, AlertCircle } from 'lucide-react';

export default function LinkedinSetupView() {
    const [config, setConfig] = useState({
        LINKEDIN_USER: '',
        LINKEDIN_PASS: '',
        LI_AT_COOKIE: ''
    });
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

    useEffect(() => {
        fetch('/api/config')
            .then(res => res.json())
            .then(data => setConfig(prev => ({ ...prev, ...data })));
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
                showToast('LinkedIn credentials secured!', 'success');
            } else {
                showToast('Failed to save credentials', 'error');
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
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>LinkedIn Connection</h2>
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
                    <Save size={18} /> Save Securely
                </button>
            </div>

            <div style={{
                background: '#f0f9ff',
                border: '1px solid #bae6fd',
                borderRadius: '16px',
                padding: '20px',
                marginBottom: '32px',
                display: 'flex',
                gap: '16px',
                alignItems: 'start'
            }}>
                <div style={{ padding: '8px', background: 'white', borderRadius: '10px', color: '#0ea5e9', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <Shield size={22} />
                </div>
                <div>
                    <p style={{ margin: '0 0 4px 0', fontSize: '0.95rem', fontWeight: 700, color: '#0369a1' }}>
                        Bank-Grade Encryption
                    </p>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#0c4a6e', lineHeight: '1.5', opacity: 0.8 }}>
                        Your credentials never leave this server. For maximum reliability and to bypass 2-Factor Authentication, we highly recommend using the <strong>Session Cookie (li_at)</strong> method.
                    </p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                <Card title="Direct Authentication">
                    <div style={{ padding: '8px' }}>
                        <div className="form-group" style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#64748b', fontSize: '0.9rem' }}>Account Email</label>
                            <input
                                type="email"
                                className="input-field"
                                value={config.LINKEDIN_USER}
                                onChange={e => setConfig({ ...config, LINKEDIN_USER: e.target.value })}
                                style={{
                                    width: '100%',
                                    padding: '12px',
                                    borderRadius: '10px',
                                    border: '1.5px solid #e2e8f0',
                                    outline: 'none'
                                }}
                            />
                        </div>
                        <div className="form-group">
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#64748b', fontSize: '0.9rem' }}>Account Password</label>
                            <input
                                type="password"
                                className="input-field"
                                value={config.LINKEDIN_PASS}
                                onChange={e => setConfig({ ...config, LINKEDIN_PASS: e.target.value })}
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

                <Card title="Advanced: li_at Cookie">
                    <div style={{ padding: '8px' }}>
                        <div className="form-group">
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#64748b', fontSize: '0.9rem' }}>Session Token</label>
                            <div style={{ position: 'relative' }}>
                                <Key size={18} style={{ position: 'absolute', top: '14px', left: '12px', color: '#94a3b8' }} />
                                <input
                                    type="password"
                                    className="input-field"
                                    value={config.LI_AT_COOKIE || ''}
                                    onChange={e => setConfig({ ...config, LI_AT_COOKIE: e.target.value })}
                                    placeholder="Paste li_at value..."
                                    style={{
                                        width: '100%',
                                        padding: '12px 12px 12px 42px',
                                        borderRadius: '10px',
                                        border: '1.5px solid #e2e8f0',
                                        outline: 'none',
                                        fontSize: '0.9rem'
                                    }}
                                />
                            </div>
                            <p style={{ marginTop: '12px', fontSize: '0.8rem', color: '#94a3b8', lineHeight: '1.5' }}>
                                Copy the 'li_at' cookie from your browser while logged into LinkedIn. This is the safest way to automate.
                            </p>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    )
}
