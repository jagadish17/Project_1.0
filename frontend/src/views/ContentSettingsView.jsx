import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import { Save, CheckCircle, AlertCircle } from 'lucide-react';

export default function ContentSettingsView() {
    const [config, setConfig] = useState({
        NICHE: 'QA Automation',
        TONE: 'Professional & Calm',
        CUSTOM_PROMPT: ''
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
                showToast('Content preferences saved!', 'success');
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
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Content Preferences</h2>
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
                    <Save size={18} /> Save Changes
                </button>
            </div>

            <Card title="Brand Identity">
                <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px', padding: '8px' }}>
                    <div className="form-group">
                        <label style={{ display: 'block', marginBottom: '10px', fontWeight: 600, color: '#64748b', fontSize: '0.9rem' }}>Niche Focus</label>
                        <select
                            className="input-field"
                            value={config.NICHE}
                            onChange={e => setConfig({ ...config, NICHE: e.target.value })}
                            style={{
                                width: '100%',
                                padding: '12px',
                                borderRadius: '10px',
                                border: '1.5px solid #e2e8f0',
                                outline: 'none',
                                background: 'white'
                            }}
                        >
                            <option>QA Automation</option>
                            <option>Software Engineering</option>
                            <option>AI in Testing</option>
                            <option>Playwright Mastery</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label style={{ display: 'block', marginBottom: '10px', fontWeight: 600, color: '#64748b', fontSize: '0.9rem' }}>Writing Tone</label>
                        <select
                            className="input-field"
                            value={config.TONE}
                            onChange={e => setConfig({ ...config, TONE: e.target.value })}
                            style={{
                                width: '100%',
                                padding: '12px',
                                borderRadius: '10px',
                                border: '1.5px solid #e2e8f0',
                                outline: 'none',
                                background: 'white'
                            }}
                        >
                            <option>Professional & Calm</option>
                            <option>Slightly Humorous</option>
                            <option>Direct & Opinionated</option>
                            <option>Reflective Senior Engineer</option>
                        </select>
                    </div>
                </div>
            </Card>

            <Card title="Expert Persona">
                <div className="form-group" style={{ padding: '8px' }}>
                    <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600, color: '#64748b', fontSize: '0.9rem' }}>Custom System Prompt</label>
                    <p className="helper-text" style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '16px', lineHeight: '1.4' }}>
                        Define the core behavior and expertise level of your AI. This text is passed directly to the model as the "System Instruction".
                    </p>
                    <textarea
                        className="input-field"
                        rows="14"
                        value={config.CUSTOM_PROMPT || ''}
                        onChange={e => setConfig({ ...config, CUSTOM_PROMPT: e.target.value })}
                        style={{
                            width: '100%',
                            padding: '16px',
                            borderRadius: '12px',
                            border: '1.5px solid #e2e8f0',
                            fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                            fontSize: '0.9rem',
                            outline: 'none',
                            lineHeight: '1.6',
                            background: '#f8fafc',
                            transition: 'border-color 0.2s'
                        }}
                        placeholder="Define your AI's persona here..."
                    ></textarea>
                </div>
            </Card>
        </div>
    );
}
