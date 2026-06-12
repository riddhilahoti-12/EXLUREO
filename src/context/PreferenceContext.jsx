import React, { createContext, useContext, useState, useEffect } from 'react';

const PreferenceContext = createContext();

export const PreferenceProvider = ({ children }) => {
  const [preferences, setPreferences] = useState(() => {
    const saved = localStorage.getItem('exlureo-preferences');
    return saved ? JSON.parse(saved) : {
      travelStyle: 'sightseeing', // solo, luxury, family, sightseeing
      maxBudget: 2500,
      seasonPreference: 'all',
      climate: 'all',
      adventureMin: 0
    };
  });

  useEffect(() => {
    localStorage.setItem('exlureo-preferences', JSON.stringify(preferences));
  }, [preferences]);

  const updatePreferences = (newPrefs) => {
    setPreferences(prev => ({
      ...prev,
      ...newPrefs
    }));
  };

  const resetPreferences = () => {
    setPreferences({
      travelStyle: 'sightseeing',
      maxBudget: 2500,
      seasonPreference: 'all',
      climate: 'all',
      adventureMin: 0
    });
  };

  return (
    <PreferenceContext.Provider value={{
      preferences,
      updatePreferences,
      resetPreferences
    }}>
      {children}
    </PreferenceContext.Provider>
  );
};

export const usePreferences = () => {
  const context = useContext(PreferenceContext);
  if (!context) {
    throw new Error('usePreferences must be used within a PreferenceProvider');
  }
  return context;
};
