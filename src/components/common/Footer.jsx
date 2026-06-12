import React from 'react';

export const Footer = () => {
  return (
    <footer style={styles.footer}>
      <div style={styles.container}>
        <div style={styles.top}>
          <div style={styles.brandCol}>
            <h3 style={styles.logo} className="gradient-text">🧭 EXLUREO</h3>
            <p style={styles.tagline}>AI-Powered Global Itineraries & Immersive Destination Discoveries.</p>
          </div>
          <div style={styles.linksCol}>
            <h4 style={styles.heading}>Explore</h4>
            <ul style={styles.list}>
              <li>Asia</li>
              <li>Europe</li>
              <li>Americas</li>
              <li>Africa</li>
            </ul>
          </div>
          <div style={styles.linksCol}>
            <h4 style={styles.heading}>Features</h4>
            <ul style={styles.list}>
              <li>Smart Planner</li>
              <li>Interactive Map</li>
              <li>Comparison Tool</li>
              <li>AI Insights</li>
            </ul>
          </div>
          <div style={styles.linksCol}>
            <h4 style={styles.heading}>Legal</h4>
            <ul style={styles.list}>
              <li>Privacy Policy</li>
              <li>Terms of Use</li>
              <li>Cookie Settings</li>
              <li>Support</li>
            </ul>
          </div>
        </div>
        <div style={styles.bottom}>
          <p style={styles.copy}>&copy; {new Date().getFullYear()} EXLUREO Inc. All rights reserved.</p>
          <div style={styles.meta}>
            <span>Global Coverage (195 Countries)</span>
            <span style={styles.dot}>•</span>
            <span>Production Grade Frontend Architecture</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

const styles = {
  footer: {
    background: 'var(--bg-secondary)',
    borderTop: '1px solid var(--border-color)',
    padding: '60px 0 30px 0',
    marginTop: 'auto',
    width: '100%',
  },
  container: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '0 var(--space-lg)',
  },
  top: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '40px',
    marginBottom: '40px',
  },
  brandCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    gridColumn: 'span 2',
  },
  logo: {
    fontFamily: 'var(--font-heading)',
    fontSize: '22px',
    fontWeight: '800',
  },
  tagline: {
    fontSize: '14px',
    color: 'var(--text-secondary)',
    lineHeight: '1.6',
    maxWidth: '300px',
  },
  linksCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  heading: {
    fontFamily: 'var(--font-heading)',
    fontSize: '16px',
    fontWeight: '600',
    color: 'var(--text-primary)',
  },
  list: {
    listStyle: 'none',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    fontSize: '14px',
    color: 'var(--text-secondary)',
  },
  bottom: {
    borderTop: '1px solid var(--border-color)',
    paddingTop: '30px',
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '16px',
    fontSize: '13px',
    color: 'var(--text-muted)',
  },
  copy: {
    fontSize: '13px',
  },
  meta: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  dot: {
    color: 'var(--border-color)',
  }
};
