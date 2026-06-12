import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { PageLayout, useToastTrigger } from '../components/layouts/PageLayout';
import { countryService } from '../services/api/countryService';
import { useFavorites } from '../context/FavoritesContext';
import { CountryCardSkeleton } from '../components/loaders/Skeleton';
import { useAsync } from '../hooks/useAsync';

export const ContinentPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const continentParam = searchParams.get('name') || 'all';
  const searchParam = searchParams.get('search') || '';
  
  const { toggleCountryFavorite, isCountryFavorite, addToCompare, compareList } = useFavorites();
  const toast = useToastTrigger();

  // Filter states
  const [searchQuery, setSearchQuery] = useState(searchParam);
  const [maxBudget, setMaxBudget] = useState(4000);
  const [minRating, setMinRating] = useState(0);
  const [adventureMin, setAdventureMin] = useState(0);
  const [luxuryMin, setLuxuryMin] = useState(0);
  const [season, setSeason] = useState('all');

  // Load active continent details
  const fetchContinentDetails = async () => {
    if (continentParam === 'all') return null;
    const list = await countryService.getContinents();
    return list.find(c => c.id === continentParam);
  };
  const { data: continentDetails } = useAsync(fetchContinentDetails, true, [continentParam]);

  // Sync state with url parameter searches
  useEffect(() => {
    setSearchQuery(searchParam);
  }, [searchParam]);

  // Fetch filtered countries list
  const filterParams = useMemo(() => ({
    continent: continentParam,
    search: searchQuery,
    maxBudget,
    minRating,
    adventureLevel: adventureMin,
    luxuryLevel: luxuryMin,
    season
  }), [continentParam, searchQuery, maxBudget, minRating, adventureMin, luxuryMin, season]);

  const { data: countries, isLoading, isError, execute: reloadCountries } = useAsync(
    () => countryService.getCountries(filterParams),
    true,
    [filterParams]
  );

  const handleClearFilters = () => {
    setSearchQuery('');
    setMaxBudget(4000);
    setMinRating(0);
    setAdventureMin(0);
    setLuxuryMin(0);
    setSeason('all');
    setSearchParams({});
  };

  const handleAddToCompare = (countryId, countryName) => {
    addToCompare(countryId);
    toast.triggerToast(`Added ${countryName} to comparison grid`, 'info');
  };

  return (
    <PageLayout>
      {/* Header Banner */}
      <div style={styles.banner} className="glass">
        {continentDetails ? (
          <div style={{ ...styles.bannerBg, backgroundImage: `url(${continentDetails.image})` }}>
            <div style={styles.bannerOverlay} />
            <div style={styles.bannerText}>
              <h1 style={styles.bannerTitle}>{continentDetails.name}</h1>
              <p style={styles.bannerDesc}>{continentDetails.description}</p>
            </div>
          </div>
        ) : (
          <div style={styles.genericBanner}>
            <h1 style={styles.bannerTitle}>
              {searchQuery ? `Search Results: "${searchQuery}"` : 'Global Travel Discovery'}
            </h1>
            <p style={styles.bannerDesc}>Explore destinations across all continents, filtered by budgets and scores.</p>
          </div>
        )}
      </div>

      {/* Main Grid Section */}
      <div style={styles.contentLayout}>
        {/* Sidebar Filters */}
        <aside style={styles.sidebar} className="glass">
          <div style={styles.sidebarHeader}>
            <h3 style={styles.sidebarTitle}>Filters</h3>
            <button style={styles.clearBtn} onClick={handleClearFilters}>Reset All</button>
          </div>

          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Search Keywords</label>
            <input
              type="text"
              placeholder="Country or city..."
              style={styles.filterInput}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Max Budget per Trip: <strong>${maxBudget}</strong></label>
            <input
              type="range"
              min="500"
              max="4000"
              step="100"
              value={maxBudget}
              onChange={(e) => setMaxBudget(+e.target.value)}
              style={styles.rangeInput}
            />
          </div>

          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Min Star Rating: {minRating > 0 ? `${minRating} ★` : 'Any'}</label>
            <select
              style={styles.selectInput}
              value={minRating}
              onChange={(e) => setMinRating(+e.target.value)}
            >
              <option value="0">Any rating</option>
              <option value="4">4.0+ ★</option>
              <option value="4.5">4.5+ ★</option>
              <option value="4.8">4.8+ ★</option>
            </select>
          </div>

          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Best Season</label>
            <select
              style={styles.selectInput}
              value={season}
              onChange={(e) => setSeason(e.target.value)}
            >
              <option value="all">Any season</option>
              <option value="jan">January</option>
              <option value="mar">March</option>
              <option value="jun">June</option>
              <option value="sep">September</option>
              <option value="dec">December</option>
            </select>
          </div>

          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Min Adventure Score: {adventureMin}</label>
            <input
              type="range"
              min="0"
              max="100"
              value={adventureMin}
              onChange={(e) => setAdventureMin(+e.target.value)}
              style={styles.rangeInput}
            />
          </div>

          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Min Luxury Score: {luxuryMin}</label>
            <input
              type="range"
              min="0"
              max="100"
              value={luxuryMin}
              onChange={(e) => setLuxuryMin(+e.target.value)}
              style={styles.rangeInput}
            />
          </div>
        </aside>

        {/* Countries Display Grid */}
        <div style={styles.mainGrid}>
          {isLoading ? (
            <div style={styles.grid}>
              {[1, 2, 3, 4, 5, 6].map(i => <CountryCardSkeleton key={i} />)}
            </div>
          ) : isError ? (
            <div style={styles.errorCard} className="glass">
              <span style={{ fontSize: '32px' }}>⚠️</span>
              <h3 style={{ color: 'var(--danger)' }}>Network Error</h3>
              <p style={{ color: 'var(--text-secondary)' }}>Failed to load countries. Please click below to retry.</p>
              <button className="glow-btn" onClick={reloadCountries}>Retry Request</button>
            </div>
          ) : countries && countries.length > 0 ? (
            <div style={styles.grid}>
              {countries.map(c => (
                <div key={c.id} style={styles.card} className="glass glass-interactive animate-slide-up">
                  {/* Card Banner Image */}
                  <div style={{ ...styles.cardImg, backgroundImage: `url(${c.heroImage})` }}>
                    <div style={styles.cardHeaderActions}>
                      <button 
                        style={styles.favBtn} 
                        onClick={() => {
                          toggleCountryFavorite(c.id);
                          toast.triggerToast(isCountryFavorite(c.id) ? `Removed ${c.name} from Wishlist` : `Saved ${c.name} to Wishlist`, 'success');
                        }}
                      >
                        {isCountryFavorite(c.id) ? '❤️' : '🤍'}
                      </button>
                      <button
                        style={{ 
                          ...styles.compareBtn, 
                          background: compareList.includes(c.id) ? 'var(--accent-secondary)' : 'rgba(3,0,10,0.65)' 
                        }}
                        onClick={() => handleAddToCompare(c.id, c.name)}
                      >
                        {compareList.includes(c.id) ? '✓ Compared' : '+ Compare'}
                      </button>
                    </div>
                    <div style={styles.cardRating}>★ {c.rating}</div>
                  </div>

                  {/* Card Details Body */}
                  <div style={styles.cardBody}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={styles.cardTitle}>{c.flag} {c.name}</h3>
                      <span style={styles.cardCost}>${c.budget}</span>
                    </div>
                    <p style={styles.cardContinent}>{c.continent.toUpperCase()} • {c.bestSeason}</p>
                    
                    {/* Score Bar Indicators */}
                    <div style={styles.scoreBarGroup}>
                      <div style={styles.scoreRow}>
                        <span style={styles.scoreLabel}>Adventure</span>
                        <div style={styles.track}>
                          <div style={{ ...styles.fill, width: `${c.adventureScore}%`, background: 'var(--accent-color)' }} />
                        </div>
                      </div>
                      <div style={styles.scoreRow}>
                        <span style={styles.scoreLabel}>Luxury</span>
                        <div style={styles.track}>
                          <div style={{ ...styles.fill, width: `${c.luxuryScore}%`, background: 'var(--accent-secondary)' }} />
                        </div>
                      </div>
                    </div>

                    <div style={styles.cardFooter}>
                      <Link to={`/countries/${c.id}`} className="glow-btn" style={styles.exploreBtn}>Explore</Link>
                      <Link to={`/planner?country=${c.id}`} style={styles.plannerLink}>Planner</Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={styles.emptyCard} className="glass">
              <span style={{ fontSize: '32px' }}>🔍</span>
              <h3>No Countries Found</h3>
              <p style={{ color: 'var(--text-secondary)' }}>Try broadening your search keywords or resetting your budget slider options.</p>
              <button className="secondary-btn" onClick={handleClearFilters}>Reset All Filters</button>
            </div>
          )}
        </div>
      </div>
    </PageLayout>
  );
};

const styles = {
  banner: {
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    height: '220px',
    marginBottom: '32px',
  },
  bannerBg: {
    width: '100%',
    height: '100%',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  bannerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: 'linear-gradient(to right, rgba(3,0,10,0.85) 0%, rgba(3,0,10,0.2) 100%)',
    zIndex: 1,
  },
  bannerText: {
    position: 'relative',
    zIndex: 2,
    padding: '0 40px',
    maxWidth: '600px',
  },
  genericBanner: {
    padding: '40px',
    background: 'var(--bg-secondary)',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  bannerTitle: {
    fontFamily: 'var(--font-heading)',
    fontSize: '36px',
    fontWeight: '800',
    color: '#fff',
  },
  bannerDesc: {
    color: 'var(--text-secondary)',
    fontSize: '15px',
    marginTop: '6px',
  },
  contentLayout: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '32px',
  },
  sidebar: {
    padding: '24px',
    borderRadius: 'var(--radius-lg)',
    height: 'fit-content',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  sidebarHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '12px',
  },
  sidebarTitle: {
    fontFamily: 'var(--font-heading)',
    fontSize: '18px',
    fontWeight: '700',
  },
  clearBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--accent-color)',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  filterGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  filterLabel: {
    fontSize: '12px',
    fontWeight: '600',
    color: 'var(--text-secondary)',
    textTransform: 'uppercase',
  },
  filterInput: {
    background: 'var(--input-bg)',
    border: '1px solid var(--border-color)',
    padding: '10px 14px',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-primary)',
    fontSize: '14px',
    outline: 'none',
  },
  rangeInput: {
    width: '100%',
    accentColor: 'var(--accent-color)',
  },
  selectInput: {
    background: 'var(--bg-secondary)',
    color: 'var(--text-primary)',
    border: '1px solid var(--border-color)',
    padding: '10px',
    borderRadius: 'var(--radius-md)',
    outline: 'none',
    fontSize: '14px',
  },
  mainGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '24px',
  },
  card: {
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    height: '380px',
  },
  cardImg: {
    height: '180px',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative',
    display: 'flex',
    justifyContent: 'space-between',
    padding: '12px',
  },
  cardHeaderActions: {
    display: 'flex',
    justifyContent: 'space-between',
    width: '100%',
    height: 'fit-content',
  },
  favBtn: {
    background: 'rgba(3,0,10,0.65)',
    border: 'none',
    width: '32px',
    height: '32px',
    borderRadius: 'var(--radius-full)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    fontSize: '16px',
    backdropFilter: 'blur(4px)',
  },
  compareBtn: {
    border: 'none',
    color: '#fff',
    padding: '4px 10px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '11px',
    fontWeight: '700',
    cursor: 'pointer',
    backdropFilter: 'blur(4px)',
  },
  cardRating: {
    position: 'absolute',
    bottom: '12px',
    right: '12px',
    background: 'rgba(3,0,10,0.7)',
    color: '#fff',
    padding: '4px 8px',
    borderRadius: 'var(--radius-xs)',
    fontSize: '12px',
    fontWeight: '600',
  },
  cardBody: {
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
    gap: '8px',
  },
  cardTitle: {
    fontSize: '17px',
    fontFamily: 'var(--font-heading)',
    fontWeight: '700',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: '180px',
  },
  cardCost: {
    fontSize: '17px',
    fontWeight: '700',
    color: 'var(--accent-color)',
  },
  cardContinent: {
    fontSize: '12px',
    color: 'var(--text-secondary)',
  },
  scoreBarGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    margin: '4px 0',
  },
  scoreRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
  },
  scoreLabel: {
    fontSize: '10px',
    color: 'var(--text-muted)',
    width: '60px',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  track: {
    flexGrow: 1,
    height: '4px',
    background: 'var(--border-color)',
    borderRadius: 'var(--radius-full)',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
  cardFooter: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginTop: 'auto',
  },
  exploreBtn: {
    padding: '8px 16px',
    fontSize: '13px',
    flex: 1.2,
    textAlign: 'center',
  },
  plannerLink: {
    fontSize: '13px',
    color: 'var(--text-secondary)',
    fontWeight: '600',
    flex: 0.8,
    textAlign: 'center',
  },
  emptyCard: {
    padding: '60px',
    textAlign: 'center',
    borderRadius: 'var(--radius-lg)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
  },
  errorCard: {
    padding: '40px',
    textAlign: 'center',
    borderRadius: 'var(--radius-lg)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
  }
};

if (typeof window !== 'undefined') {
  const mediaQuery = window.matchMedia('(min-width: 768px)');
  if (mediaQuery.matches) {
    styles.contentLayout = {
      display: 'grid',
      gridTemplateColumns: '280px 1fr',
      gap: '32px',
    };
  }
}
