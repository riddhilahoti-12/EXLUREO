import React from 'react';
import { ThemeProvider } from '../../context/ThemeContext';
import { AuthProvider } from '../../context/AuthContext';
import { FavoritesProvider } from '../../context/FavoritesContext';
import { PlannerProvider } from '../../context/PlannerContext';
import { PreferenceProvider } from '../../context/PreferenceContext';
import { ToastProvider } from '../../context/ToastContext';

export const AppProviders = ({ children }) => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <FavoritesProvider>
          <PlannerProvider>
            <PreferenceProvider>
              <ToastProvider>
                {children}
              </ToastProvider>
            </PreferenceProvider>
          </PlannerProvider>
        </FavoritesProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};
