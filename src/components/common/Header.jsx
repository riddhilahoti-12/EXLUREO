import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useFavorites } from '../../context/FavoritesContext';

export const Header = () => {
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, logout } = useAuth();
  const { favorites } = useFavorites();
  const navigate = useNavigate();
  const location = useLocation();

  const totalFavs = (favorites?.countries?.length || 0) + (favorites?.places?.length || 0);

  const isActive = (path) => {
    return location.pathname === path;
  };

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <header style={styles.header} className="glass">
      <div style={styles.container}>
        {/* Logo */}
        <Link to="/" style={styles.logoContainer}>
          <span style={styles.logoIcon}>🧭</span>
          <span style={styles.logoText} className="gradient-text">EXLUREO</span>
        </Link>

        {/* Navigation */}
        <nav style={styles.nav}>
          <Link 
            to="/" 
            style={{ ...styles.navLink, ...(isActive('/') ? styles.navLinkActive : {}) }}
          >
            Dashboard
          </Link>
          <Link 
            to="/continents" 
            style={{ ...styles.navLink, ...(isActive('/continents') ? styles.navLinkActive : {}) }}
          >
            Discover
          </Link>
          <Link 
            to="/planner" 
            style={{ ...styles.navLink, ...(isActive('/planner') ? styles.navLinkActive : {}) }}
          >
            AI Planner
          </Link>
          <Link 
            to="/favorites" 
            style={{ ...styles.navLink, ...(isActive('/favorites') ? styles.navLinkActive : {}) }}
          >
            Wishlist
            {totalFavs > 0 && (
              <span style={styles.badge}>{totalFavs}</span>
            )}
          </Link>
        </nav>

        {/* Actions */}
        <div style={styles.actions}>
          {/* Theme Toggle Button */}
          <button style={styles.iconBtn} onClick={toggleTheme} title="Toggle Dark/Light Mode">
            {theme === 'dark' ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4"/>
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
              </svg>
            )}
          </button>

          {/* User Section */}
          {isAuthenticated ? (
            <div style={styles.userSection}>
              <span style={styles.userName} title={user?.email}>
                👤 {user?.name || 'Explorer'}
              </span>
              <button style={styles.logoutBtn} onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <button style={{ ...styles.logoutBtn, background: 'var(--accent-color)', color: '#fff' }} onClick={() => navigate('/auth')}>
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

const styles = {
  header: {
    position: 'sticky',
    top: 0,
    zIndex: 999,
    width: '100%',
    borderBottom: '1px solid var(--border-color)',
    height: '70px',
    display: 'flex',
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '0 var(--space-lg)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  logoIcon: {
    fontSize: '24px',
  },
  logoText: {
    fontFamily: 'var(--font-heading)',
    fontSize: '24px',
    fontWeight: '800',
    letterSpacing: '0.5px',
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
  },
  navLink: {
    color: 'var(--text-secondary)',
    fontSize: '15px',
    fontWeight: '500',
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 0',
    transition: 'color var(--transition-fast)',
  },
  navLinkActive: {
    color: 'var(--text-primary)',
    fontWeight: '600',
  },
  badge: {
    background: 'var(--accent-color)',
    color: '#fff',
    fontSize: '11px',
    padding: '2px 6px',
    borderRadius: 'var(--radius-full)',
    fontWeight: '700',
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  iconBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '8px',
    borderRadius: 'var(--radius-sm)',
    transition: 'background var(--transition-fast), color var(--transition-fast)',
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  userName: {
    fontSize: '14px',
    color: 'var(--text-primary)',
    fontWeight: '500',
    maxWidth: '120px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  logoutBtn: {
    padding: '6px 12px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-color)',
    background: 'rgba(255,255,255,0.05)',
    color: 'var(--text-primary)',
    fontSize: '13px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'background var(--transition-fast), border-color var(--transition-fast)',
  }
};
// Add responsive rules if possible, but keep inline simple
