import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageLayout } from '../components/layouts/PageLayout';
import { countryService } from '../services/api/countryService';
import { aiService } from '../services/api/aiService';
import { useFavorites } from '../context/FavoritesContext';
import { usePreferences } from '../context/PreferenceContext';
import { CountryCardSkeleton, AIRecommendationsSkeleton, SkeletonItem } from '../components/loaders/Skeleton';
import { useAsync } from '../hooks/useAsync';
import { useDebounce } from '../hooks/useDebounce';

export const HomePage = () => {
  const navigate = useNavigate();
  const { favorites } = useFavorites();
  const { preferences, updatePreferences } = usePreferences();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [budgetSlider, setBudgetSlider] = useState(preferences.maxBudget || 2500);
  const debouncedSearch = useDebounce(searchQuery, 300);
  
  // 1. Fetch continents and generic groupings
  const { data: homeData, isLoading: groupsLoading, isError: groupsError } = useAsync(
    () => countryService.getHomeDestinations(),
    true
  );

  const { data: continents, isLoading: continentsLoading } = useAsync(
    () => countryService.getContinents(),
    true
  );

  // 2. Fetch AI Recommendations dynamically based on wishlist changes & budget sliders
  const likedList = useMemo(() => favorites.countries, [favorites.countries]);
  
  const fetchRecommendations = () => aiService.getRecommendations(likedList, budgetSlider, preferences);
  const { data: recommendations, isLoading: recoLoading, execute: refreshRecommendations } = useAsync(
    fetchRecommendations,
    true,
    [likedList, budgetSlider, preferences.travelStyle]
  );

  // 3. Search Suggestions Overlay
  const fetchSuggestions = () => {
    if (!debouncedSearch) return Promise.resolve([]);
    return countryService.getCountries({ search: debouncedSearch });
  };
  const { data: searchSuggestions, isLoading: searchLoading } = useAsync(
    fetchSuggestions,
    true,
    [debouncedSearch]
  );

  // Recently Viewed Country IDs stored in LocalStorage
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  useEffect(() => {
    const saved = localStorage.getItem('exlureo-recent-views');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setRecentlyViewed(parsed);
      } catch (e) {}
    }
  }, []);

  const handleBudgetChange = (e) => {
    const val = +e.target.value;
    setBudgetSlider(val);
    updatePreferences({ maxBudget: val });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/continents?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <PageLayout useContainer={false}>
      {/* Hero section */}
      <section style={styles.hero}>
        <div style={styles.heroOverlay} />
        <div className="container" style={styles.heroContent}>
          <span style={styles.heroTagline} className="floating">✨ ADVENTURE AWAITS</span>
          <h1 style={styles.heroTitle}>EXPLORE THE UNEXPLORED</h1>
          <p style={styles.heroSubtitle}>Find custom itineraries and AI-generated packages across 195 countries.</p>
          
          {/* Search form */}
          <form onSubmit={handleSearchSubmit} style={styles.searchForm} className="glass">
            <div style={styles.searchField}>
              <span style={styles.searchIcon}>🔍</span>
              <input
                type="text"
                placeholder="Where to? (e.g. Japan, France, Norway...)"
                style={styles.searchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button type="button" style={styles.clearSearchBtn} onClick={() => setSearchQuery('')}>&times;</button>
              )}
            </div>
            
            <div style={styles.budgetSelector}>
              <span style={styles.budgetLabel}>Budget Under: <strong>${budgetSlider}</strong></span>
              <input
                type="range"
                min="500"
                max="5000"
                step="100"
                value={budgetSlider}
                onChange={handleBudgetChange}
                style={styles.rangeInput}
              />
            </div>
            
            <button type="submit" className="glow-btn" style={styles.searchBtn}>Search</button>

            {/* Instant Suggestions Dropdown */}
            {searchQuery && searchSuggestions && searchSuggestions.length > 0 && (
              <div style={styles.suggestionsBox} className="glass">
                {searchSuggestions.slice(0, 5).map(c => (
                  <Link key={c.id} to={`/countries/${c.id}`} style={styles.suggestionItem}>
                    <span>{c.flag}</span>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={styles.suggestionName}>{c.name}</span>
                      <span style={styles.suggestionMeta}>{c.continent.toUpperCase()} • Rating: {c.rating} ★</span>
                    </div>
                    <span style={styles.suggestionCost}>Est: ${c.budget}</span>
                  </Link>
                ))}
              </div>
            )}
          </form>
        </div>
      </section>

      {/* AI Recommendation Section */}
      <section style={styles.section} className="container animate-slide-up">
        <div style={styles.sectionHeader}>
          <div>
            <h2 style={styles.sectionTitle}>Smart AI Travel Matches</h2>
            <p style={styles.sectionSubtitle}>
              Tailored for you using your active wishlist likes and selected budget filter (${budgetSlider}).
            </p>
          </div>
          <select
            value={preferences.travelStyle}
            onChange={(e) => updatePreferences({ travelStyle: e.target.value })}
            style={styles.selectInput}
          >
            <option value="sightseeing">Sightseeing & Culture</option>
            <option value="adventure">High Outdoor Adventure</option>
            <option value="luxury">Luxury Retreats</option>
            <option value="solo">Backpacker / Solo</option>
          </select>
        </div>

        {recoLoading ? (
          <AIRecommendationsSkeleton />
        ) : recommendations && recommendations.length > 0 ? (
          <div style={styles.recoList}>
            {recommendations.map(({ country, matchReason, reasons }) => (
              <div key={country.id} style={styles.recoCard} className="glass glass-interactive">
                <div style={{ ...styles.recoHero, backgroundImage: `url(${country.heroImage})` }}>
                  <div style={styles.recoBadge}>AI Match</div>
                </div>
                <div style={styles.recoBody}>
                  <div style={styles.recoHeader}>
                    <h3 style={styles.recoTitle}>{country.flag} {country.name}</h3>
                    <span style={styles.recoCost}>${country.budget}</span>
                  </div>
                  <p style={styles.matchReason}>{matchReason}</p>
                  <ul style={styles.recoBulletList}>
                    {reasons.map((r, i) => <li key={i} style={styles.recoBullet}>💡 {r}</li>)}
                  </ul>
                  <div style={styles.recoFooter}>
                    <Link to={`/countries/${country.id}`} className="glow-btn" style={styles.recoBtn}>Explore Details</Link>
                    <Link to={`/planner?country=${country.id}`} style={styles.planBtn}>Plan Itinerary</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={styles.emptyCard} className="glass">
            <span style={{ fontSize: '32px' }}>🧭</span>
            <p style={{ color: 'var(--text-secondary)' }}>Add countries to your wishlist or increase the budget slider to discover matches.</p>
          </div>
        )}
      </section>

      {/* Continent Section */}
      <section style={{ ...styles.section, background: 'var(--bg-secondary)', padding: '60px 0' }}>
        <div className="container">
          <h2 style={styles.sectionTitle}>Explore by Continent</h2>
          <p style={{ ...styles.sectionSubtitle, marginBottom: '30px' }}>Navigate our comprehensive global directory indexing all 195 countries.</p>
          
          {continentsLoading ? (
            <div className="grid-cols-1 grid-cols-3-md" style={{ gap: '20px' }}>
              {[1, 2, 3].map(i => <CountryCardSkeleton key={i} />)}
            </div>
          ) : (
            <div style={styles.continentGrid}>
              {continents?.map(c => (
                <Link key={c.id} to={`/continents?name=${c.id}`} style={styles.continentCard} className="glass glass-interactive">
                  <div style={{ ...styles.continentImg, backgroundImage: `url(${c.image})` }}>
                    <div style={styles.continentOverlay} />
                    <div style={styles.continentText}>
                      <span style={styles.continentCode}>{c.code}</span>
                      <h3 style={styles.continentName}>{c.name}</h3>
                      <p style={styles.continentCount}>{c.count} Countries</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Group Lists Carousels */}
      <section style={styles.section} className="container">
        {groupsLoading ? (
          <div>
            <SkeletonItem height="40px" style={{ marginBottom: '24px' }} />
            <div className="grid-cols-1 grid-cols-4-lg" style={{ gap: '20px' }}>
              {[1, 2, 3, 4].map(i => <CountryCardSkeleton key={i} />)}
            </div>
          </div>
        ) : homeData ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '50px' }}>
            {/* Trending Section */}
            <div>
              <h2 style={styles.carouselHeader}>🔥 Trending Travel Hotspots</h2>
              <div style={styles.carouselRow}>
                {homeData.trending.map(c => (
                  <CountryRowCard key={c.id} country={c} />
                ))}
              </div>
            </div>

            {/* Adventure Section */}
            <div>
              <h2 style={styles.carouselHeader}>🧗 Adventure & Scenic Trails</h2>
              <div style={styles.carouselRow}>
                {homeData.adventure.map(c => (
                  <CountryRowCard key={c.id} country={c} />
                ))}
              </div>
            </div>

            {/* Budget Friendly */}
            <div>
              <h2 style={styles.carouselHeader}>💸 High-Value Budget Escapes</h2>
              <div style={styles.carouselRow}>
                {homeData.budget.map(c => (
                  <CountryRowCard key={c.id} country={c} />
                ))}
              </div>
            </div>

            {/* Luxury stays */}
            <div>
              <h2 style={styles.carouselHeader}>👑 Luxury Spa & Wellness Retreats</h2>
              <div style={styles.carouselRow}>
                {homeData.luxury.map(c => (
                  <CountryRowCard key={c.id} country={c} />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ color: 'var(--danger)' }}>Failed to load destination categories.</div>
        )}
      </section>
    </PageLayout>
  );
};

// Reusable micro country card for carousels
const CountryRowCard = ({ country }) => {
  return (
    <Link to={`/countries/${country.id}`} style={styles.rowCard} className="glass glass-interactive">
      <div style={{ ...styles.rowCardImg, backgroundImage: `url(${country.heroImage})` }}>
        <div style={styles.rowCardRating}>★ {country.rating}</div>
      </div>
      <div style={styles.rowCardBody}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h4 style={styles.rowCardTitle}>{country.flag} {country.name}</h4>
          <span style={styles.rowCardCost}>${country.budget}</span>
        </div>
        <p style={styles.rowCardMeta}>{country.bestSeason} • {country.tripDays} Days</p>
      </div>
    </Link>
  );
};

const styles = {
  hero: {
    height: '65vh',
    minHeight: '480px',
    position: 'relative',
    background: '#07050d',
    backgroundImage: 'url(https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=1200&q=80)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderBottom: '1px solid var(--border-color)',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: 'linear-gradient(to bottom, rgba(3,0,10,0.1) 0%, rgba(3,0,10,0.85) 100%)',
    zIndex: 1,
  },
  heroContent: {
    position: 'relative',
    zIndex: 2,
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
  },
  heroTagline: {
    fontSize: '13px',
    color: 'var(--accent-color)',
    fontWeight: '700',
    letterSpacing: '3px',
  },
  heroTitle: {
    fontFamily: 'var(--font-heading)',
    fontSize: '48px',
    fontWeight: '800',
    color: '#fff',
    letterSpacing: '1px',
    textShadow: '0 4px 12px rgba(0,0,0,0.4)',
  },
  heroSubtitle: {
    fontSize: '16px',
    color: 'rgba(255, 255, 255, 0.75)',
    maxWidth: '550px',
    marginBottom: '20px',
  },
  searchForm: {
    width: '100%',
    maxWidth: '900px',
    padding: '16px 24px',
    borderRadius: 'var(--radius-lg)',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: '20px',
    flexWrap: 'wrap',
    position: 'relative',
  },
  searchField: {
    flex: 2,
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    minWidth: '220px',
    borderRight: '1px solid var(--border-color)',
    paddingRight: '16px',
    position: 'relative',
  },
  searchIcon: {
    fontSize: '18px',
  },
  searchInput: {
    background: 'none',
    border: 'none',
    width: '100%',
    fontSize: '15px',
    color: '#fff',
    outline: 'none',
  },
  clearSearchBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    fontSize: '18px',
    cursor: 'pointer',
  },
  budgetSelector: {
    flex: 1.5,
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    minWidth: '180px',
  },
  budgetLabel: {
    fontSize: '12px',
    color: 'var(--text-secondary)',
  },
  rangeInput: {
    width: '100%',
    accentColor: 'var(--accent-color)',
  },
  searchBtn: {
    padding: '12px 24px',
    fontSize: '15px',
  },
  suggestionsBox: {
    position: 'absolute',
    top: 'calc(100% + 10px)',
    left: 0,
    width: '100%',
    zIndex: 900,
    borderRadius: 'var(--radius-md)',
    maxHeight: '300px',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: 'var(--shadow-lg)',
  },
  suggestionItem: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 16px',
    borderBottom: '1px solid var(--border-color)',
    transition: 'background var(--transition-fast)',
  },
  suggestionName: {
    fontSize: '14px',
    fontWeight: '600',
    color: 'var(--text-primary)',
  },
  suggestionMeta: {
    fontSize: '12px',
    color: 'var(--text-muted)',
  },
  suggestionCost: {
    marginLeft: 'auto',
    fontSize: '13px',
    fontWeight: '700',
    color: 'var(--accent-color)',
  },
  section: {
    padding: '50px 20px',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
    flexWrap: 'wrap',
    gap: '12px',
  },
  sectionTitle: {
    fontFamily: 'var(--font-heading)',
    fontSize: '26px',
    fontWeight: '700',
  },
  sectionSubtitle: {
    fontSize: '14px',
    color: 'var(--text-secondary)',
    marginTop: '4px',
  },
  selectInput: {
    background: 'var(--bg-secondary)',
    color: 'var(--text-primary)',
    border: '1px solid var(--border-color)',
    padding: '8px 16px',
    borderRadius: 'var(--radius-md)',
    outline: 'none',
    fontSize: '14px',
    fontWeight: '600',
  },
  recoList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '24px',
  },
  recoCard: {
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
  },
  recoHero: {
    height: '160px',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative',
  },
  recoBadge: {
    position: 'absolute',
    top: '12px',
    left: '12px',
    background: 'var(--gradient-primary)',
    color: '#fff',
    fontSize: '11px',
    fontWeight: '700',
    padding: '4px 8px',
    borderRadius: 'var(--radius-full)',
    textTransform: 'uppercase',
  },
  recoBody: {
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
    gap: '12px',
  },
  recoHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recoTitle: {
    fontSize: '18px',
    fontFamily: 'var(--font-heading)',
    fontWeight: '700',
  },
  recoCost: {
    fontSize: '18px',
    fontWeight: '700',
    color: 'var(--accent-color)',
  },
  matchReason: {
    fontSize: '13px',
    color: 'var(--accent-secondary)',
    fontWeight: '600',
    background: 'rgba(168, 85, 247, 0.08)',
    padding: '6px 10px',
    borderRadius: 'var(--radius-xs)',
    alignSelf: 'flex-start',
  },
  recoBulletList: {
    listStyle: 'none',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    fontSize: '13px',
    color: 'var(--text-secondary)',
    margin: '4px 0',
  },
  recoBullet: {
    lineHeight: '1.4',
  },
  recoFooter: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginTop: 'auto',
    paddingTop: '12px',
  },
  recoBtn: {
    padding: '8px 16px',
    fontSize: '13px',
  },
  planBtn: {
    fontSize: '13px',
    fontWeight: '600',
    color: 'var(--text-secondary)',
    transition: 'color var(--transition-fast)',
  },
  emptyCard: {
    padding: '40px',
    textAlign: 'center',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
  },
  continentGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: '24px',
  },
  continentCard: {
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    height: '180px',
  },
  continentImg: {
    width: '100%',
    height: '100%',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative',
    display: 'flex',
    alignItems: 'flex-end',
  },
  continentOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: 'linear-gradient(to top, rgba(3,0,10,0.85) 0%, rgba(3,0,10,0.15) 100%)',
    zIndex: 1,
  },
  continentText: {
    position: 'relative',
    zIndex: 2,
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  continentCode: {
    fontSize: '10px',
    fontWeight: '700',
    color: 'var(--accent-color)',
    letterSpacing: '2px',
  },
  continentName: {
    fontSize: '18px',
    color: '#fff',
    fontFamily: 'var(--font-heading)',
    fontWeight: '700',
  },
  continentCount: {
    fontSize: '12px',
    color: 'var(--text-muted)',
  },
  carouselHeader: {
    fontFamily: 'var(--font-heading)',
    fontSize: '20px',
    fontWeight: '700',
    marginBottom: '16px',
  },
  carouselRow: {
    display: 'flex',
    flexDirection: 'row',
    gap: '20px',
    overflowX: 'auto',
    paddingBottom: '16px',
    scrollSnapType: 'x mandatory',
  },
  rowCard: {
    flex: '0 0 280px',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    height: '240px',
    scrollSnapAlign: 'start',
  },
  rowCardImg: {
    height: '150px',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative',
  },
  rowCardRating: {
    position: 'absolute',
    bottom: '8px',
    right: '8px',
    background: 'rgba(3,0,10,0.7)',
    color: '#fff',
    padding: '2px 6px',
    borderRadius: 'var(--radius-xs)',
    fontSize: '12px',
    fontWeight: '600',
  },
  rowCardBody: {
    padding: '14px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    flexGrow: 1,
  },
  rowCardTitle: {
    fontSize: '15px',
    fontWeight: '700',
    fontFamily: 'var(--font-heading)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: '180px',
  },
  rowCardCost: {
    fontSize: '15px',
    fontWeight: '700',
    color: 'var(--accent-color)',
  },
  rowCardMeta: {
    fontSize: '12px',
    color: 'var(--text-secondary)',
  }
};
