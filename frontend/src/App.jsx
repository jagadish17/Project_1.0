import React, { useState } from 'react';
import {
  LayoutDashboard,
  PenTool,
  Bot,
  Mail,
  Linkedin,
  Calendar,
  ShieldCheck,
  History
} from 'lucide-react';
import './App.css';

// Views
import DashboardView from './views/DashboardView';
import ContentSettingsView from './views/ContentSettingsView';
import AiConfigView from './views/AiConfigView';
import EmailSetupView from './views/EmailSetupView';
import LinkedinSetupView from './views/LinkedinSetupView';
import ScheduleView from './views/ScheduleView';
import LogsView from './views/LogsView';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'content', label: 'Content Settings', icon: PenTool },
  { id: 'ai', label: 'AI Configuration', icon: Bot },
  { id: 'schedule', label: 'Schedule', icon: Calendar },
  { id: 'email', label: 'Email Setup', icon: Mail },
  { id: 'linkedin', label: 'LinkedIn Setup', icon: Linkedin },
  { id: 'security', label: 'Security', icon: ShieldCheck },
  { id: 'logs', label: 'Logs', icon: History },
];

function App() {
  const [activeView, setActiveView] = useState('dashboard');

  const renderView = () => {
    switch (activeView) {
      case 'dashboard': return <DashboardView />;
      case 'content': return <ContentSettingsView />;
      case 'ai': return <AiConfigView />;
      case 'schedule': return <ScheduleView />;
      case 'email': return <EmailSetupView />;
      case 'linkedin': return <LinkedinSetupView />;
      case 'logs': return <LogsView />;
      default: return <div className="p-8">View: {activeView} (Coming Soon)</div>;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: '260px',
        backgroundColor: 'var(--color-bg-sidebar)',
        color: 'var(--color-text-inverted)',
        display: 'flex',
        flexDirection: 'column',
        padding: '24px 16px',
        position: 'fixed',
        height: '100%'
      }}>
        <div style={{ marginBottom: '40px', paddingLeft: '12px' }}>
          <h1 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '24px', height: '24px', background: '#6366f1', borderRadius: '6px' }}></span>
            PostCraft
          </h1>
          <p style={{ fontSize: '0.75rem', opacity: 0.6, marginTop: '4px' }}>v1.0.0 • Pro</p>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px',
                  borderRadius: 'var(--radius-md)',
                  background: isActive ? 'rgba(255,255,255,0.1)' : 'transparent',
                  color: isActive ? '#fff' : '#94a3b8',
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontSize: '0.9rem',
                  fontWeight: isActive ? 500 : 400,
                  transition: 'background 0.2s'
                }}
              >
                <Icon size={18} />
                {item.label}
              </button>
            )
          })}
        </nav>

        <div style={{ marginTop: 'auto', paddingLeft: '12px' }}>
          <p className="text-xs" style={{ opacity: 0.5 }}>System: Online</p>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{
        marginLeft: '260px',
        flex: 1,
        padding: '40px',
        maxWidth: '1200px'
      }}>
        {renderView()}
      </main>
    </div>
  );
}

export default App;
