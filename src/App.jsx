import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Home, Plus, Users, MessageCircle, User, Bell } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PostProvider } from './context/PostContext';
import { ChatProvider } from './context/ChatContext';
import { SettingsProvider } from './context/SettingsContext';
import { NotificationProvider, useNotifications } from './context/NotificationContext';
import Login from './components/Login';
import Feed from './components/Feed';
import CreatePost from './components/CreatePost';
import ConnectRoom from './components/ConnectRoom';
import Chats from './components/Chats';
import ChatDetail from './components/ChatDetail';
import Profile from './components/Profile';
import EditProfile from './components/EditProfile';
import Sidebar from './components/Sidebar';
import SettingsNotifications from './components/SettingsNotifications';
import SettingsPrivacy from './components/SettingsPrivacy';
import SettingsApp from './components/SettingsApp';
import Notifications from './components/Notifications';
import IncomingWavePopup from './components/IncomingWavePopup';
import './index.css';

const BottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { unreadCount } = useNotifications();
  
  // Hide bottom nav on specific routes
  const hidePaths = ['/create', '/chat/', '/settings/'];
  if (hidePaths.some(path => location.pathname.startsWith(path))) return null;

  const navItems = [
    { id: 'feed', path: '/feed', icon: <Home size={22} className="nav-icon" />, label: 'Home' },
    { id: 'connect', path: '/connect', icon: <Users size={22} className="nav-icon" />, label: 'Connect' },
    { id: 'create', path: '/create', icon: <Plus size={24} />, label: '', special: true },
    { id: 'chats', path: '/chats', icon: <MessageCircle size={22} className="nav-icon" />, label: 'Messages' },
    { id: 'notifications', path: '/notifications', icon: <Bell size={22} className="nav-icon" />, label: 'Alerts' },
    { id: 'profile', path: '/profile', icon: <User size={22} className="nav-icon" />, label: 'Profile' },
  ];

  return (
    <nav className="mobile-bottom-nav">
      {navItems.map((item) => {
        const isActive = location.pathname.startsWith(item.path);
        
        if (item.special) {
          return (
            <div key={item.id} className="nav-item" onClick={() => navigate(item.path)}>
              <div className="nav-item-create">
                {item.icon}
              </div>
            </div>
          );
        }

        return (
          <div 
            key={item.id} 
            className={`nav-item ${isActive ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
            style={{ opacity: isActive ? 1 : 0.6, transition: 'opacity 0.2s cubic-bezier(0.4, 0, 0.2, 1)', position: 'relative' }}
          >
            {item.id === 'notifications' && unreadCount > 0 && (
              <div style={{
                position: 'absolute',
                top: '4px',
                right: 'calc(50% - 16px)',
                backgroundColor: '#ef4444',
                color: 'white',
                fontSize: '0.65rem',
                fontWeight: 'bold',
                padding: '2px 4px',
                borderRadius: '10px',
                minWidth: '16px',
                textAlign: 'center',
                lineHeight: 1,
                border: '2px solid var(--background)'
              }}>
                {unreadCount > 99 ? '99+' : unreadCount}
              </div>
            )}
            {React.cloneElement(item.icon, { 
              color: isActive ? '#FFFFFF' : 'rgba(255,255,255,0.6)',
              strokeWidth: isActive ? 2.5 : 2
            })}
            <span className="nav-label" style={{ color: isActive ? '#FFFFFF' : 'rgba(255,255,255,0.6)', marginTop: '4px', fontSize: '0.65rem', fontWeight: isActive ? '600' : '500' }}>
              {item.label}
            </span>
          </div>
        );
      })}
    </nav>
  );
};

const AnimatedRoutes = () => {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Navigate to="/feed" replace />} />
        <Route path="/feed" element={
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} style={{height: '100%'}}>
            <Feed />
          </motion.div>
        } />
        <Route path="/create" element={
          <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }} transition={{ duration: 0.25 }} style={{height: '100%'}}>
            <CreatePost />
          </motion.div>
        } />
        <Route path="/connect" element={
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} style={{height: '100%'}}>
            <ConnectRoom />
          </motion.div>
        } />
        <Route path="/chats" element={
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} style={{height: '100%'}}>
            <Chats />
          </motion.div>
        } />
        <Route path="/chat/:id" element={
          <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 50 }} transition={{ duration: 0.25 }} style={{height: '100%'}}>
            <ChatDetail />
          </motion.div>
        } />
        <Route path="/profile" element={
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} style={{height: '100%'}}>
            <Profile />
          </motion.div>
        } />
        <Route path="/profile/edit" element={
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }} transition={{ duration: 0.25 }} style={{height: '100%'}}>
            <EditProfile />
          </motion.div>
        } />
        <Route path="/notifications" element={
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} style={{height: '100%'}}>
            <Notifications />
          </motion.div>
        } />
        
        {/* Settings Routes */}
        <Route path="/settings/notifications" element={
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.25 }} style={{height: '100%'}}>
            <SettingsNotifications />
          </motion.div>
        } />
        <Route path="/settings/privacy" element={
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.25 }} style={{height: '100%'}}>
            <SettingsPrivacy />
          </motion.div>
        } />
        <Route path="/settings/app" element={
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.25 }} style={{height: '100%'}}>
            <SettingsApp />
          </motion.div>
        } />
      </Routes>
    </AnimatePresence>
  );
};

const MainApp = () => {
  const { currentUser, loading } = useAuth();
  
  if (loading) return null;

  if (!currentUser) {
    return <Login />;
  }

  return (
    <SettingsProvider>
      <PostProvider>
        <ChatProvider>
          <NotificationProvider>
            <Sidebar />
            <IncomingWavePopup />
            <div className="content-area-wrapper">
              <main className="content-area">
                <AnimatedRoutes />
              </main>
              <BottomNav />
            </div>
          </NotificationProvider>
        </ChatProvider>
      </PostProvider>
    </SettingsProvider>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-wrapper">
          <MainApp />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
