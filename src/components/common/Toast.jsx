import React, { useEffect } from 'react';

export const Toast = ({ message, type = 'success', onClose, duration = 3000 }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const getIcon = () => {
    switch (type) {
      case 'error': return '❌';
      case 'warning': return '⚠️';
      case 'info': return 'ℹ️';
      case 'success':
      default:
        return '✨';
    }
  };

  return (
    <div style={{ ...styles.container, ...styles[type] }} className="glass animate-slide-up">
      <span style={styles.icon}>{getIcon()}</span>
      <span style={styles.text}>{message}</span>
      <button style={styles.closeBtn} onClick={onClose}>&times;</button>
    </div>
  );
};

const styles = {
  container: {
    position: 'fixed',
    bottom: '24px',
    right: '24px',
    padding: '12px 20px',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    zIndex: 9999,
    minWidth: '280px',
    maxWidth: '450px',
    boxShadow: 'var(--shadow-lg)',
  },
  icon: {
    fontSize: '18px',
  },
  text: {
    color: 'var(--text-primary)',
    fontSize: '14px',
    fontWeight: '500',
    flexGrow: 1,
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    fontSize: '20px',
    cursor: 'pointer',
    padding: '0 4px',
    lineHeight: 1,
  },
  success: {
    borderLeft: '4px solid var(--success)',
  },
  error: {
    borderLeft: '4px solid var(--danger)',
  },
  warning: {
    borderLeft: '4px solid var(--warning)',
  },
  info: {
    borderLeft: '4px solid var(--info)',
  }
};
