import { apiClient } from './apiClient';

export const countryService = {
  /**
   * Fetches all countries, optionally filtered
   */
  async getCountries(filters = {}, options = {}) {
    const data = await apiClient.fetch('countries', options);
    
    // Client-side filtering simulation
    let result = [...data];

    if (filters.continent && filters.continent !== 'all') {
      result = result.filter(c => c.continent === filters.continent);
    }

    if (filters.search) {
      const query = filters.search.toLowerCase();
      result = result.filter(c => 
        c.name.toLowerCase().includes(query) || 
        c.continent.toLowerCase().includes(query)
      );
    }

    if (filters.maxBudget) {
      result = result.filter(c => c.budget <= filters.maxBudget);
    }

    if (filters.minRating) {
      result = result.filter(c => c.rating >= filters.minRating);
    }

    if (filters.adventureLevel) {
      result = result.filter(c => c.adventureScore >= filters.adventureLevel);
    }

    if (filters.luxuryLevel) {
      result = result.filter(c => c.luxuryScore >= filters.luxuryLevel);
    }

    if (filters.season && filters.season !== 'all') {
      const seasonQuery = filters.season.toLowerCase();
      result = result.filter(c => c.bestSeason.toLowerCase().includes(seasonQuery));
    }

    return result;
  },

  /**
   * Fetches a single country by ID
   */
  async getCountryById(id, options = {}) {
    const countries = await apiClient.fetch('countries', options);
    const country = countries.find(c => c.id === id);
    if (!country) {
      throw new Error(`Country with ID "${id}" was not found.`);
    }
    return country;
  },

  /**
   * Fetches continents lists
   */
  async getContinents(options = {}) {
    return await apiClient.fetch('continents', options);
  },

  /**
   * Helper to retrieve quick groupings for Home Page carousels
   */
  async getHomeDestinations(options = {}) {
    const countries = await apiClient.fetch('countries', options);
    return {
      trending: [...countries].sort((a, b) => b.popularityScore - a.popularityScore).slice(0, 8),
      topRated: [...countries].sort((a, b) => b.rating - a.rating).slice(0, 8),
      budget: [...countries].sort((a, b) => a.budget - b.budget).slice(0, 8),
      luxury: [...countries].sort((a, b) => b.luxuryScore - a.luxuryScore).slice(0, 8),
      adventure: [...countries].sort((a, b) => b.adventureScore - a.adventureScore).slice(0, 8)
    };
  }
};
