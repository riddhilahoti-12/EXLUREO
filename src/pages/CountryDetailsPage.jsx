import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { PageLayout, useToastTrigger } from '../components/layouts/PageLayout';
import { countryService } from '../services/api/countryService';
import { placeService } from '../services/api/placeService';
import { useFavorites } from '../context/FavoritesContext';
import { CountryCardSkeleton } from '../components/loaders/Skeleton';
import { useAsync } from '../hooks/useAsync';

export const CountryDetailsPage = () => {
  const { id } = useParams();
  const { toggleCountryFavorite, isCountryFavorite } = useFavorites();
  const toast = useToastTrigger();

  const [activeTab, setActiveTab] = useState('places');

  // 1. Fetch country details
  const { data: country, isLoading: countryLoading, isError: countryError } = useAsync(
    () => countryService.getCountryById(id),
    true,
    [id]
  );

  // 2. Fetch country places
  const { data: places, isLoading: placesLoading } = useAsync(
    () => placeService.getPlacesByCountryId(id),
    true,
    [id]
  );

  // 3. Log to Recently Viewed
  useEffect(() => {
    if (country) {
      try {
        const saved = localStorage.getItem('exlureo-recent-views');
        let list = saved ? JSON.parse(saved) : [];
        // Remove duplicate if exists
        list = list.filter(item => item !== country.id);
        // Add to front
        list.unshift(country.id);
        // Limit to 6 items
        list = list.slice(0, 6);
        localStorage.setItem('exlureo-recent-views', JSON.stringify(list));
      } catch (e) {}
    }
  }, [country]);

  if (countryLoading) {
    return (
      <PageLayout>
        <div style={{ padding: '40px 0' }}>
          <CountryCardSkeleton />
        </div>
      </PageLayout>
    );
  }

  if (countryError || !country) {
    return (
      <PageLayout>
        <div style={styles.errorCard} className="glass">
          <h2>Country Details Not Found</h2>
          <p>The specified destination ID could not be retrieved from the database.</p>
          <Link to="/" className="glow-btn">Back to Dashboard</Link>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout useContainer={false}>
      {/* Cinematic Hero Backdrop */}
      <section style={{ ...styles.hero, backgroundImage: `url(${country.heroImage})` }}>
        <div style={styles.heroOverlay} />
        <div className="container" style={styles.heroContent}>
          <div style={styles.heroHeader}>
            <span style={styles.continentBadge}>{country.continent.toUpperCase()}</span>
            <h1 style={styles.heroTitle}>{country.flag} {country.name}</h1>
            <p style={styles.heroSeason}>🌸 Best Season: {country.bestSeason} • ⏱️ Avg. Stay: {country.tripDays} Days</p>
          </div>
          
          <div style={styles.heroMetaRow}>
            <div style={styles.metaBox} className="glass">
              <span style={styles.metaVal}>★ {country.rating}</span>
              <span style={styles.metaLbl}>User Rating</span>
            </div>
            <div style={styles.metaBox} className="glass">
              <span style={styles.metaVal}>${country.budget}</span>
              <span style={styles.metaLbl}>Est. Cost</span>
            </div>
            <button
              style={{
                ...styles.favBtn,
                background: isCountryFavorite(country.id) ? 'rgba(239,68,68,0.2)' : 'rgba(255,255,255,0.08)',
                borderColor: isCountryFavorite(country.id) ? 'var(--danger)' : 'var(--border-color)'
              }}
              className="glass"
              onClick={() => {
                toggleCountryFavorite(country.id);
                toast.triggerToast(isCountryFavorite(country.id) ? `Removed ${country.name}` : `Wishlisted ${country.name}`, 'success');
              }}
            >
              {isCountryFavorite(country.id) ? '❤️ Saved' : '🤍 Save'}
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="container" style={styles.contentContainer}>
        {/* Radar Scores Grid */}
        <section style={styles.scoresGrid}>
          <div style={styles.scoreItem} className="glass">
            <span style={styles.scoreVal}>{country.popularityScore}%</span>
            <h4 style={styles.scoreTitle}>Popularity Index</h4>
            <div style={styles.scoreTrack}><div style={{ ...styles.scoreFill, width: `${country.popularityScore}%`, background: 'var(--accent-color)' }} /></div>
          </div>
          <div style={styles.scoreItem} className="glass">
            <span style={styles.scoreVal}>{country.adventureScore}%</span>
            <h4 style={styles.scoreTitle}>Adventure level</h4>
            <div style={styles.scoreTrack}><div style={{ ...styles.scoreFill, width: `${country.adventureScore}%`, background: 'var(--accent-secondary)' }} /></div>
          </div>
          <div style={styles.scoreItem} className="glass">
            <span style={styles.scoreVal}>{country.luxuryScore}%</span>
            <h4 style={styles.scoreTitle}>Luxury level</h4>
            <div style={styles.scoreTrack}><div style={{ ...styles.scoreFill, width: `${country.luxuryScore}%`, background: '#ec4899' }} /></div>
          </div>
        </section>

        {/* Dynamic Tab Switcher */}
        <div style={styles.tabBar}>
          <button style={{ ...styles.tabLink, ...(activeTab === 'places' ? styles.tabLinkActive : {}) }} onClick={() => setActiveTab('places')}>
            🏖️ Sights & Places ({places?.length || 0})
          </button>
          <button style={{ ...styles.tabLink, ...(activeTab === 'tips' ? styles.tabLinkActive : {}) }} onClick={() => setActiveTab('tips')}>
            💡 Local Travel Tips
          </button>
        </div>

        {/* Tab Body Contents */}
        {activeTab === 'places' ? (
          <div style={styles.placesList}>
            {placesLoading ? (
              <p>Loading attractions...</p>
            ) : places && places.length > 0 ? (
              <div style={styles.grid}>
                {places.map(p => (
                  <Link key={p.id} to={`/places/${p.id}`} style={styles.placeCard} className="glass glass-interactive">
                    <div style={{ ...styles.placeCardImg, backgroundImage: `url(${p.imageGallery[0]})` }}>
                      <div style={styles.placeType}>{p.type}</div>
                      <div style={styles.placeRating}>★ {p.rating}</div>
                    </div>
                    <div style={styles.placeCardBody}>
                      <h4 style={styles.placeTitle}>{p.name}</h4>
                      <p style={styles.placeDesc}>{p.description.substring(0, 85)}...</p>
                      <div style={styles.placeFooter}>
                        <span style={styles.placeCost}>Activity: ${p.budget}</span>
                        <span style={{ fontSize: '13px', color: 'var(--accent-color)', fontWeight: '600' }}>Details &rarr;</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-secondary)' }}>No sights available for this country.</p>
            )}
          </div>
        ) : (
          <div style={styles.tipsSection} className="glass">
            <h3 style={styles.tipsTitle}>🔑 Local Travel Tips & Advice</h3>
            <p style={styles.tipsIntro}>Prepare yourself with essential checklists before arriving in {country.name}:</p>
            
            <div style={styles.tipsGrid}>
              <div style={styles.tipBox}>
                <h5>☀️ Climate & Season</h5>
                <p>The best time to visit is during <strong>{country.bestSeason}</strong>. Pack layering garments to handle varying temperatures between coastal areas and highlands.</p>
              </div>
              <div style={styles.tipBox}>
                <h5>🚗 Getting Around</h5>
                <p>Public transport is recommended. Consider booking regional passes ahead of time to optimize expenses.</p>
              </div>
              <div style={styles.tipBox}>
                <h5>💰 Payments & Cash</h5>
                <p>While cards are widely accepted at hotels and malls, keep cash on hand for local markets, street snacks, and small tips.</p>
              </div>
              <div style={styles.tipBox}>
                <h5>🛡️ Safety Index</h5>
                <p>{country.name} enjoys high tourist security. Always retain digital copies of passports, visas, and reservations.</p>
              </div>
            </div>
            
            <div style={styles.tipsFooter}>
              <Link to={`/planner?country=${country.id}`} className="glow-btn" style={{ padding: '12px 24px' }}>
                🚀 Launch AI Trip Planner for {country.name}
              </Link>
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
};

const styles = {
  hero: {
    height: '50vh',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative',
    display: 'flex',
    alignItems: 'flex-end',
    borderBottom: '1px solid var(--border-color)',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: 'linear-gradient(to top, rgba(3,0,10,0.9) 0%, rgba(3,0,10,0.3) 100%)',
    zIndex: 1,
  },
  heroContent: {
    position: 'relative',
    zIndex: 2,
    paddingBottom: '40px',
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    gap: '24px',
  },
  heroHeader: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  continentBadge: {
    color: 'var(--accent-color)',
    fontSize: '11px',
    fontWeight: '700',
    letterSpacing: '2px',
  },
  heroTitle: {
    fontFamily: 'var(--font-heading)',
    fontSize: '44px',
    fontWeight: '800',
    color: '#fff',
  },
  heroSeason: {
    fontSize: '15px',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  heroMetaRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  metaBox: {
    padding: '12px 20px',
    borderRadius: 'var(--radius-md)',
    textAlign: 'center',
    minWidth: '100px',
  },
  metaVal: {
    display: 'block',
    fontSize: '18px',
    fontWeight: '700',
    color: '#fff',
  },
  metaLbl: {
    fontSize: '11px',
    color: 'var(--text-secondary)',
  },
  favBtn: {
    border: '1px solid',
    padding: '12px 20px',
    borderRadius: 'var(--radius-md)',
    color: '#fff',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'background var(--transition-fast)',
  },
  contentContainer: {
    paddingTop: '32px',
    paddingBottom: '60px',
  },
  scoresGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '24px',
    marginBottom: '40px',
  },
  scoreItem: {
    padding: '20px',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  scoreVal: {
    fontSize: '26px',
    fontWeight: '800',
    fontFamily: 'var(--font-heading)',
  },
  scoreTitle: {
    fontSize: '13px',
    fontWeight: '600',
    color: 'var(--text-secondary)',
  },
  scoreTrack: {
    height: '6px',
    background: 'var(--border-color)',
    borderRadius: 'var(--radius-full)',
    overflow: 'hidden',
  },
  scoreFill: {
    height: '100%',
  },
  tabBar: {
    display: 'flex',
    borderBottom: '1px solid var(--border-color)',
    gap: '24px',
    marginBottom: '28px',
  },
  tabLink: {
    background: 'none',
    border: 'none',
    padding: '12px 0',
    fontSize: '16px',
    fontWeight: '600',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    transition: 'color var(--transition-fast)',
  },
  tabLinkActive: {
    color: 'var(--text-primary)',
    borderBottom: '2px solid var(--accent-color)',
  },
  placesList: {},
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '24px',
  },
  placeCard: {
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    height: '320px',
  },
  placeCardImg: {
    height: '160px',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative',
    display: 'flex',
    justifyContent: 'space-between',
    padding: '12px',
  },
  placeType: {
    background: 'rgba(3,0,10,0.7)',
    color: '#fff',
    padding: '2px 8px',
    borderRadius: 'var(--radius-xs)',
    fontSize: '11px',
    fontWeight: '700',
    backdropFilter: 'blur(4px)',
    height: 'fit-content',
  },
  placeRating: {
    background: 'rgba(3,0,10,0.7)',
    color: '#fff',
    padding: '2px 8px',
    borderRadius: 'var(--radius-xs)',
    fontSize: '11px',
    fontWeight: '700',
    backdropFilter: 'blur(4px)',
    height: 'fit-content',
  },
  placeCardBody: {
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    flexGrow: 1,
  },
  placeTitle: {
    fontFamily: 'var(--font-heading)',
    fontSize: '16px',
    fontWeight: '700',
  },
  placeDesc: {
    fontSize: '13px',
    color: 'var(--text-secondary)',
    lineHeight: '1.4',
  },
  placeFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto',
  },
  placeCost: {
    fontSize: '13px',
    fontWeight: '600',
    color: 'var(--text-muted)',
  },
  tipsSection: {
    padding: '30px',
    borderRadius: 'var(--radius-lg)',
  },
  tipsTitle: {
    fontFamily: 'var(--font-heading)',
    fontSize: '22px',
    fontWeight: '700',
    marginBottom: '8px',
  },
  tipsIntro: {
    fontSize: '14px',
    color: 'var(--text-secondary)',
    marginBottom: '24px',
  },
  tipsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '24px',
    marginBottom: '30px',
  },
  tipBox: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  tipsFooter: {
    borderTop: '1px solid var(--border-color)',
    paddingTop: '24px',
    display: 'flex',
    justifyContent: 'flex-start',
  },
  errorCard: {
    padding: '45px',
    textAlign: 'center',
    borderRadius: 'var(--radius-lg)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
  }
};
