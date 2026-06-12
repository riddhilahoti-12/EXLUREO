import { apiClient } from './apiClient';

export const placeService = {
  /**
   * Fetch places with filters (by country, by type, etc.)
   */
  async getPlaces(filters = {}, options = {}) {
    const data = await apiClient.fetch('places', options);
    let result = [...data];

    if (filters.countryId) {
      result = result.filter(p => p.countryId === filters.countryId);
    }

    if (filters.type && filters.type !== 'all') {
      result = result.filter(p => p.type.toLowerCase() === filters.type.toLowerCase());
    }

    if (filters.maxBudget) {
      result = result.filter(p => p.budget <= filters.maxBudget);
    }

    if (filters.minRating) {
      result = result.filter(p => p.rating >= filters.minRating);
    }

    return result;
  },

  /**
   * Fetch a specific place by ID
   */
  async getPlaceById(id, options = {}) {
    const places = await apiClient.fetch('places', options);
    const place = places.find(p => p.id === id);
    if (!place) {
      throw new Error(`Place with ID "${id}" was not found.`);
    }
    return place;
  },

  /**
   * Fetch all places for a specific country
   */
  async getPlacesByCountryId(countryId, options = {}) {
    const places = await apiClient.fetch('places', options);
    return places.filter(p => p.countryId === countryId);
  }
};
