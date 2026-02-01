import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import { Save, Lock, CheckCircle, AlertCircle } from 'lucide-react';

export default function AiConfigView() {
    const [config, setConfig] = useState({
        GROQ_API_KEY: '',
        AI_MODEL: 'llama-3.1-8b-instant'
    });
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

    useEffect(() => {
        fetch('/api/config')
            .then(res => res.json())
            .then(data => setConfig(prev => ({ ...prev, ...data })))
            .catch(err => console.error(err));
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
                showToast('AI keys updated successfully', 'success');
            } else {
                showToast('Failed to save config', 'error');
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
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>AI Core Configuration</h2>
                <button
                    onClick={saveConfig}
                    className="btn-primary"
                    style={{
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
                    }}
                >
                    <Save size={18} /> Save Settings
                </button>
            </div>

            <Card title="Intelligence Provider">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', padding: '8px' }}>
                    <div className="form-group">
                        <label style={{ display: 'block', marginBottom: '10px', fontWeight: 600, color: '#64748b', fontSize: '0.9rem' }}>Provider</label>
                        <select className="input-field" style={{
                            width: '100%',
                            padding: '12px',
                            borderRadius: '10px',
                            border: '1.5px solid #e2e8f0',
                            background: '#f8fafc',
                            color: '#64748b',
                            cursor: 'not-allowed'
                        }} disabled>
                            <option>Groq (Flash Speed)</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label style={{ display: 'block', marginBottom: '10px', fontWeight: 600, color: '#64748b', fontSize: '0.9rem' }}>Select Model</label>
                        <select
                            className="input-field"
                            value={config.AI_MODEL || 'llama-3.1-8b-instant'}
                            onChange={e => setConfig({ ...config, AI_MODEL: e.target.value })}
                            style={{
                                width: '100%',
                                padding: '12px',
                                borderRadius: '10px',
                                border: '1.5px solid #e2e8f0',
                                outline: 'none',
                                background: 'white'
                            }}
                        >
                            <option>llama-3.1-8b-instant</option>
                            <option>llama-70b-versatile</option>
                        </select>
                    </div>
                </div>

                <div className="form-group" style={{ marginTop: '24px', padding: '8px' }}>
                    <label style={{ display: 'block', marginBottom: '10px', fontWeight: 600, color: '#64748b', fontSize: '0.9rem' }}>Private API Key</label>
                    <div style={{ position: 'relative' }}>
                        <input
                            type="password"
                            className="input-field"
                            value={config.GROQ_API_KEY || ''}
                            onChange={e => setConfig({ ...config, GROQ_API_KEY: e.target.value })}
                            placeholder="gsk_..."
                            style={{
                                width: '100%',
                                padding: '12px 40px 12px 12px',
                                borderRadius: '10px',
                                border: '1.5px solid #e2e8f0',
                                outline: 'none',
                                fontSize: '1rem'
                            }}
                        />
                        <Lock size={18} style={{ position: 'absolute', right: '14px', top: '14px', color: '#94a3b8' }} />
                    </div>
                    <p className="helper-text" style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '8px' }}>
                        Keys are stored encrypted in your local environment.
                    </p>
                </div>
            </Card>
        </div>
    )
}
