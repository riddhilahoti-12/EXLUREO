import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check local storage on mount
    const storedUser = localStorage.getItem('exlureo-user');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        setUser(parsed);
        setIsAuthenticated(true);
      } catch (e) {
        localStorage.removeItem('exlureo-user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email, password) => {
    setIsLoading(true);
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));

    if (!email || !password) {
      setIsLoading(false);
      throw new Error('Please fill in all credentials');
    }

    // Basic mock user
    const mockUser = {
      id: 'usr-' + Math.random().toString(36).substring(2, 9),
      name: email.split('@')[0],
      email: email,
      role: 'traveler',
      isGuest: false
    };

    localStorage.setItem('exlureo-user', JSON.stringify(mockUser));
    setUser(mockUser);
    setIsAuthenticated(true);
    setIsLoading(false);
    return mockUser;
  };

  const register = async (email, password, name) => {
    setIsLoading(true);
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));

    if (!email || !password || !name) {
      setIsLoading(false);
      throw new Error('All registration fields are required.');
    }

    const mockUser = {
      id: 'usr-' + Math.random().toString(36).substring(2, 9),
      name: name,
      email: email,
      role: 'traveler',
      isGuest: false
    };

    localStorage.setItem('exlureo-user', JSON.stringify(mockUser));
    setUser(mockUser);
    setIsAuthenticated(true);
    setIsLoading(false);
    return mockUser;
  };

  const loginAsGuest = async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 400));
    
    const guestUser = {
      id: 'guest-' + Math.random().toString(36).substring(2, 9),
      name: 'Guest Explorer',
      email: 'guest@exlureo.com',
      role: 'guest',
      isGuest: true
    };

    localStorage.setItem('exlureo-user', JSON.stringify(guestUser));
    setUser(guestUser);
    setIsAuthenticated(true);
    setIsLoading(false);
    return guestUser;
  };

  const logout = () => {
    localStorage.removeItem('exlureo-user');
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, isLoading, login, register, loginAsGuest, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
