import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import { Activity, CheckCircle, Clock, AlertCircle } from 'lucide-react';

export default function DashboardView() {
    const [running, setRunning] = useState(false);
    const [stats, setStats] = useState({ totalPosts: 0, lastRun: 'Never' });
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

    useEffect(() => {
        const fetchStats = () => {
            fetch('/api/status')
                .then(res => res.json())
                .then(data => {
                    const latest = data.history && data.history.length > 0 ? data.history[0] : null;
                    setStats({
                        totalPosts: data.totalPosts || 0,
                        lastRun: data.lastRun ? formatTime(data.lastRun) : 'Never',
                        recentContent: latest ? latest.excerpt : null,
                        recentNiche: latest ? latest.niche : null,
                        emailTo: data.emailTo // We should add this to the API
                    });
                })
                .catch(err => console.error("Stats fetch error:", err));
        };

        fetchStats();
        const interval = setInterval(fetchStats, 10000); // Polling every 10s
        return () => clearInterval(interval);
    }, []);

    const formatTime = (iso) => {
        const date = new Date(iso);
        return date.toLocaleString([], {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast(prev => ({ ...prev, show: false })), 3000);
    };

    const runAutomation = async () => {
        setRunning(true);
        showToast('Initiating automation process...', 'info');
        try {
            const res = await fetch('/api/run', { method: 'POST' });
            const data = await res.json();
            if (data.success) {
                showToast('Email sent successfully!', 'success');
            } else {
                showToast('Failed to start automation', 'error');
            }
        } catch (e) {
            showToast('Connection error', 'error');
        } finally {
            setTimeout(() => setRunning(false), 2000);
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
                    background: toast.type === 'error' ? '#ef4444' : toast.type === 'info' ? '#3b82f6' : '#10b981',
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

            <h2 style={{ marginBottom: '24px', fontSize: '1.5rem', fontWeight: 700 }}>Dashboard Overview</h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '32px' }}>
                <StatCard title="Total Posts" value={stats.totalPosts} icon={CheckCircle} color="#10b981" />
                <StatCard title="Last Run" value={stats.lastRun} icon={Activity} color="#3b82f6" />
                <StatCard title="System Status" value="Online" icon={Activity} color="#10b981" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                <Card title="Automation Control">
                    <div style={{ padding: '8px' }}>
                        <p style={{ marginBottom: '24px', color: 'var(--color-text-secondary)', fontSize: '0.95rem', lineHeight: '1.5' }}>
                            Trigger a manual generation cycle. This will generate content and send it to your email immediately, bypassing the schedule.
                        </p>
                        <button
                            className="btn-primary"
                            onClick={runAutomation}
                            disabled={running}
                            style={{
                                width: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                padding: '16px',
                                fontSize: '1rem',
                                fontWeight: 600,
                                background: running ? '#94a3b8' : 'var(--color-primary)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '12px',
                                cursor: running ? 'not-allowed' : 'pointer',
                                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                boxShadow: running ? 'none' : '0 4px 6px -1px rgba(99, 102, 241, 0.2)'
                            }}
                        >
                            {running ? (
                                <>
                                    <div className="spinner" style={{
                                        width: '18px',
                                        height: '18px',
                                        border: '2px solid rgba(255,255,255,0.3)',
                                        borderTopColor: 'white',
                                        borderRadius: '50%',
                                        animation: 'spin 0.8s linear infinite'
                                    }} />
                                    Processing...
                                </>
                            ) : (
                                <>
                                    <Activity size={20} />
                                    Run Automation Now
                                </>
                            )}
                        </button>
                    </div>
                </Card>

                <Card title="Latest Draft Preview">
                    <div style={{ padding: '8px' }}>
                        {stats.recentContent ? (
                            <div style={{
                                background: '#f8fafc',
                                padding: '16px',
                                borderRadius: '10px',
                                border: '1px dashed #cbd5e1',
                                fontSize: '0.9rem',
                                color: '#334155',
                                minHeight: '120px',
                                lineHeight: '1.6'
                            }}>
                                <div style={{ marginBottom: '8px', fontWeight: 700, color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                                    Content Generated for {stats.recentNiche}
                                </div>
                                {stats.recentContent}
                            </div>
                        ) : (
                            <div style={{ textAlign: 'center', color: '#94a3b8', padding: '40px 0' }}>
                                <Clock size={40} style={{ opacity: 0.2, marginBottom: '12px' }} />
                                <p>No drafts generated today yet.</p>
                            </div>
                        )}
                        <p style={{ marginTop: '16px', fontSize: '0.8rem', color: '#64748b', fontStyle: 'italic' }}>
                            Full content was sent to <strong>{stats.emailTo || 'your email'}</strong>
                        </p>
                    </div>
                </Card>
            </div>

            <style>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
}

function StatCard({ title, value, icon: Icon, color }) {
    return (
        <div style={{
            background: 'white',
            padding: '24px',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            gap: '20px',
            boxShadow: 'var(--shadow-sm)'
        }}>
            <div style={{
                padding: '14px',
                background: `${color}10`,
                borderRadius: '12px',
                color: color
            }}>
                <Icon size={28} />
            </div>
            <div>
                <p style={{ fontSize: '0.875rem', fontWeight: 500, margin: '0 0 4px 0', color: '#64748b' }}>{title}</p>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text-primary)' }}>{value}</div>
            </div>
        </div>
    )
}

function HealthItem({ label, status }) {
    const color = status === 'online' || status === 'active' ? '#10b981' : '#f59e0b';
    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9' }}>
            <span style={{ fontSize: '0.95rem', fontWeight: 500, color: '#475569' }}>{label}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: color }} />
                <span style={{ color: color, fontWeight: 600, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{status}</span>
            </div>
        </div>
    )
}
