import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import { Calendar, Clock, Save, CheckCircle, AlertCircle } from 'lucide-react';

export default function ScheduleView() {
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

    // UI State
    const [frequency, setFrequency] = useState('daily');
    const [time, setTime] = useState('09:00');
    const [selectedDays, setSelectedDays] = useState(['1', '2', '3', '4', '5']); // Mon-Fri default
    const [nextRunTime, setNextRunTime] = useState(null);
    const [countdown, setCountdown] = useState('--:--:--');

    const DAYS = [
        { id: '1', label: 'Mon' },
        { id: '2', label: 'Tue' },
        { id: '3', label: 'Wed' },
        { id: '4', label: 'Thu' },
        { id: '5', label: 'Fri' },
        { id: '6', label: 'Sat' },
        { id: '0', label: 'Sun' },
    ];

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast(prev => ({ ...prev, show: false })), 3000);
    };

    // Helper: Cron to UI
    const parseCron = (cron) => {
        const parts = cron.split(' ');
        if (parts.length >= 5) {
            const m = parts[0];
            const h = parts[1];
            const d = parts[4];
            setTime(`${h.padStart(2, '0')}:${m.padStart(2, '0')}`);
            if (d === '*') {
                setFrequency('daily');
                setSelectedDays(['0', '1', '2', '3', '4', '5', '6']);
            } else {
                setFrequency('custom');
                setSelectedDays(d.split(','));
            }
        }
    };

    // Helper: UI to Cron
    const generateCron = () => {
        const [h, m] = time.split(':');
        if (frequency === 'daily') {
            return `${parseInt(m)} ${parseInt(h)} * * *`;
        } else {
            const dayString = selectedDays.join(',');
            return `${parseInt(m)} ${parseInt(h)} * * ${dayString}`;
        }
    };

    const fetchNextRun = () => {
        fetch('/api/next-run')
            .then(res => res.json())
            .then(data => setNextRunTime(data.nextRun))
            .catch(() => { });
    };

    useEffect(() => {
        fetch('/api/schedule')
            .then(res => res.json())
            .then(data => {
                if (data.cron) parseCron(data.cron);
                setLoading(false);
            });
        fetchNextRun();
    }, []);

    // Countdown Timer Logic
    useEffect(() => {
        if (!nextRunTime) return;

        const timer = setInterval(() => {
            const now = new Date().getTime();
            const target = new Date(nextRunTime).getTime();
            const distance = target - now;

            if (distance < 0) {
                setCountdown('T-Minus 00:00:00');
                fetchNextRun(); // Refresh after trigger
                return;
            }

            const h = Math.floor(distance / (1000 * 60 * 60));
            const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const s = Math.floor((distance % (1000 * 60)) / 1000);

            setCountdown(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`);
        }, 1000);

        return () => clearInterval(timer);
    }, [nextRunTime]);

    const saveSchedule = async () => {
        const cronExpression = generateCron();
        try {
            const res = await fetch('/api/schedule', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ cronExpression })
            });
            if (res.ok) {
                showToast(`Schedule saved! Running at ${time}`, 'success');
                fetchNextRun();
            } else {
                showToast('Failed to save schedule', 'error');
            }
        } catch (e) {
            showToast('Connection error', 'error');
        }
    };

    const toggleDay = (id) => {
        if (selectedDays.includes(id)) {
            if (selectedDays.length > 1) {
                setSelectedDays(selectedDays.filter(d => d !== id));
                setFrequency('custom');
            } else {
                showToast('At least one day must be selected', 'error');
            }
        } else {
            setSelectedDays([...selectedDays, id].sort());
            setFrequency('custom');
        }
    };

    // Simple Next Run Logic
    const getNextRunDetails = () => {
        const [h, m] = time.split(':').map(Number);
        const now = new Date();
        const next = new Date();
        next.setHours(h, m, 0, 0);

        // If today is selected and time hasn't passed, use today.
        // Otherwise, skip to the next selected day.
        const dayMap = { '0': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6 };
        const activeDays = selectedDays.map(d => dayMap[d]).sort();

        let found = false;
        for (let i = 0; i < 8; i++) {
            const d = new Date(now);
            d.setDate(now.getDate() + i);
            d.setHours(h, m, 0, 0);

            if (activeDays.includes(d.getDay())) {
                if (d > now) {
                    return d.toLocaleString([], { weekday: 'long', hour: '2-digit', minute: '2-digit' });
                }
            }
        }
        return "Calculating...";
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
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Schedule Automation</h2>
                <button
                    onClick={saveSchedule}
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
                    <Save size={18} /> Save Changes
                </button>
            </div>

            <Card title="Recurrence Rules">
                <div style={{ display: 'flex', gap: '32px', marginBottom: '32px', padding: '8px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                        <input
                            type="radio"
                            name="freq"
                            checked={frequency === 'daily'}
                            onChange={() => { setFrequency('daily'); setSelectedDays(['0', '1', '2', '3', '4', '5', '6']); }}
                            style={{ width: '18px', height: '18px', accentColor: 'var(--color-primary)' }}
                        />
                        <span style={{ fontWeight: 500, color: 'var(--color-text-primary)' }}>Every Single Day</span>
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                        <input
                            type="radio"
                            name="freq"
                            checked={frequency === 'custom'}
                            onChange={() => setFrequency('custom')}
                            style={{ width: '18px', height: '18px', accentColor: 'var(--color-primary)' }}
                        />
                        <span style={{ fontWeight: 500, color: 'var(--color-text-primary)' }}>Custom Schedule</span>
                    </label>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '32px', padding: '8px' }}>
                    {/* Time Picker */}
                    <div className="form-group">
                        <label style={{ display: 'block', marginBottom: '10px', fontSize: '0.9rem', fontWeight: 600, color: '#64748b' }}>
                            Preferred Posting Time
                        </label>
                        <div style={{ position: 'relative' }}>
                            <Clock size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
                            <input
                                type="time"
                                className="input-field"
                                value={time}
                                onChange={(e) => setTime(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '10px 10px 10px 40px',
                                    borderRadius: '10px',
                                    border: '1.5px solid #e2e8f0',
                                    fontSize: '1rem',
                                    outline: 'none',
                                    transition: 'border-color 0.2s'
                                }}
                            />
                        </div>
                    </div>

                    {/* Days Selector */}
                    <div>
                        <label style={{ display: 'block', marginBottom: '10px', fontSize: '0.9rem', fontWeight: 600, color: '#64748b' }}>
                            Active Workdays
                        </label>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            {DAYS.map(day => {
                                const isSelected = selectedDays.includes(day.id);
                                return (
                                    <button
                                        key={day.id}
                                        onClick={() => toggleDay(day.id)}
                                        style={{
                                            width: '42px',
                                            height: '42px',
                                            borderRadius: '10px',
                                            border: isSelected ? 'none' : '1.5px solid #e2e8f0',
                                            background: isSelected ? 'var(--color-primary)' : 'white',
                                            color: isSelected ? 'white' : '#64748b',
                                            cursor: 'pointer',
                                            fontWeight: 600,
                                            fontSize: '0.85rem',
                                            transition: 'all 0.2s',
                                            boxShadow: isSelected ? '0 4px 6px -1px rgba(99, 102, 241, 0.2)' : 'none'
                                        }}
                                    >
                                        {day.label.charAt(0)}
                                    </button>
                                )
                            })}
                        </div>
                    </div>
                </div>
            </Card>

            <div style={{
                background: '#f0f9ff',
                border: '1px solid #bae6fd',
                borderRadius: '16px',
                padding: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '20px',
                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <div style={{
                        padding: '12px',
                        background: 'white',
                        borderRadius: '12px',
                        color: '#0ea5e9',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                    }}>
                        <Calendar size={24} />
                    </div>
                    <div>
                        <p style={{ margin: '0 0 4px 0', color: '#0369a1', fontWeight: 700, fontSize: '1rem' }}>Next Scheduled Execution</p>
                        <p style={{ margin: 0, fontSize: '0.9rem', color: '#0c4a6e', opacity: 0.9 }}>
                            Primed to run on <strong style={{ color: '#0284c7' }}>{nextRunTime ? new Date(nextRunTime).toLocaleString([], { weekday: 'long', hour: '2-digit', minute: '2-digit' }) : '...'}</strong>
                        </p>
                    </div>
                </div>

                <div style={{
                    textAlign: 'right',
                    padding: '8px 20px',
                    background: '#0ea5e920',
                    borderRadius: '12px',
                    border: '1px solid #0ea5e940'
                }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase', marginBottom: '2px' }}>Time Remaining</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0369a1', fontFamily: 'monospace', letterSpacing: '1px' }}>
                        {countdown}
                    </div>
                </div>
            </div>
        </div>
    );
}
