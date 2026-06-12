import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { PageLayout, useToastTrigger } from '../components/layouts/PageLayout';
import { placeService } from '../services/api/placeService';
import { countryService } from '../services/api/countryService';
import { useFavorites } from '../context/FavoritesContext';
import { CountryCardSkeleton } from '../components/loaders/Skeleton';
import { useAsync } from '../hooks/useAsync';

export const PlaceDetailsPage = () => {
  const { id } = useParams();
  const { togglePlaceFavorite, isPlaceFavorite } = useFavorites();
  const toast = useToastTrigger();

  // Budget Calculator inputs
  const [travelers, setTravelers] = useState(2);
  const [nights, setNights] = useState(3);
  
  // Custom reviews state to demonstrate state updates
  const [customReviews, setCustomReviews] = useState([]);
  const [reviewUser, setReviewUser] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  // 1. Fetch place details
  const { data: place, isLoading: placeLoading, isError: placeError } = useAsync(
    () => placeService.getPlaceById(id),
    true,
    [id]
  );

  // 2. Fetch country details
  const { data: country } = useAsync(
    async () => {
      if (!place) return null;
      return await countryService.getCountryById(place.countryId);
    },
    true,
    [place]
  );

  // Selected image index for the gallery carousel
  const [selectedImgIdx, setSelectedImgIdx] = useState(0);

  const handleAddReview = (e) => {
    e.preventDefault();
    if (!reviewUser || !reviewComment) return;

    const newReview = {
      user: reviewUser,
      rating: reviewRating,
      comment: reviewComment,
      date: 'Just now'
    };

    setCustomReviews(prev => [newReview, ...prev]);
    setReviewUser('');
    setReviewComment('');
    toast.triggerToast('Review submitted successfully!', 'success');
  };

  if (placeLoading) {
    return (
      <PageLayout>
        <div style={{ padding: '40px 0' }}>
          <CountryCardSkeleton />
        </div>
      </PageLayout>
    );
  }

  if (placeError || !place) {
    return (
      <PageLayout>
        <div style={styles.errorCard} className="glass">
          <h2>Attraction Details Not Found</h2>
          <p>The specified place ID could not be loaded from the database.</p>
          <Link to="/" className="glow-btn">Back to Dashboard</Link>
        </div>
      </PageLayout>
    );
  }

  // Combined reviews (mock database + custom submitted)
  const allReviews = [...customReviews, ...(place.reviews || [])];

  // Budget calculations
  const lodgingCost = travelers * nights * (place.suggestedHotels?.[0]?.price || 80);
  const transportCost = travelers * (place.suggestedTransportation.includes('flight') ? 250 : 35);
  const activitiesCost = travelers * place.budget;
  const estimatedTotal = lodgingCost + transportCost + activitiesCost;

  return (
    <PageLayout>
      {/* Back link */}
      {country && (
        <Link to={`/countries/${country.id}`} style={styles.backLink}>
          &larr; Back to {country.name} Overview
        </Link>
      )}

      {/* Hero Visual Section */}
      <div style={styles.visualSection}>
        {/* Left Side: Large Image Preview */}
        <div style={styles.galleryContainer} className="glass">
          <div style={{ ...styles.mainPreview, backgroundImage: `url(${place.imageGallery[selectedImgIdx] || place.imageGallery[0]})` }}>
            <div style={styles.galleryOverlay}>
              <span style={styles.placeTypeTag}>{place.type}</span>
              <button
                style={{
                  ...styles.favBtn,
                  background: isPlaceFavorite(place.id) ? 'var(--danger)' : 'rgba(3,0,10,0.65)'
                }}
                onClick={() => {
                  togglePlaceFavorite(place.id);
                  toast.triggerToast(isPlaceFavorite(place.id) ? `Removed ${place.name}` : `Wishlisted ${place.name}`, 'success');
                }}
              >
                {isPlaceFavorite(place.id) ? '❤️ Wishlisted' : '🤍 Save Place'}
              </button>
            </div>
          </div>
          {/* Thumbnails row */}
          <div style={styles.thumbsRow}>
            {place.imageGallery.map((img, idx) => (
              <button
                key={idx}
                style={{
                  ...styles.thumbBtn,
                  backgroundImage: `url(${img})`,
                  border: selectedImgIdx === idx ? '2px solid var(--accent-color)' : '1px solid var(--border-color)'
                }}
                onClick={() => setSelectedImgIdx(idx)}
              />
            ))}
          </div>
        </div>

        {/* Right Side: Quick info details */}
        <div style={styles.placeDetails} className="glass">
          <h1 style={styles.placeName}>{place.name}</h1>
          <div style={styles.ratingRow}>
            <span style={styles.stars}>★ {place.rating}</span>
            <span style={styles.dot}>•</span>
            <span style={styles.reviewCount}>{allReviews.length} Verified Reviews</span>
          </div>
          <p style={styles.description}>{place.description}</p>

          <div style={styles.metaInfoGrid}>
            <div style={styles.metaCell}>
              <h6>Suggested Months</h6>
              <p>{place.bestMonths}</p>
            </div>
            <div style={styles.metaCell}>
              <h6>Transportation</h6>
              <p>{place.suggestedTransportation}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Layout: Budget Estimator vs. Hotel/Activities */}
      <div style={styles.bottomSection}>
        {/* Left Col: Budget Estimator */}
        <div style={styles.leftCol} className="glass">
          <h3 style={styles.sectionTitle}>💰 Travel Budget Estimator</h3>
          <p style={styles.sectionSubtitle}>Compute the estimated travel expenses for your travel group.</p>
          
          <div style={styles.calculatorInputs}>
            <div style={styles.inputGroup}>
              <label>Number of Travelers</label>
              <input
                type="number"
                min="1"
                max="10"
                value={travelers}
                onChange={(e) => setTravelers(Math.max(1, +e.target.value))}
                style={styles.calcInput}
              />
            </div>
            <div style={styles.inputGroup}>
              <label>Nights of Stay</label>
              <input
                type="number"
                min="1"
                max="30"
                value={nights}
                onChange={(e) => setNights(Math.max(1, +e.target.value))}
                style={styles.calcInput}
              />
            </div>
          </div>

          <div style={styles.calculatorBreakdown}>
            <div style={styles.breakdownRow}>
              <span>🏨 Lodging ({nights} nights, travelers: {travelers})</span>
              <span>${lodgingCost}</span>
            </div>
            <div style={styles.breakdownRow}>
              <span>🚗 Transportation ({place.suggestedTransportation.split(',')[0]})</span>
              <span>${transportCost}</span>
            </div>
            <div style={styles.breakdownRow}>
              <span>🎟️ Attraction & Food expenses</span>
              <span>${activitiesCost}</span>
            </div>
            <div style={{ ...styles.breakdownRow, ...styles.totalRow }}>
              <span>Estimated Cost Profile</span>
              <span style={{ color: 'var(--accent-color)', fontSize: '20px' }}>${estimatedTotal}</span>
            </div>
          </div>
        </div>

        {/* Right Col: Logistics & Hotels */}
        <div style={styles.rightCol} className="glass">
          <h3 style={styles.sectionTitle}>🏨 Suggested Lodging & Landmarks</h3>
          <p style={styles.sectionSubtitle}>Select curated hotels located near {place.name}:</p>
          
          <div style={styles.hotelsList}>
            {place.suggestedHotels.map((hotel, index) => (
              <div key={index} style={styles.hotelItem}>
                <div>
                  <h5 style={styles.hotelName}>{hotel.name}</h5>
                  <span style={styles.hotelClass}>{hotel.class}</span>
                </div>
                <span style={styles.hotelCost}>${hotel.price} / night</span>
              </div>
            ))}
          </div>

          <h4 style={styles.subHeading}>📍 Neighboring Attractions</h4>
          <div style={styles.tagsRow}>
            {place.nearbyAttractions.map((attr, index) => (
              <span key={index} style={styles.tag}>{attr}</span>
            ))}
          </div>

          <h4 style={styles.subHeading}>🎒 Travel Tips</h4>
          <p style={styles.tipsText}>💡 {place.travelTips}</p>
        </div>
      </div>

      {/* Review Section */}
      <section style={styles.reviewSection} className="glass">
        <h3 style={styles.sectionTitle}>💬 Traveler Feedback & Reviews</h3>
        
        <div style={styles.reviewLayout}>
          {/* Submit form */}
          <form onSubmit={handleAddReview} style={styles.reviewForm}>
            <h4>Leave a Review</h4>
            <div style={styles.formGroup}>
              <label>Name</label>
              <input
                type="text"
                placeholder="Your Name"
                style={styles.formInput}
                value={reviewUser}
                onChange={(e) => setReviewUser(e.target.value)}
                required
              />
            </div>
            <div style={styles.formGroup}>
              <label>Rating</label>
              <select
                style={styles.formInput}
                value={reviewRating}
                onChange={(e) => setReviewRating(+e.target.value)}
              >
                <option value="5">5 Stars (Excellent)</option>
                <option value="4">4 Stars (Good)</option>
                <option value="3">3 Stars (Average)</option>
                <option value="2">2 Stars (Poor)</option>
                <option value="1">1 Star (Terrible)</option>
              </select>
            </div>
            <div style={styles.formGroup}>
              <label>Comments</label>
              <textarea
                placeholder="Share details of your experience..."
                rows="4"
                style={{ ...styles.formInput, resize: 'none' }}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="glow-btn" style={{ padding: '10px 20px', fontSize: '13px' }}>
              Publish Review
            </button>
          </form>

          {/* List display */}
          <div style={styles.reviewsList}>
            {allReviews.map((rev, index) => (
              <div key={index} style={styles.reviewCard}>
                <div style={styles.reviewHeader}>
                  <strong style={styles.revUser}>👤 {rev.user}</strong>
                  <span style={styles.revRating}>{'★'.repeat(rev.rating)}</span>
                </div>
                <p style={styles.revComment}>{rev.comment}</p>
                <span style={styles.revDate}>{rev.date || 'Verified Visitor'}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PageLayout>
  );
};

const styles = {
  backLink: {
    display: 'inline-block',
    fontSize: '14px',
    color: 'var(--accent-color)',
    fontWeight: '600',
    marginBottom: '20px',
  },
  visualSection: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '32px',
    marginBottom: '40px',
  },
  galleryContainer: {
    padding: '16px',
    borderRadius: 'var(--radius-lg)',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  mainPreview: {
    height: '350px',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    borderRadius: 'var(--radius-md)',
    position: 'relative',
  },
  galleryOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: 'linear-gradient(to top, rgba(3,0,10,0.5) 0%, transparent 60%)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    padding: '20px',
  },
  placeTypeTag: {
    background: 'var(--gradient-primary)',
    color: '#fff',
    fontSize: '11px',
    fontWeight: '700',
    padding: '4px 10px',
    borderRadius: 'var(--radius-full)',
    textTransform: 'uppercase',
  },
  favBtn: {
    background: 'rgba(3,0,10,0.65)',
    border: 'none',
    color: '#fff',
    padding: '6px 14px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '12px',
    fontWeight: '700',
    cursor: 'pointer',
    backdropFilter: 'blur(4px)',
  },
  thumbsRow: {
    display: 'flex',
    gap: '12px',
    overflowX: 'auto',
  },
  thumbBtn: {
    flex: '0 0 70px',
    height: '50px',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    borderRadius: 'var(--radius-xs)',
    cursor: 'pointer',
  },
  placeDetails: {
    padding: '30px',
    borderRadius: 'var(--radius-lg)',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  placeName: {
    fontFamily: 'var(--font-heading)',
    fontSize: '32px',
    fontWeight: '800',
  },
  ratingRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontSize: '14px',
  },
  stars: {
    color: 'var(--warning)',
    fontWeight: '700',
  },
  dot: {
    color: 'var(--border-color)',
  },
  reviewCount: {
    color: 'var(--text-secondary)',
  },
  description: {
    fontSize: '15px',
    color: 'var(--text-secondary)',
    lineHeight: '1.6',
  },
  metaInfoGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
    borderTop: '1px solid var(--border-color)',
    paddingTop: '20px',
  },
  metaCell: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    h6: {
      fontSize: '11px',
      color: 'var(--text-muted)',
      textTransform: 'uppercase',
    },
    p: {
      fontSize: '14px',
      color: 'var(--text-primary)',
      fontWeight: '600',
    }
  },
  bottomSection: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '32px',
    marginBottom: '40px',
  },
  leftCol: {
    padding: '24px',
    borderRadius: 'var(--radius-lg)',
  },
  rightCol: {
    padding: '24px',
    borderRadius: 'var(--radius-lg)',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  sectionTitle: {
    fontFamily: 'var(--font-heading)',
    fontSize: '20px',
    fontWeight: '700',
  },
  sectionSubtitle: {
    fontSize: '13px',
    color: 'var(--text-secondary)',
    marginTop: '4px',
    marginBottom: '20px',
  },
  calculatorInputs: {
    display: 'flex',
    gap: '16px',
    marginBottom: '20px',
  },
  calcInput: {
    background: 'var(--input-bg)',
    border: '1px solid var(--border-color)',
    padding: '10px 14px',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-primary)',
    fontSize: '14px',
    outline: 'none',
    width: '100%',
  },
  calculatorBreakdown: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    borderTop: '1px solid var(--border-color)',
    paddingTop: '16px',
  },
  breakdownRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '14px',
    color: 'var(--text-secondary)',
  },
  totalRow: {
    borderTop: '1px solid var(--border-color)',
    paddingTop: '12px',
    fontWeight: '700',
    color: 'var(--text-primary)',
  },
  hotelsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  hotelItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 16px',
    borderRadius: 'var(--radius-md)',
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid var(--border-color)',
  },
  hotelName: {
    fontSize: '14px',
    fontWeight: '700',
  },
  hotelClass: {
    fontSize: '11px',
    color: 'var(--text-secondary)',
  },
  hotelCost: {
    fontSize: '14px',
    fontWeight: '700',
    color: 'var(--accent-color)',
  },
  subHeading: {
    fontSize: '15px',
    fontWeight: '700',
    fontFamily: 'var(--font-heading)',
    marginTop: '10px',
  },
  tagsRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '10px',
  },
  tag: {
    fontSize: '12px',
    padding: '6px 12px',
    borderRadius: 'var(--radius-full)',
    background: 'var(--border-color)',
    color: 'var(--text-primary)',
  },
  tipsText: {
    fontSize: '13px',
    color: 'var(--text-secondary)',
    lineHeight: '1.5',
  },
  reviewSection: {
    padding: '30px',
    borderRadius: 'var(--radius-lg)',
    marginBottom: '32px',
  },
  reviewLayout: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '40px',
    marginTop: '20px',
  },
  reviewForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    h4: {
      fontFamily: 'var(--font-heading)',
      fontWeight: '600',
    }
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    label: {
      fontSize: '12px',
      fontWeight: '600',
      color: 'var(--text-secondary)',
    }
  },
  formInput: {
    background: 'var(--input-bg)',
    border: '1px solid var(--border-color)',
    padding: '10px 14px',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-primary)',
    fontSize: '14px',
    outline: 'none',
  },
  reviewsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  reviewCard: {
    padding: '16px',
    borderRadius: 'var(--radius-md)',
    background: 'rgba(255,255,255,0.01)',
    borderBottom: '1px solid var(--border-color)',
  },
  reviewHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '8px',
  },
  revUser: {
    fontSize: '14px',
  },
  revRating: {
    color: 'var(--warning)',
  },
  revComment: {
    fontSize: '14px',
    color: 'var(--text-secondary)',
    lineHeight: '1.4',
  },
  revDate: {
    display: 'block',
    fontSize: '11px',
    color: 'var(--text-muted)',
    marginTop: '8px',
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

if (typeof window !== 'undefined') {
  const mediaQuery = window.matchMedia('(min-width: 768px)');
  if (mediaQuery.matches) {
    styles.visualSection = {
      display: 'grid',
      gridTemplateColumns: '1.3fr 1fr',
      gap: '32px',
      marginBottom: '40px',
    };
    styles.bottomSection = {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '32px',
      marginBottom: '40px',
    };
    styles.reviewLayout = {
      display: 'grid',
      gridTemplateColumns: '320px 1fr',
      gap: '40px',
      marginTop: '20px',
    };
  }
}
