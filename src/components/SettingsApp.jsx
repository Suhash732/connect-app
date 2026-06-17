import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Moon, Activity, Navigation, LogOut, Trash2 } from 'lucide-react';
import TopBar from './TopBar';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';

const Toggle = ({ checked, onChange }) => (
  <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '28px' }}>
    <input type="checkbox" checked={checked} onChange={onChange} style={{ opacity: 0, width: 0, height: 0 }} />
    <span style={{ position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: checked ? 'var(--accent-blue)' : 'rgba(255,255,255,0.1)', transition: '0.3s', borderRadius: '34px' }}>
      <span style={{ position: 'absolute', content: '""', height: '22px', width: '22px', left: '3px', bottom: '3px', backgroundColor: 'white', transition: '0.3s', borderRadius: '50%', transform: checked ? 'translateX(22px)' : 'translateX(0)', boxShadow: checked ? '0 0 10px rgba(255,255,255,0.8)' : 'none' }} />
    </span>
  </label>
);

const SettingsApp = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { settings, updateSettings } = useSettings();
  const s = settings.app;

  const handleUpdate = (key, val) => updateSettings('app', key, val);

  useEffect(() => {
    // Clear any broken inline theme variables left by the old toggle
    document.documentElement.style.removeProperty('--bg-primary');
    document.documentElement.style.removeProperty('--bg-secondary');
    document.documentElement.style.removeProperty('--bg-tertiary');
    document.documentElement.style.removeProperty('--text-primary');
  }, []);

  return (
    <div className="animate-fade-in screen-wrapper" style={{ backgroundColor: 'var(--bg-primary)', display: 'flex', flexDirection: 'column', padding: 0 }}>
      <TopBar 
        title="App Settings" subtitle="Preferences and account"
        leftElement={
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate('/profile')} style={{ color: 'var(--text-primary)', marginRight: '8px' }}>
            <ArrowLeft size={24} />
          </motion.button>
        }
      />

      <div style={{ flex: 1, padding: '20px', display: 'flex', flexDirection: 'column', gap: '32px', overflowY: 'auto' }}>
        
        <section>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', paddingLeft: '8px', fontWeight: '600' }}>General</h3>
          <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.04)', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <div>
                <div style={{ fontWeight: '500', color: '#FFFFFF', marginBottom: '2px' }}><Moon size={16} style={{display:'inline', marginRight: '6px', color: 'var(--accent-purple)'}}/>Theme</div>
              </div>
              <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem', fontWeight: '500' }}>Dark</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px' }}>
              <div>
                <div style={{ fontWeight: '500', color: '#FFFFFF', marginBottom: '2px' }}><Activity size={16} style={{display:'inline', marginRight: '6px', opacity: 0.5}}/>Reduce Motion</div>
                <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)' }}>Disable UI animations for performance</div>
              </div>
              <Toggle checked={s.reduceMotion} onChange={(e) => handleUpdate('reduceMotion', e.target.checked)} />
            </div>
          </div>
        </section>

        <section>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', paddingLeft: '8px', fontWeight: '600' }}>Location</h3>
          <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.04)', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <div>
                <div style={{ fontWeight: '500', color: '#FFFFFF', marginBottom: '2px' }}><Navigation size={16} style={{display:'inline', marginRight: '6px', color: 'var(--accent-blue)'}}/>Location Services</div>
              </div>
              <Toggle checked={s.locationServices} onChange={(e) => handleUpdate('locationServices', e.target.checked)} />
            </div>
            {s.locationServices && (
              <div style={{ padding: '24px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span style={{ fontWeight: '500', color: '#FFFFFF' }}>Radius</span>
                  <span style={{ color: 'var(--accent-blue)', fontWeight: '600' }}>{s.radius} km</span>
                </div>
                <input 
                  type="range" 
                  min="0.1" max="10" step="0.1" 
                  value={s.radius} 
                  onChange={(e) => handleUpdate('radius', parseFloat(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--accent-blue)' }} 
                />
                <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)', marginTop: '12px', textAlign: 'center' }}>
                  You are visible within {s.radius} km
                </div>
              </div>
            )}
          </div>
        </section>

        <section>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', paddingLeft: '8px', fontWeight: '600' }}>Account</h3>
          <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.04)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <button onClick={() => logout()} style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '14px', color: '#FFFFFF', borderBottom: '1px solid rgba(255,255,255,0.04)', textAlign: 'left', backgroundColor: 'transparent' }}>
              <LogOut size={20} color="rgba(255,255,255,0.5)" />
              <span style={{ fontWeight: '500' }}>Log Out</span>
            </button>
            <button onClick={() => logout()} style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '14px', color: '#ef4444', textAlign: 'left', backgroundColor: 'transparent' }}>
              <Trash2 size={20} />
              <span style={{ fontWeight: '500' }}>Delete Account</span>
            </button>
          </div>
        </section>

      </div>
    </div>
  );
};

export default SettingsApp;
