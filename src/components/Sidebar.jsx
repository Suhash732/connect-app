import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Users, MessageCircle, User, Plus, Bell } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { unreadCount } = useNotifications();

  const navItems = [
    { id: 'feed', path: '/feed', icon: <Home size={28} />, label: 'Home' },
    { id: 'connect', path: '/connect', icon: <Users size={28} />, label: 'Connect' },
    { id: 'chats', path: '/chats', icon: <MessageCircle size={28} />, label: 'Messages' },
    { id: 'create', path: '/create', icon: <Plus size={28} />, label: 'Create Post' },
    { id: 'notifications', path: '/notifications', icon: <Bell size={28} />, label: 'Notifications' },
    { id: 'profile', path: '/profile', icon: <User size={28} />, label: 'Profile' },
  ];

  return (
    <div className="desktop-sidebar">
      <div style={{ marginBottom: '48px', paddingLeft: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <h1 style={{ fontSize: '1.4rem', fontWeight: '600', letterSpacing: '-0.02em', color: '#FFFFFF' }}>Connect</h1>
        <span style={{ 
          width: '6px', 
          height: '6px', 
          backgroundColor: '#EAEAEA', 
          borderRadius: '50%',
          boxShadow: '0 0 10px rgba(255,255,255,0.4)',
          marginTop: '6px'
        }} />
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {navItems.map(item => {
          const isActive = location.pathname.startsWith(item.path);
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                padding: '16px 20px',
                borderRadius: '20px',
                color: isActive ? '#FFFFFF' : 'rgba(255, 255, 255, 0.45)',
                backgroundColor: isActive ? 'rgba(255, 255, 255, 0.03)' : 'transparent',
                fontWeight: isActive ? '600' : '500',
                fontSize: '1.05rem',
                transition: 'all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)',
                textAlign: 'left',
                position: 'relative',
                boxShadow: isActive ? 'inset 0 1px 0 rgba(255,255,255,0.05), 0 4px 12px rgba(0,0,0,0.1)' : 'none',
                border: isActive ? '1px solid rgba(255,255,255,0.04)' : '1px solid transparent'
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.015)';
                  e.currentTarget.style.color = 'rgba(255, 255, 255, 0.7)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = 'rgba(255, 255, 255, 0.45)';
                }
              }}
            >
              {isActive && (
                 <div style={{ position: 'absolute', left: '-1px', top: '50%', transform: 'translateY(-50%)', width: '3px', height: '24px', backgroundColor: 'var(--accent-blue)', borderRadius: '0 4px 4px 0', boxShadow: '0 0 12px rgba(59, 130, 246, 0.4)' }} />
              )}
              {React.cloneElement(item.icon, { strokeWidth: isActive ? 2.5 : 2, style: { opacity: isActive ? 1 : 0.8 } })}
              <span style={{ letterSpacing: '-0.01em' }}>{item.label}</span>
              {item.id === 'notifications' && unreadCount > 0 && (
                <div style={{
                  marginLeft: 'auto',
                  backgroundColor: '#ef4444',
                  color: 'white',
                  fontSize: '0.75rem',
                  fontWeight: 'bold',
                  padding: '2px 6px',
                  borderRadius: '10px',
                  minWidth: '20px',
                  textAlign: 'center'
                }}>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Sidebar;
