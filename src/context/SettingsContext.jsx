import { createContext, useContext, useState, useEffect } from 'react';

const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState({
    notifications: {
      push: true,
      nearby: true,
      messages: true,
      waves: true,
      quietMode: false,
      quietStart: '22:00',
      quietEnd: '07:00'
    },
    privacy: {
      openToConnect: true,
      ghostMode: false,
      allowMessagesFrom: 'Everyone',
      blockedUsers: []
    },
    app: {
      darkMode: true,
      reduceMotion: false,
      locationServices: true,
      radius: 2
    }
  });

  useEffect(() => {
    const local = localStorage.getItem('connect_settings');
    if (local) {
      setSettings(JSON.parse(local));
    }
  }, []);

  const updateSettings = (domain, key, value) => {
    setSettings(prev => {
      const next = { ...prev, [domain]: { ...prev[domain], [key]: value } };
      localStorage.setItem('connect_settings', JSON.stringify(next));
      return next;
    });
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
