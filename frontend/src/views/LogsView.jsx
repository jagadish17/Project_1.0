import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import { History as HistoryIcon, RefreshCcw, CheckCircle, XCircle } from 'lucide-react';

export default function LogsView() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/status');
            const data = await res.json();
            // data.history is the array we want
            setLogs(data.history || []);
        } catch (e) {
            console.error("Failed to fetch logs");
        } finally {
            setLoading(false);
        }
    };

    const formatTime = (iso) => {
        return new Date(iso).toLocaleString([], {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Execution History</h2>
                <button
                    onClick={fetchLogs}
                    className="btn-secondary"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        background: 'white',
                        border: '1.5px solid #e2e8f0',
                        padding: '10px 18px',
                        borderRadius: '10px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                    }}
                >
                    <RefreshCcw size={18} /> Refresh Logs
                </button>
            </div>

            <Card title="Activity Log">
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '40px' }}>
                        <div className="spinner" style={{
                            width: '24px',
                            height: '24px',
                            border: '3px solid #e2e8f0',
                            borderTopColor: 'var(--color-primary)',
                            borderRadius: '50%',
                            margin: '0 auto 12px',
                            animation: 'spin 1s linear infinite'
                        }} />
                        <p style={{ color: '#64748b' }}>Retrieving history...</p>
                    </div>
                ) : logs.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>
                        <div style={{
                            width: '64px',
                            height: '64px',
                            background: '#f8fafc',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 16px'
                        }}>
                            <HistoryIcon size={32} style={{ opacity: 0.3 }} />
                        </div>
                        <h3 style={{ margin: '0 0 8px 0', color: '#475569' }}>No History Yet</h3>
                        <p style={{ fontSize: '0.9rem', maxWidth: '300px', margin: '0 auto' }}>Run your first automation to see detailed logs and generated content here.</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '8px' }}>
                        {logs.map((log, idx) => {
                            const isSuccess = log.status === 'SUCCESS';
                            return (
                                <div key={idx} style={{
                                    padding: '20px',
                                    border: '1.5px solid #f1f5f9',
                                    borderRadius: '14px',
                                    background: isSuccess ? 'white' : '#fffafb',
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    cursor: 'default'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <div style={{ color: isSuccess ? '#10b981' : '#ef4444' }}>
                                                {isSuccess ? <CheckCircle size={20} /> : <XCircle size={20} />}
                                            </div>
                                            <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#1e293b' }}>
                                                {formatTime(log.timestamp)}
                                            </span>
                                        </div>
                                        <span style={{
                                            fontSize: '0.75rem',
                                            fontWeight: 700,
                                            padding: '4px 10px',
                                            borderRadius: '20px',
                                            background: isSuccess ? '#ecfdf5' : '#fef2f2',
                                            color: isSuccess ? '#047857' : '#991b1b',
                                            textTransform: 'uppercase',
                                            letterSpacing: '0.025em'
                                        }}>
                                            {log.status}
                                        </span>
                                    </div>
                                    <p style={{ fontSize: '0.9rem', margin: '0 0 8px 0', color: '#475569', lineHeight: '1.5' }}>
                                        <strong>[{log.niche}]</strong> {log.excerpt || log.error || 'No detail available'}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                )}
            </Card>

            <style>{`
                @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
}
