import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import TopBar from './TopBar';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const Toggle = ({ checked, onChange, disabled }) => (
  <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '28px', opacity: disabled ? 0.5 : 1 }}>
    <input type="checkbox" checked={checked} onChange={onChange} disabled={disabled} style={{ opacity: 0, width: 0, height: 0 }} />
    <span style={{ position: 'absolute', cursor: disabled ? 'default' : 'pointer', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: checked ? 'var(--accent-blue, #3b82f6)' : 'rgba(255,255,255,0.1)', transition: '0.3s', borderRadius: '34px' }}>
      <span style={{ position: 'absolute', content: '""', height: '22px', width: '22px', left: '3px', bottom: '3px', backgroundColor: 'white', transition: '0.3s', borderRadius: '50%', transform: checked ? 'translateX(22px)' : 'translateX(0)', boxShadow: checked ? '0 0 10px rgba(255,255,255,0.8)' : 'none' }} />
    </span>
  </label>
);

const SettingsNotifications = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  const [prefs, setPrefs] = useState({
    waveAlerts: true,
    waveAcceptedAlerts: true,
    messageAlerts: true,
    likes: true,
    comments: true,
    messages: true,
    waves: true
  });
  const [loading, setLoading] = useState(true);
  const [saveError, setSaveError] = useState(null);

  useEffect(() => {
    if (!currentUser) return;
    const fetchPrefs = async () => {
      console.log("NOTIFICATION_PREFS_LOAD_START");
      console.log("NOTIFICATION_PREFS_FIRESTORE_PATH: users/" + currentUser.id);
      try {
        const userRef = doc(db, 'users', currentUser.id);
        const docSnap = await getDoc(userRef);
        if (docSnap.exists() && docSnap.data().notificationPreferences) {
          setPrefs({
            waveAlerts: true, 
            waveAcceptedAlerts: true, 
            messageAlerts: true,
            likes: true,
            comments: true,
            messages: true,
            waves: true,
            ...docSnap.data().notificationPreferences
          });
          console.log("NOTIFICATION_PREFS_LOAD_SUCCESS");
        } else {
          console.log("NOTIFICATION_PREFS_LOAD_DEFAULTS_USED");
        }
      } catch (err) {
        console.error("Failed to load preferences", err);
        console.log("NOTIFICATION_PREFS_LOAD_DEFAULTS_USED");
      } finally {
        setLoading(false);
      }
    };
    fetchPrefs();
  }, [currentUser]);

  const handleToggle = async (key, value) => {
    if (!currentUser) return;
    
    console.log("NOTIFICATION_PREFS_TOGGLE_CHANGED", key, value);
    console.log("NOTIFICATION_PREFS_TARGET_USER_ID", currentUser.id);
    console.log("NOTIFICATION_PREFS_FIRESTORE_DOC_PATH", "users/" + currentUser.id);
    console.log("NOTIFICATION_PREFS_SAVE_START");
    
    // Optimistic UI update
    const previousPrefs = { ...prefs };
    const newPrefs = { ...prefs, [key]: value };
    setPrefs(newPrefs);
    setSaveError(null);
    
    try {
      const userRef = doc(db, 'users', currentUser.id);
      await setDoc(userRef, {
        notificationPreferences: newPrefs
      }, { merge: true });
      console.log("NOTIFICATION_PREFS_SAVE_SUCCESS");
    } catch (err) {
      console.log("NOTIFICATION_PREFS_SAVE_ERROR");
      console.error("Failed to save preference", err);
      setPrefs(previousPrefs); // Revert on failure
      setSaveError("Unable to save preference");
    }
  };

  return (
    <div className="animate-fade-in screen-wrapper" style={{ backgroundColor: 'var(--bg-primary, #000)', display: 'flex', flexDirection: 'column', padding: 0 }}>
      <TopBar 
        title="Notifications" subtitle="Control what you get alerted for"
        leftElement={
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate('/profile')} style={{ color: 'var(--text-primary, #fff)', marginRight: '8px' }}>
            <ArrowLeft size={24} />
          </motion.button>
        }
      />

      <div style={{ flex: 1, padding: '20px', display: 'flex', flexDirection: 'column', gap: '32px', overflowY: 'auto' }}>
        
        {saveError && (
          <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '12px 16px', borderRadius: '12px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {saveError}
          </div>
        )}

        <section style={{ opacity: loading ? 0.5 : 1, transition: 'opacity 0.3s', pointerEvents: loading ? 'none' : 'auto' }}>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary, #9ca3af)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', paddingLeft: '8px', fontWeight: '600' }}>In-App Alerts</h3>
          <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.04)', overflow: 'hidden' }}>
            
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <div>
                <div style={{ fontWeight: '500', color: '#FFFFFF', marginBottom: '2px' }}>New wave alerts</div>
                <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)' }}>Get alerted when someone sends you a wave</div>
              </div>
              <Toggle checked={prefs.waveAlerts} onChange={(e) => handleToggle('waveAlerts', e.target.checked)} disabled={loading} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <div>
                <div style={{ fontWeight: '500', color: '#FFFFFF', marginBottom: '2px' }}>Wave accepted alerts</div>
                <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)' }}>Get alerted when someone accepts your wave</div>
              </div>
              <Toggle checked={prefs.waveAcceptedAlerts} onChange={(e) => handleToggle('waveAcceptedAlerts', e.target.checked)} disabled={loading} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px' }}>
              <div>
                <div style={{ fontWeight: '500', color: '#FFFFFF', marginBottom: '2px' }}>New message alerts</div>
                <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)' }}>Get alerted when a new message arrives</div>
              </div>
              <Toggle checked={prefs.messageAlerts} onChange={(e) => handleToggle('messageAlerts', e.target.checked)} disabled={loading} />
            </div>

          </div>
        </section>

        <section style={{ opacity: loading ? 0.5 : 1, transition: 'opacity 0.3s', pointerEvents: loading ? 'none' : 'auto' }}>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary, #9ca3af)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', paddingLeft: '8px', fontWeight: '600' }}>Notification Preferences</h3>
          <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.04)', overflow: 'hidden' }}>
            
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <div>
                <div style={{ fontWeight: '500', color: '#FFFFFF', marginBottom: '2px' }}>Receive Like Notifications</div>
                <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)' }}>Get notified when someone likes your post</div>
              </div>
              <Toggle checked={prefs.likes} onChange={(e) => handleToggle('likes', e.target.checked)} disabled={loading} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <div>
                <div style={{ fontWeight: '500', color: '#FFFFFF', marginBottom: '2px' }}>Receive Comment Notifications</div>
                <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)' }}>Get notified when someone comments on your post</div>
              </div>
              <Toggle checked={prefs.comments} onChange={(e) => handleToggle('comments', e.target.checked)} disabled={loading} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <div>
                <div style={{ fontWeight: '500', color: '#FFFFFF', marginBottom: '2px' }}>Receive Message Notifications</div>
                <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)' }}>Get notified when you receive a message</div>
              </div>
              <Toggle checked={prefs.messages} onChange={(e) => handleToggle('messages', e.target.checked)} disabled={loading} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px' }}>
              <div>
                <div style={{ fontWeight: '500', color: '#FFFFFF', marginBottom: '2px' }}>Receive Wave Notifications</div>
                <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)' }}>Get notified when someone waves at you</div>
              </div>
              <Toggle checked={prefs.waves} onChange={(e) => handleToggle('waves', e.target.checked)} disabled={loading} />
            </div>

          </div>
        </section>

      </div>
    </div>
  );
};

export default SettingsNotifications;
