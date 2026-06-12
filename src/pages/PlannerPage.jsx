import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageLayout, useToastTrigger } from '../components/layouts/PageLayout';
import { countryService } from '../services/api/countryService';
import { plannerService } from '../services/api/plannerService';
import { usePlanner } from '../context/PlannerContext';
import { PlannerUISkeleton } from '../components/loaders/Skeleton';
import { useAsync } from '../hooks/useAsync';

export const PlannerPage = () => {
  const [searchParams] = useSearchParams();
  const countryQueryParam = searchParams.get('country') || '';
  
  const { itineraries, saveItinerary, deleteItinerary } = usePlanner();
  const toast = useToastTrigger();

  // Selected country and configurations
  const [selectedCountryId, setSelectedCountryId] = useState('');
  const [tripDays, setTripDays] = useState(7);
  const [travelStyle, setTravelStyle] = useState('sightseeing');
  const [budgetLimit, setBudgetLimit] = useState(2000);

  // Active itinerary output
  const [activeItinerary, setActiveItinerary] = useState(null);

  // 1. Fetch all countries to populate dropdown index
  const { data: countries, isLoading: countriesLoading } = useAsync(
    () => countryService.getCountries(),
    true
  );

  // Sync state if country is passed in URL
  useEffect(() => {
    if (countries && countryQueryParam) {
      const found = countries.find(c => c.id === countryQueryParam);
      if (found) {
        setSelectedCountryId(found.id);
        setTripDays(found.tripDays || 7);
        setBudgetLimit(found.budget || 2000);
      }
    }
  }, [countries, countryQueryParam]);

  // Load saved itinerary if exists
  useEffect(() => {
    if (selectedCountryId && itineraries[selectedCountryId]) {
      setActiveItinerary(itineraries[selectedCountryId]);
    } else {
      setActiveItinerary(null);
    }
  }, [selectedCountryId, itineraries]);

  // 2. Generate Itinerary Execution
  const handleGenerate = async () => {
    if (!selectedCountryId) {
      toast.triggerToast('Please select a country to plan.', 'warning');
      return;
    }
    const country = countries.find(c => c.id === selectedCountryId);
    
    try {
      toast.triggerToast('AI is mapping routes and accommodations...', 'info');
      // Set short delay simulation
      const result = await plannerService.generateItinerary(country, tripDays, travelStyle, budgetLimit);
      setActiveItinerary(result);
      toast.triggerToast(`Itinerary mapped for ${country.name}!`, 'success');
    } catch (err) {
      toast.triggerToast(err.message || 'Failed to generate itinerary.', 'error');
    }
  };

  const handleSave = () => {
    if (!activeItinerary) return;
    saveItinerary(activeItinerary);
    toast.triggerToast(`Trip schedule for ${activeItinerary.countryName} saved!`, 'success');
  };

  const handleDelete = () => {
    if (!selectedCountryId) return;
    deleteItinerary(selectedCountryId);
    setActiveItinerary(null);
    toast.triggerToast('Saved itinerary deleted.', 'warning');
  };

  return (
    <PageLayout>
      <div style={styles.header}>
        <h1 style={styles.title} className="gradient-text">Smart AI Travel Planner</h1>
        <p style={styles.subtitle}>Enter your specifications and let the AI map out your lodging, transport routes, and calendar schedule.</p>
      </div>

      <div style={styles.plannerLayout}>
        {/* Left Side Panel: Configurations */}
        <aside style={styles.configCard} className="glass">
          <h3 style={styles.panelTitle}>Plan Configuration</h3>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Select Target Country</label>
            {countriesLoading ? (
              <p>Loading countries...</p>
            ) : (
              <select
                style={styles.select}
                value={selectedCountryId}
                onChange={(e) => setSelectedCountryId(e.target.value)}
              >
                <option value="">-- Choose Destination --</option>
                {countries?.map(c => (
                  <option key={c.id} value={c.id}>{c.flag} {c.name}</option>
                ))}
              </select>
            )}
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Duration: <strong>{tripDays} Days</strong></label>
            <input
              type="range"
              min="3"
              max="14"
              value={tripDays}
              onChange={(e) => setTripDays(+e.target.value)}
              style={styles.rangeInput}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Travel Theme</label>
            <select
              style={styles.select}
              value={travelStyle}
              onChange={(e) => setTravelStyle(e.target.value)}
            >
              <option value="sightseeing">Culture & Sightseeing</option>
              <option value="adventure">High Wilderness & Hike</option>
              <option value="luxury">Luxury Stays & Spas</option>
              <option value="solo">Backpacker & Solo Route</option>
            </select>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Max Budget Allowance: <strong>${budgetLimit}</strong></label>
            <input
              type="range"
              min="500"
              max="5000"
              step="100"
              value={budgetLimit}
              onChange={(e) => setBudgetLimit(+e.target.value)}
              style={styles.rangeInput}
            />
          </div>

          <button 
            className="glow-btn" 
            style={styles.generateBtn} 
            onClick={handleGenerate}
            disabled={!selectedCountryId}
          >
            🧠 Generate Custom Schedule
          </button>

          {activeItinerary && itineraries[selectedCountryId] && (
            <button 
              className="secondary-btn" 
              style={{ ...styles.generateBtn, background: 'rgba(239, 68, 68, 0.08)', color: 'var(--danger)', borderColor: 'rgba(239,68,68,0.2)' }}
              onClick={handleDelete}
            >
              🗑️ Delete Saved Itinerary
            </button>
          )}
        </aside>

        {/* Right Side Panel: Output Itinerary */}
        <section style={styles.itineraryContent}>
          {activeItinerary ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
              {/* Cost Header Card */}
              <div 
                style={{ 
                  ...styles.statusBanner, 
                  background: activeItinerary.isOverBudget 
                    ? 'rgba(239, 68, 68, 0.08)' 
                    : 'rgba(16, 185, 129, 0.08)',
                  borderColor: activeItinerary.isOverBudget 
                    ? 'var(--danger)' 
                    : 'var(--success)'
                }}
                className="glass"
              >
                <div style={styles.bannerCostRow}>
                  <div>
                    <h3 style={{ fontFamily: 'var(--font-heading)', fontWeight: '700' }}>
                      {activeItinerary.countryName} Itinerary
                    </h3>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                      Accommodations: {activeItinerary.accommodationTier} • Transport: {activeItinerary.transportMethod}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={styles.bannerCostVal}>${activeItinerary.costs.total}</span>
                    <span style={styles.bannerCostLbl}>Est. Combined Cost</span>
                  </div>
                </div>

                <div style={styles.budgetStatus}>
                  {activeItinerary.isOverBudget ? (
                    <p style={{ color: 'var(--danger)', fontWeight: '600' }}>
                      ⚠️ EXCEEDS BUDGET: Your planned trip is over by ${activeItinerary.costs.total - activeItinerary.budgetLimit}.
                    </p>
                  ) : (
                    <p style={{ color: 'var(--success)', fontWeight: '600' }}>
                      🎉 WITHIN BUDGET: Under budget allowance by ${activeItinerary.budgetLimit - activeItinerary.costs.total}!
                    </p>
                  )}
                </div>

                <div style={styles.adviceBox}>
                  <h5 style={{ fontWeight: '700', fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-primary)', marginBottom: '6px' }}>
                    AI Optimizer Recommendations
                  </h5>
                  <ul style={{ paddingLeft: '16px', fontSize: '13px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {activeItinerary.suggestions.map((sug, idx) => <li key={idx}>{sug}</li>)}
                  </ul>
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                  <button className="glow-btn" style={{ padding: '8px 16px', fontSize: '13px' }} onClick={handleSave}>
                    💾 Keep and Save Schedule
                  </button>
                </div>
              </div>

              {/* Day-by-Day List */}
              <div style={styles.daysTimeline}>
                {activeItinerary.days.map((day) => (
                  <div key={day.dayNumber} style={styles.dayCard} className="glass">
                    <div style={styles.dayCardHeader}>
                      <span style={styles.dayBadge}>DAY {day.dayNumber}</span>
                      <h4 style={styles.dayTitle}>{day.title}</h4>
                    </div>

                    <div style={styles.dayCardSubheader}>
                      <span>🏨 stay: <strong>{day.lodging.hotelName}</strong> ({day.lodging.rating}, ${day.lodging.cost}/n)</span>
                      <span>🚗 transport: <strong>{day.transport.method}</strong> (${day.transport.cost})</span>
                    </div>

                    <div style={styles.activitiesBlock}>
                      {day.activities.map((act, idx) => (
                        <div key={idx} style={styles.activityItem}>
                          <span style={styles.actTime}>{act.time}</span>
                          <div>
                            <strong style={styles.actName}>{act.name}</strong>
                            <p style={styles.actDesc}>{act.description}</p>
                          </div>
                          <span style={styles.actCost}>${act.cost}</span>
                        </div>
                      ))}
                    </div>

                    <div style={styles.dayTips}>
                      <span>💡 <strong>Traveler Tip:</strong> {day.tips}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={styles.emptyCard} className="glass">
              <span style={{ fontSize: '40px' }}>🗺️</span>
              <h3>No Itinerary Generated</h3>
              <p style={{ color: 'var(--text-secondary)' }}>Select a country and travel preferences on the config panel to map out a schedule.</p>
            </div>
          )}
        </section>
      </div>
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
  plannerLayout: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '32px',
  },
  configCard: {
    padding: '24px',
    borderRadius: 'var(--radius-lg)',
    height: 'fit-content',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  panelTitle: {
    fontFamily: 'var(--font-heading)',
    fontSize: '18px',
    fontWeight: '700',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '10px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    fontSize: '12px',
    fontWeight: '600',
    color: 'var(--text-secondary)',
    textTransform: 'uppercase',
  },
  select: {
    background: 'var(--bg-secondary)',
    color: 'var(--text-primary)',
    border: '1px solid var(--border-color)',
    padding: '12px',
    borderRadius: 'var(--radius-md)',
    outline: 'none',
    fontSize: '14px',
  },
  rangeInput: {
    width: '100%',
    accentColor: 'var(--accent-color)',
  },
  generateBtn: {
    width: '100%',
    padding: '12px',
    fontSize: '14px',
    marginTop: '10px',
  },
  itineraryContent: {
    minWidth: 0,
  },
  statusBanner: {
    padding: '24px',
    borderRadius: 'var(--radius-lg)',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    borderLeft: '4px solid',
  },
  bannerCostRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
  },
  bannerCostVal: {
    display: 'block',
    fontSize: '24px',
    fontWeight: '800',
    color: 'var(--text-primary)',
  },
  bannerCostLbl: {
    fontSize: '11px',
    color: 'var(--text-secondary)',
  },
  budgetStatus: {
    borderTop: '1px solid var(--border-color)',
    borderBottom: '1px solid var(--border-color)',
    padding: '12px 0',
  },
  adviceBox: {
    background: 'rgba(255,255,255,0.02)',
    padding: '16px',
    borderRadius: 'var(--radius-md)',
  },
  daysTimeline: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  dayCard: {
    padding: '24px',
    borderRadius: 'var(--radius-lg)',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  dayCardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  dayBadge: {
    background: 'var(--accent-color)',
    color: '#fff',
    fontSize: '11px',
    fontWeight: '700',
    padding: '4px 8px',
    borderRadius: 'var(--radius-sm)',
  },
  dayTitle: {
    fontFamily: 'var(--font-heading)',
    fontSize: '18px',
    fontWeight: '700',
  },
  dayCardSubheader: {
    display: 'flex',
    flexDirection: 'row',
    gap: '20px',
    fontSize: '13px',
    color: 'var(--text-secondary)',
    flexWrap: 'wrap',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '12px',
  },
  activitiesBlock: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  activityItem: {
    display: 'grid',
    gridTemplateColumns: '80px 1fr auto',
    gap: '16px',
    alignItems: 'flex-start',
  },
  actTime: {
    fontSize: '12px',
    fontWeight: '700',
    color: 'var(--accent-secondary)',
  },
  actName: {
    display: 'block',
    fontSize: '14px',
    color: 'var(--text-primary)',
    marginBottom: '2px',
  },
  actDesc: {
    fontSize: '13px',
    color: 'var(--text-secondary)',
    lineHeight: '1.4',
  },
  actCost: {
    fontSize: '14px',
    fontWeight: '700',
    color: 'var(--text-secondary)',
  },
  dayTips: {
    background: 'rgba(255,255,255,0.02)',
    padding: '10px 14px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '13px',
    color: 'var(--text-secondary)',
  },
  emptyCard: {
    padding: '80px 40px',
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
    styles.plannerLayout = {
      display: 'grid',
      gridTemplateColumns: '320px 1fr',
      gap: '32px',
    };
  }
}
