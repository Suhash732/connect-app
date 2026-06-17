import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Settings, Bell, Shield, Moon, MapPin } from 'lucide-react';
import TopBar from './TopBar';

const Profile = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  
  const [openToConnect, setOpenToConnect] = useState(true);
  const [ghostMode, setGhostMode] = useState(false);

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="animate-fade-in pb-4" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <TopBar title="Your Profile" subtitle="Manage your presence" />
      
      <div style={{ padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: '32px', overflowY: 'auto' }}>
        
        {/* Hero Card */}
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          padding: '40px 20px 32px',
          backgroundColor: 'rgba(255,255,255,0.015)',
          borderRadius: '32px',
          border: '1px solid rgba(255,255,255,0.04)',
          position: 'relative',
          boxShadow: '0 16px 40px rgba(0,0,0,0.2), inset 0 1px 1px rgba(255,255,255,0.05)'
        }}>
          <img 
            src={currentUser?.avatar} 
            alt="Avatar" 
            style={{ width: '112px', height: '112px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.05)', marginBottom: '16px', border: '2px solid rgba(255,255,255,0.08)', padding: '4px', objectFit: 'cover' }} 
          />
          <h1 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#FFFFFF', letterSpacing: '-0.01em', marginBottom: '4px' }}>{currentUser?.username || 'User'}</h1>
          <p style={{ color: 'var(--accent-blue)', fontSize: '0.9rem', marginBottom: '24px', fontWeight: '500' }}>Active • Near you</p>
          
          <button 
            onClick={() => navigate('/profile/edit')}
            style={{ 
              backgroundColor: 'rgba(255, 255, 255, 0.05)', 
              color: '#FFFFFF', 
              padding: '10px 32px', 
              borderRadius: '24px', 
              fontWeight: '600', 
              fontSize: '0.95rem',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              transition: 'all 0.2s',
              cursor: 'pointer'
            }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'}
          >
            Edit Profile
          </button>
        </div>
        
        {/* Simplified visibility toggles that will later sync with settings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginLeft: '12px', fontWeight: '600' }}>Visibility</h3>
          
          <div style={{ backgroundColor: 'rgba(255,255,255,0.015)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.03)', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
            <div style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <MapPin size={22} color="var(--accent-blue)" strokeWidth={2.5} />
                <span style={{ fontSize: '1.05rem', color: '#FFFFFF', fontWeight: '500' }}>Open to Connect</span>
              </div>
              <label style={{ position: 'relative', display: 'inline-block', width: '48px', height: '26px' }}>
                <input type="checkbox" checked={openToConnect} onChange={() => setOpenToConnect(!openToConnect)} style={{ opacity: 0, width: 0, height: 0 }} />
                <span style={{ position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: openToConnect ? 'var(--accent-blue)' : 'rgba(255,255,255,0.1)', transition: '0.3s', borderRadius: '34px' }}>
                  <span style={{ position: 'absolute', content: '""', height: '22px', width: '22px', left: '2px', bottom: '2px', backgroundColor: 'white', transition: '0.3s', borderRadius: '50%', transform: openToConnect ? 'translateX(22px)' : 'translateX(0)', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }} />
                </span>
              </label>
            </div>
            
            <div style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <Moon size={22} color="var(--accent-purple)" strokeWidth={2.5} />
                <span style={{ fontSize: '1.05rem', color: '#FFFFFF', fontWeight: '500' }}>Ghost Mode</span>
              </div>
              <label style={{ position: 'relative', display: 'inline-block', width: '48px', height: '26px' }}>
                <input type="checkbox" checked={ghostMode} onChange={() => setGhostMode(!ghostMode)} style={{ opacity: 0, width: 0, height: 0 }} />
                <span style={{ position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: ghostMode ? 'var(--accent-purple)' : 'rgba(255,255,255,0.1)', transition: '0.3s', borderRadius: '34px' }}>
                  <span style={{ position: 'absolute', content: '""', height: '22px', width: '22px', left: '2px', bottom: '2px', backgroundColor: 'white', transition: '0.3s', borderRadius: '50%', transform: ghostMode ? 'translateX(22px)' : 'translateX(0)', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }} />
                </span>
              </label>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginLeft: '12px', fontWeight: '600' }}>Settings</h3>
          
          <div style={{ backgroundColor: 'rgba(255,255,255,0.015)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.03)', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
            <button onClick={() => navigate('/settings/notifications')} style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '16px', color: '#FFFFFF', borderBottom: '1px solid rgba(255,255,255,0.03)', textAlign: 'left', cursor: 'pointer', backgroundColor: 'transparent', transition: 'background 0.2s', borderTop: 'none', borderLeft: 'none', borderRight: 'none', width: '100%' }} onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)'} onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
              <Bell size={22} color="rgba(255,255,255,0.4)" strokeWidth={2} />
              <span style={{ fontSize: '1.05rem', fontWeight: '500' }}>Notifications</span>
            </button>
            <button onClick={() => navigate('/settings/privacy')} style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '16px', color: '#FFFFFF', borderBottom: '1px solid rgba(255,255,255,0.03)', textAlign: 'left', cursor: 'pointer', backgroundColor: 'transparent', transition: 'background 0.2s', borderTop: 'none', borderLeft: 'none', borderRight: 'none', width: '100%' }} onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)'} onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
              <Shield size={22} color="rgba(255,255,255,0.4)" strokeWidth={2} />
              <span style={{ fontSize: '1.05rem', fontWeight: '500' }}>Privacy & Safety</span>
            </button>
            <button onClick={() => navigate('/settings/app')} style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '16px', color: '#FFFFFF', textAlign: 'left', cursor: 'pointer', backgroundColor: 'transparent', transition: 'background 0.2s', border: 'none', width: '100%' }} onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)'} onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
              <Settings size={22} color="rgba(255,255,255,0.4)" strokeWidth={2} />
              <span style={{ fontSize: '1.05rem', fontWeight: '500' }}>App Settings</span>
            </button>
          </div>
        </div>

        <button 
          onClick={handleLogout}
          style={{ 
            marginTop: '8px',
            marginBottom: '16px',
            width: '100%', 
            padding: '18px', 
            borderRadius: '24px', 
            backgroundColor: 'rgba(239, 68, 68, 0.05)', 
            color: '#ef4444', 
            fontSize: '1.05rem', 
            fontWeight: '600', 
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            border: '1px solid rgba(239, 68, 68, 0.1)',
            transition: 'background 0.2s',
            cursor: 'pointer'
          }}
          onPointerDown={(e) => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.12)'}
          onPointerUp={(e) => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.05)'}
          onPointerLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.05)'}
        >
          <LogOut size={22} />
          Log Out
        </button>
      </div>
    </div>
  );
};

export default Profile;
