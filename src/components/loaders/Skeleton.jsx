import React from 'react';

// General base skeleton item
export const SkeletonItem = ({ width = '100%', height = '16px', borderRadius = 'var(--radius-xs)', style = {} }) => {
  return (
    <div
      className="shimmer-loader"
      style={{
        width,
        height,
        borderRadius,
        opacity: 0.15,
        ...style
      }}
    />
  );
};

export const CountryCardSkeleton = () => {
  return (
    <div style={styles.card}>
      <SkeletonItem height="180px" borderRadius="var(--radius-md)" />
      <div style={styles.details}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <SkeletonItem width="55%" height="20px" />
          <SkeletonItem width="20%" height="20px" />
        </div>
        <SkeletonItem width="40%" height="14px" />
        <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
          <SkeletonItem width="30%" height="24px" borderRadius="var(--radius-full)" />
          <SkeletonItem width="30%" height="24px" borderRadius="var(--radius-full)" />
          <SkeletonItem width="30%" height="24px" borderRadius="var(--radius-full)" />
        </div>
      </div>
    </div>
  );
};

export const DestinationCardSkeleton = () => {
  return (
    <div style={styles.destinationCard}>
      <SkeletonItem height="150px" borderRadius="var(--radius-md) var(--radius-md) 0 0" />
      <div style={styles.details}>
        <SkeletonItem width="70%" height="18px" />
        <SkeletonItem width="40%" height="12px" />
        <SkeletonItem width="90%" height="14px" style={{ marginTop: '8px' }} />
      </div>
    </div>
  );
};

export const PlannerUISkeleton = () => {
  return (
    <div style={styles.planner}>
      <div style={styles.plannerSidebar}>
        <SkeletonItem height="40px" style={{ marginBottom: '16px' }} />
        <SkeletonItem height="320px" borderRadius="var(--radius-md)" />
      </div>
      <div style={styles.plannerContent}>
        <SkeletonItem width="40%" height="28px" style={{ marginBottom: '20px' }} />
        <SkeletonItem height="120px" borderRadius="var(--radius-md)" style={{ marginBottom: '16px' }} />
        <SkeletonItem height="120px" borderRadius="var(--radius-md)" style={{ marginBottom: '16px' }} />
        <SkeletonItem height="120px" borderRadius="var(--radius-md)" />
      </div>
    </div>
  );
};

export const AIRecommendationsSkeleton = () => {
  return (
    <div style={styles.aiContainer}>
      <SkeletonItem width="30%" height="24px" style={{ marginBottom: '16px' }} />
      <div style={styles.aiGrid}>
        {[1, 2, 3].map(i => (
          <div key={i} style={styles.aiCard}>
            <SkeletonItem width="25%" height="16px" style={{ marginBottom: '8px' }} />
            <SkeletonItem width="80%" height="20px" style={{ marginBottom: '12px' }} />
            <SkeletonItem width="100%" height="45px" style={{ marginBottom: '8px' }} />
            <SkeletonItem width="50%" height="12px" />
          </div>
        ))}
      </div>
    </div>
  );
};

const styles = {
  card: {
    background: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    paddingBottom: '16px',
  },
  destinationCard: {
    background: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    paddingBottom: '12px',
  },
  details: {
    padding: '0 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  planner: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '24px',
  },
  plannerSidebar: {
    padding: '16px',
  },
  plannerContent: {
    padding: '16px',
  },
  aiContainer: {
    width: '100%',
    padding: '16px 0',
  },
  aiGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  aiCard: {
    padding: '16px',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: 'var(--radius-md)',
  }
};
// Add CSS overrides for layout responsiveness in large sizes if needed
if (typeof window !== 'undefined') {
  const mediaQuery = window.matchMedia('(min-width: 768px)');
  if (mediaQuery.matches) {
    styles.planner = {
      display: 'grid',
      gridTemplateColumns: '350px 1fr',
      gap: '32px',
    };
  }
}
