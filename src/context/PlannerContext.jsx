import React, { createContext, useContext, useState, useEffect } from 'react';

const PlannerContext = createContext();

export const PlannerProvider = ({ children }) => {
  const [itineraries, setItineraries] = useState(() => {
    const saved = localStorage.getItem('exlureo-itineraries');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem('exlureo-itineraries', JSON.stringify(itineraries));
  }, [itineraries]);

  const saveItinerary = (itinerary) => {
    setItineraries(prev => ({
      ...prev,
      [itinerary.countryId]: itinerary
    }));
  };

  const deleteItinerary = (countryId) => {
    setItineraries(prev => {
      const updated = { ...prev };
      delete updated[countryId];
      return updated;
    });
  };

  const clearAllItineraries = () => {
    setItineraries({});
  };

  return (
    <PlannerContext.Provider value={{
      itineraries,
      saveItinerary,
      deleteItinerary,
      clearAllItineraries
    }}>
      {children}
    </PlannerContext.Provider>
  );
};

export const usePlanner = () => {
  const context = useContext(PlannerContext);
  if (!context) {
    throw new Error('usePlanner must be used within a PlannerProvider');
  }
  return context;
};
