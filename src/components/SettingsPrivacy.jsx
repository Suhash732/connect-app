import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, UserX, Flag, MapPin, Moon } from 'lucide-react';
import TopBar from './TopBar';
import { useSettings } from '../context/SettingsContext';

const Toggle = ({ checked, onChange }) => (
  <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '28px' }}>
    <input type="checkbox" checked={checked} onChange={onChange} style={{ opacity: 0, width: 0, height: 0 }} />
    <span style={{ position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: checked ? 'var(--accent-purple)' : 'rgba(255,255,255,0.1)', transition: '0.3s', borderRadius: '34px' }}>
      <span style={{ position: 'absolute', content: '""', height: '22px', width: '22px', left: '3px', bottom: '3px', backgroundColor: 'white', transition: '0.3s', borderRadius: '50%', transform: checked ? 'translateX(22px)' : 'translateX(0)', boxShadow: checked ? '0 0 10px rgba(255,255,255,0.8)' : 'none' }} />
    </span>
  </label>
);

const SettingsPrivacy = () => {
  const navigate = useNavigate();
  const { settings, updateSettings } = useSettings();
  const s = settings.privacy;
  
  const [reportModalOpen, setReportModalOpen] = useState(false);

  const handleUpdate = (key, val) => updateSettings('privacy', key, val);

  return (
    <div className="animate-fade-in screen-wrapper" style={{ backgroundColor: 'var(--bg-primary)', display: 'flex', flexDirection: 'column', padding: 0 }}>
      <TopBar 
        title="Privacy & Safety" subtitle="Manage your visibility and safety"
        leftElement={
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate('/profile')} style={{ color: 'var(--text-primary)', marginRight: '8px' }}>
            <ArrowLeft size={24} />
          </motion.button>
        }
      />

      <div style={{ flex: 1, padding: '20px', display: 'flex', flexDirection: 'column', gap: '32px', overflowY: 'auto' }}>
        
        <section>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', paddingLeft: '8px', fontWeight: '600' }}>Visibility</h3>
          <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.04)', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <div>
                <div style={{ fontWeight: '500', color: '#FFFFFF', marginBottom: '2px' }}><MapPin size={16} style={{display:'inline', marginRight: '6px', color: 'var(--accent-blue)'}}/>Open to Connect</div>
                <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)' }}>Allow nearby users to wave at you</div>
              </div>
              <Toggle checked={s.openToConnect} onChange={(e) => handleUpdate('openToConnect', e.target.checked)} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px' }}>
              <div>
                <div style={{ fontWeight: '500', color: '#FFFFFF', marginBottom: '2px' }}><Moon size={16} style={{display:'inline', marginRight: '6px', color: 'var(--accent-purple)'}}/>Ghost Mode</div>
                <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)' }}>Completely hide yourself from map</div>
              </div>
              <Toggle checked={s.ghostMode} onChange={(e) => handleUpdate('ghostMode', e.target.checked)} />
            </div>
          </div>
        </section>

        <section>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', paddingLeft: '8px', fontWeight: '600' }}>Interactions</h3>
          <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.04)', overflow: 'hidden' }}>
            <div style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontWeight: '500', color: '#FFFFFF', marginBottom: '2px' }}>Allow Messages From</div>
              </div>
              <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>
                Everyone
              </span>
            </div>
          </div>
        </section>

        <section>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', paddingLeft: '8px', fontWeight: '600' }}>Safety</h3>
          <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.04)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <button style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.04)', backgroundColor: 'transparent' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', color: '#FFFFFF' }}>
                <UserX size={20} color="rgba(255,255,255,0.5)" />
                <span style={{ fontWeight: '500' }}>Blocked Users</span>
              </div>
              <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>{s.blockedUsers.length}</span>
            </button>
            <button onClick={() => setReportModalOpen(true)} style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '14px', color: '#ef4444', backgroundColor: 'transparent' }}>
              <Flag size={20} />
              <span style={{ fontWeight: '500' }}>Report a User</span>
            </button>
          </div>
        </section>

      </div>
      
      {/* Report Modal */}
      <AnimatePresence>
        {reportModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} style={{ width: '85%', maxWidth: '340px', backgroundColor: 'var(--bg-secondary)', padding: '24px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: '600', marginBottom: '16px', color: '#EAEAEA' }}>Report User</h3>
              <select style={{ width: '100%', padding: '12px', borderRadius: '12px', backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: 'none', marginBottom: '24px', outline: 'none', fontSize: '1rem' }}>
                <option>Spam or Bot</option>
                <option>Harassment</option>
                <option>Fake Profile</option>
                <option>Inappropriate Content</option>
              </select>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button onClick={() => setReportModalOpen(false)} style={{ flex: 1, padding: '12px', borderRadius: '12px', backgroundColor: 'var(--bg-tertiary)', color: '#EAEAEA', fontWeight: '500' }}>Cancel</button>
                <button 
                  onClick={() => {
                    sessionStorage.setItem('connect_toast', 'Report submitted successfully');
                    setReportModalOpen(false);
                    navigate('/feed');
                  }}
                  style={{ flex: 1, padding: '12px', borderRadius: '12px', backgroundColor: '#ef4444', color: 'white', fontWeight: '600' }}
                >
                  Submit
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SettingsPrivacy;
