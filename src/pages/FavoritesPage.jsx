import React from 'react';
import { Link } from 'react-router-dom';
import { PageLayout, useToastTrigger } from '../components/layouts/PageLayout';
import { useFavorites } from '../context/FavoritesContext';
import { countryService } from '../services/api/countryService';
import { placeService } from '../services/api/placeService';
import { useAsync } from '../hooks/useAsync';

export const FavoritesPage = () => {
  const { 
    favorites, 
    toggleCountryFavorite, 
    togglePlaceFavorite, 
    compareList, 
    removeFromCompare, 
    clearCompare 
  } = useFavorites();
  
  const toast = useToastTrigger();

  // 1. Fetch all countries to extract wishlisted ones
  const { data: allCountries, isLoading: countriesLoading } = useAsync(
    () => countryService.getCountries(),
    true
  );

  // 2. Fetch all places to extract wishlisted ones
  const { data: allPlaces, isLoading: placesLoading } = useAsync(
    () => placeService.getPlaces(),
    true
  );

  // Derive wishlist datasets
  const wishlistedCountries = allCountries 
    ? allCountries.filter(c => favorites.countries.includes(c.id))
    : [];

  const wishlistedPlaces = allPlaces 
    ? allPlaces.filter(p => favorites.places.includes(p.id))
    : [];

  // Derive comparison list datasets
  const comparedCountries = allCountries
    ? allCountries.filter(c => compareList.includes(c.id))
    : [];

  const handleRemoveCompare = (id, name) => {
    removeFromCompare(id);
    toast.triggerToast(`Removed ${name} from comparisons`, 'info');
  };

  const handleRemoveCountryFav = (id, name) => {
    toggleCountryFavorite(id);
    toast.triggerToast(`Removed ${name} from Wishlist`, 'warning');
  };

  const handleRemovePlaceFav = (id, name) => {
    togglePlaceFavorite(id);
    toast.triggerToast(`Removed ${name} from Wishlist`, 'warning');
  };

  return (
    <PageLayout>
      <div style={styles.header}>
        <h1 style={styles.title} className="gradient-text">My Wishlists & Comparisons</h1>
        <p style={styles.subtitle}>Manage saved destinations, explore saved attractions, and perform side-by-side analysis.</p>
      </div>

      {/* Direct Comparison Section */}
      {comparedCountries.length > 0 && (
        <section style={styles.compareSection} className="glass">
          <div style={styles.compareHeader}>
            <h3>⚖️ Destination Comparison Matrix</h3>
            <button style={styles.clearBtn} onClick={clearCompare}>Clear Matrix</button>
          </div>

          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Metrics / Stats</th>
                  {comparedCountries.map(c => (
                    <th key={c.id} style={styles.thCountryHeader}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>{c.flag} {c.name}</span>
                        <button style={styles.removeCompareBtn} onClick={() => handleRemoveCompare(c.id, c.name)}>&times;</button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={styles.tdLabel}>Continent</td>
                  {comparedCountries.map(c => <td key={c.id} style={styles.td}>{c.continent.toUpperCase()}</td>)}
                </tr>
                <tr>
                  <td style={styles.tdLabel}>Average Rating</td>
                  {comparedCountries.map(c => <td key={c.id} style={{ ...styles.td, color: 'var(--warning)', fontWeight: '700' }}>★ {c.rating}</td>)}
                </tr>
                <tr>
                  <td style={styles.tdLabel}>Estimated Cost</td>
                  {comparedCountries.map(c => <td key={c.id} style={{ ...styles.td, color: 'var(--success)', fontWeight: '700' }}>${c.budget}</td>)}
                </tr>
                <tr>
                  <td style={styles.tdLabel}>Stay Duration</td>
                  {comparedCountries.map(c => <td key={c.id} style={styles.td}>{c.tripDays} Days</td>)}
                </tr>
                <tr>
                  <td style={styles.tdLabel}>Best Season</td>
                  {comparedCountries.map(c => <td key={c.id} style={styles.td}>{c.bestSeason}</td>)}
                </tr>
                <tr>
                  <td style={styles.tdLabel}>Adventure Rating</td>
                  {comparedCountries.map(c => (
                    <td key={c.id} style={styles.td}>
                      <div style={styles.compareBar}>
                        <span>{c.adventureScore}%</span>
                        <div style={styles.track}><div style={{ ...styles.fill, width: `${c.adventureScore}%`, background: 'var(--accent-color)' }} /></div>
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td style={styles.tdLabel}>Luxury Rating</td>
                  {comparedCountries.map(c => (
                    <td key={c.id} style={styles.td}>
                      <div style={styles.compareBar}>
                        <span>{c.luxuryScore}%</span>
                        <div style={styles.track}><div style={{ ...styles.fill, width: `${c.luxuryScore}%`, background: 'var(--accent-secondary)' }} /></div>
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td style={styles.tdLabel}>Actions</td>
                  {comparedCountries.map(c => (
                    <td key={c.id} style={styles.td}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <Link to={`/countries/${c.id}`} className="glow-btn" style={{ padding: '6px 12px', fontSize: '11px' }}>Explore</Link>
                        <Link to={`/planner?country=${c.id}`} style={styles.plannerLink}>Plan</Link>
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Wishlisted Countries Grid */}
      <section style={styles.listSection}>
        <h3 style={styles.sectionHeading}>🌍 Saved Countries ({wishlistedCountries.length})</h3>
        {countriesLoading ? (
          <p>Loading wishlist countries...</p>
        ) : wishlistedCountries.length > 0 ? (
          <div style={styles.grid}>
            {wishlistedCountries.map(c => (
              <div key={c.id} style={styles.card} className="glass glass-interactive">
                <div style={{ ...styles.cardImg, backgroundImage: `url(${c.heroImage})` }}>
                  <button style={styles.trashBtn} onClick={() => handleRemoveCountryFav(c.id, c.name)}>🗑️</button>
                  <span style={styles.cardRating}>★ {c.rating}</span>
                </div>
                <div style={styles.cardBody}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 style={styles.cardTitle}>{c.flag} {c.name}</h4>
                    <span style={styles.cardCost}>${c.budget}</span>
                  </div>
                  <p style={styles.cardMeta}>{c.continent.toUpperCase()} • {c.bestSeason}</p>
                  <div style={styles.cardFooter}>
                    <Link to={`/countries/${c.id}`} className="glow-btn" style={{ padding: '8px 16px', fontSize: '12px', flex: 1, textAlign: 'center' }}>Explore</Link>
                    <Link to={`/planner?country=${c.id}`} style={styles.plannerLink}>Planner</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={styles.emptyCard} className="glass">
            <span>🌍</span>
            <p>You have not saved any countries to your wishlist yet. Discover some on the continent maps!</p>
            <Link to="/continents" className="glow-btn">Discover Countries</Link>
          </div>
        )}
      </section>

      {/* Wishlisted Places Grid */}
      <section style={styles.listSection}>
        <h3 style={styles.sectionHeading}>🏖️ Bookmarked Sights & Attractions ({wishlistedPlaces.length})</h3>
        {placesLoading ? (
          <p>Loading wishlisted sights...</p>
        ) : wishlistedPlaces.length > 0 ? (
          <div style={styles.grid}>
            {wishlistedPlaces.map(p => (
              <div key={p.id} style={styles.card} className="glass glass-interactive">
                <div style={{ ...styles.cardImg, backgroundImage: `url(${p.imageGallery[0]})` }}>
                  <button style={styles.trashBtn} onClick={() => handleRemovePlaceFav(p.id, p.name)}>🗑️</button>
                  <span style={styles.cardRating}>★ {p.rating}</span>
                </div>
                <div style={styles.cardBody}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 style={styles.cardTitle}>{p.name}</h4>
                    <span style={styles.cardCost}>Activity: ${p.budget}</span>
                  </div>
                  <p style={styles.cardMeta}>{p.type} • Best Season: {p.bestMonths}</p>
                  <div style={styles.cardFooter}>
                    <Link to={`/places/${p.id}`} className="glow-btn" style={{ padding: '8px 16px', fontSize: '12px', flex: 1, textAlign: 'center' }}>Explore Place</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={styles.emptyCard} className="glass">
            <span>🏖️</span>
            <p>No individual places of interest have been bookmarked. Explore detailed country pages to add some!</p>
          </div>
        )}
      </section>
    </PageLayout>
  );
};

const styles = {
  header: {
    marginBottom: '32px',
  },
  title: {
    fontFamily: 'var(--font-heading)',
    fontSize: '32px',
    fontWeight: '800',
  },
  subtitle: {
    fontSize: '14px',
    color: 'var(--text-secondary)',
    marginTop: '6px',
  },
  compareSection: {
    padding: '24px',
    borderRadius: 'var(--radius-lg)',
    marginBottom: '40px',
  },
  compareHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '12px',
    marginBottom: '20px',
  },
  clearBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--danger)',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
    minWidth: '600px',
  },
  th: {
    padding: '12px 16px',
    borderBottom: '2px solid var(--border-color)',
    fontSize: '13px',
    fontWeight: '700',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
  },
  thCountryHeader: {
    padding: '12px 16px',
    borderBottom: '2px solid var(--border-color)',
    fontSize: '15px',
    fontWeight: '700',
    color: 'var(--text-primary)',
    minWidth: '200px',
  },
  removeCompareBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    fontSize: '20px',
    cursor: 'pointer',
  },
  tdLabel: {
    padding: '14px 16px',
    borderBottom: '1px solid var(--border-color)',
    fontSize: '13px',
    fontWeight: '600',
    color: 'var(--text-secondary)',
    textTransform: 'uppercase',
  },
  td: {
    padding: '14px 16px',
    borderBottom: '1px solid var(--border-color)',
    fontSize: '14px',
    color: 'var(--text-primary)',
  },
  compareBar: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    fontSize: '11px',
    fontWeight: '600',
  },
  track: {
    height: '4px',
    background: 'var(--border-color)',
    borderRadius: 'var(--radius-full)',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
  listSection: {
    marginBottom: '40px',
  },
  sectionHeading: {
    fontFamily: 'var(--font-heading)',
    fontSize: '20px',
    fontWeight: '700',
    marginBottom: '20px',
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
    height: '300px',
  },
  cardImg: {
    height: '140px',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative',
    display: 'flex',
    justifyContent: 'space-between',
    padding: '12px',
  },
  trashBtn: {
    background: 'rgba(239, 68, 68, 0.25)',
    border: 'none',
    width: '32px',
    height: '32px',
    borderRadius: 'var(--radius-full)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    fontSize: '14px',
    backdropFilter: 'blur(4px)',
  },
  cardRating: {
    position: 'absolute',
    bottom: '12px',
    right: '12px',
    background: 'rgba(3,0,10,0.7)',
    color: '#fff',
    padding: '2px 6px',
    borderRadius: 'var(--radius-xs)',
    fontSize: '11px',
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
    fontSize: '16px',
    fontFamily: 'var(--font-heading)',
    fontWeight: '700',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: '180px',
  },
  cardCost: {
    fontSize: '16px',
    fontWeight: '700',
    color: 'var(--accent-color)',
  },
  cardMeta: {
    fontSize: '12px',
    color: 'var(--text-secondary)',
  },
  cardFooter: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginTop: 'auto',
  },
  plannerLink: {
    fontSize: '13px',
    color: 'var(--text-secondary)',
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  emptyCard: {
    padding: '40px',
    textAlign: 'center',
    borderRadius: 'var(--radius-lg)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
  }
};
