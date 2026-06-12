import React, { createContext, useContext, useState, useEffect } from 'react';

const FavoritesContext = createContext();

export const FavoritesProvider = ({ children }) => {
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('exlureo-favorites');
    return saved ? JSON.parse(saved) : { countries: [], places: [] };
  });

  const [compareList, setCompareList] = useState(() => {
    const saved = localStorage.getItem('exlureo-compare');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('exlureo-favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('exlureo-compare', JSON.stringify(compareList));
  }, [compareList]);

  const toggleCountryFavorite = (countryId) => {
    setFavorites(prev => {
      const isFav = prev.countries.includes(countryId);
      const updatedCountries = isFav
        ? prev.countries.filter(id => id !== countryId)
        : [...prev.countries, countryId];
      return { ...prev, countries: updatedCountries };
    });
  };

  const togglePlaceFavorite = (placeId) => {
    setFavorites(prev => {
      const isFav = prev.places.includes(placeId);
      const updatedPlaces = isFav
        ? prev.places.filter(id => id !== placeId)
        : [...prev.places, placeId];
      return { ...prev, places: updatedPlaces };
    });
  };

  const isCountryFavorite = (countryId) => {
    return favorites.countries.includes(countryId);
  };

  const isPlaceFavorite = (placeId) => {
    return favorites.places.includes(placeId);
  };

  const addToCompare = (countryId) => {
    setCompareList(prev => {
      if (prev.includes(countryId)) return prev;
      if (prev.length >= 3) {
        alert('You can compare a maximum of 3 countries at a time.');
        return prev;
      }
      return [...prev, countryId];
    });
  };

  const removeFromCompare = (countryId) => {
    setCompareList(prev => prev.filter(id => id !== countryId));
  };

  const clearCompare = () => {
    setCompareList([]);
  };

  return (
    <FavoritesContext.Provider value={{
      favorites,
      toggleCountryFavorite,
      togglePlaceFavorite,
      isCountryFavorite,
      isPlaceFavorite,
      compareList,
      addToCompare,
      removeFromCompare,
      clearCompare
    }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};
