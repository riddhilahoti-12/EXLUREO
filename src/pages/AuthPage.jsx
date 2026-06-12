import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const slideshowImages = [
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80', // Switzerland
  'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80', // Taj Mahal
  'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80', // Japan
  'https://images.unsplash.com/photo-1528181304800-2f1908c39e63?auto=format&fit=crop&w=1200&q=80'  // Thailand
];

export const AuthPage = () => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const { login, register, loginAsGuest, isLoading, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Background slideshow rotation
  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slideshowImages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(email, password, name);
      }
      navigate('/');
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please verify credentials.');
    }
  };

  const handleGuestMode = async () => {
    setErrorMsg('');
    try {
      await loginAsGuest();
      navigate('/');
    } catch (err) {
      setErrorMsg('Failed to enter as guest.');
    }
  };

  return (
    <div style={styles.container}>
      {/* Slideshow background */}
      {slideshowImages.map((imgUrl, idx) => (
        <div
          key={imgUrl}
          style={{
            ...styles.slide,
            backgroundImage: `url(${imgUrl})`,
            opacity: idx === slideIndex ? 0.35 : 0,
            zIndex: idx === slideIndex ? 1 : 0
          }}
        />
      ))}

      {/* Auth Card */}
      <div style={styles.authCard} className="glass animate-slide-up">
        <div style={styles.header}>
          <span style={{ fontSize: '32px' }}>🧭</span>
          <h1 style={styles.brandTitle} className="gradient-text">EXLUREO</h1>
          <p style={styles.subtitle}>Cinematic Global Travel Discovery & Planning</p>
        </div>

        <div style={styles.tabContainer}>
          <button
            style={{ ...styles.tabBtn, ...(isLogin ? styles.tabBtnActive : {}) }}
            onClick={() => { setIsLogin(true); setErrorMsg(''); }}
          >
            Sign In
          </button>
          <button
            style={{ ...styles.tabBtn, ...(!isLogin ? styles.tabBtnActive : {}) }}
            onClick={() => { setIsLogin(false); setErrorMsg(''); }}
          >
            Sign Up
          </button>
        </div>

        {errorMsg && (
          <div style={styles.errorBanner}>
            <span>⚠️</span> {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          {!isLogin && (
            <div style={styles.inputGroup}>
              <label style={styles.label}>Full Name</label>
              <input
                type="text"
                placeholder="John Doe"
                style={styles.input}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div style={styles.inputGroup}>
            <label style={styles.label}>Email Address</label>
            <input
              type="email"
              placeholder="explorer@exlureo.com"
              style={styles.input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              style={styles.input}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="glow-btn"
            style={styles.submitBtn}
            disabled={isLoading}
          >
            {isLoading ? 'Processing Journey...' : isLogin ? 'Begin Adventure' : 'Register Account'}
          </button>
        </form>

        <div style={styles.divider}>
          <span style={styles.dividerLine} />
          <span style={styles.dividerText}>OR</span>
          <span style={styles.dividerLine} />
        </div>

        {/* Social login and Guest Mode buttons */}
        <div style={styles.socialGrid}>
          <button style={styles.socialBtn} onClick={handleGuestMode}>
            ✨ Enter as Guest (Instant Access)
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    position: 'relative',
    width: '100vw',
    height: '100vh',
    background: '#04020a',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  slide: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    transition: 'opacity 1.5s ease-in-out',
  },
  authCard: {
    position: 'relative',
    zIndex: 10,
    width: '100%',
    maxWidth: '460px',
    padding: '40px',
    borderRadius: 'var(--radius-xl)',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
    margin: '20px',
    boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
  },
  header: {
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '6px',
  },
  brandTitle: {
    fontFamily: 'var(--font-heading)',
    fontSize: '32px',
    fontWeight: '800',
    letterSpacing: '1px',
  },
  subtitle: {
    fontSize: '13px',
    color: 'var(--text-secondary)',
  },
  tabContainer: {
    display: 'flex',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '2px',
  },
  tabBtn: {
    flex: 1,
    background: 'none',
    border: 'none',
    padding: '12px',
    fontSize: '15px',
    fontWeight: '600',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    transition: 'color var(--transition-fast)',
  },
  tabBtnActive: {
    color: 'var(--text-primary)',
    borderBottom: '2px solid var(--accent-color)',
  },
  errorBanner: {
    background: 'rgba(239, 68, 68, 0.1)',
    color: 'var(--danger)',
    padding: '10px 14px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '13px',
    fontWeight: '500',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '12px',
    fontWeight: '600',
    color: 'var(--text-secondary)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  input: {
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid var(--border-color)',
    padding: '12px 16px',
    borderRadius: 'var(--radius-md)',
    color: '#fff',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color var(--transition-fast)',
  },
  submitBtn: {
    width: '100%',
    padding: '14px',
    fontSize: '15px',
    marginTop: '10px',
  },
  divider: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '16px',
  },
  dividerLine: {
    flexGrow: 1,
    height: '1px',
    background: 'var(--border-color)',
  },
  dividerText: {
    fontSize: '12px',
    color: 'var(--text-muted)',
    fontWeight: '600',
  },
  socialGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  socialBtn: {
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid var(--border-color)',
    padding: '12px',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-primary)',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    transition: 'background var(--transition-fast)',
  }
};
