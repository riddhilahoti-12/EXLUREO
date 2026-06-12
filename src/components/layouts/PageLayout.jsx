import React from 'react';
import { Header } from '../common/Header';
import { Footer } from '../common/Footer';

// Re-export from global context so existing imports still work
export { useToastTrigger } from '../../context/ToastContext';

export const PageLayout = ({ children, useContainer = true }) => {
  return (
    <div style={styles.layout}>
      <Header />
      <main style={styles.main} className="animate-fade-in">
        {useContainer ? (
          <div className="container" style={styles.content}>
            {children}
          </div>
        ) : (
          children
        )}
      </main>
      <Footer />
    </div>
  );
};

const styles = {
  layout: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    width: '100%',
    background: 'var(--bg-primary)',
    transition: 'background-color var(--transition-normal)',
  },
  main: {
    flexGrow: 1,
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
  },
  content: {
    paddingTop: 'var(--space-lg)',
    paddingBottom: 'var(--space-2xl)',
    flexGrow: 1,
    width: '100%',
  }
};
