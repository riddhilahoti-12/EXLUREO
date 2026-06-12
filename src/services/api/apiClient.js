import continentsData from '../mockData/continents.json';
import countriesData from '../mockData/countries.json';
import placesData from '../mockData/places.json';
import packagesData from '../mockData/packages.json';
import { dataCache } from '../cache/dataCache';

const mockDb = {
  continents: continentsData,
  countries: countriesData,
  places: placesData,
  packages: packagesData
};

/**
 * Simulates a delay for async execution
 */
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Custom Mock API Client that demonstrates:
 * 1. Async sequencing & delay simulation
 * 2. AbortController cancellation handling
 * 3. Cache checks and invalidation
 * 4. Error simulation and auto-retry logic with backoff
 */
export const apiClient = {
  async fetch(key, options = {}) {
    const {
      signal,
      useCache = true,
      cacheTtl = 60000,
      retryCount = 2,
      delayMs = 400,
      simulateErrorRate = 0.02, // 2% chance of error for testing ErrorBoundary and retry logic
      params = {}
    } = options;

    const cacheKey = `${key}-${JSON.stringify(params)}`;

    // 1. Check Caching
    if (useCache) {
      const cachedData = dataCache.get(cacheKey);
      if (cachedData) {
        return cachedData;
      }
    }

    // Attempt implementation with retry logic
    let lastError = null;
    for (let attempt = 0; attempt <= retryCount; attempt++) {
      try {
        // Check signal before starting
        if (signal?.aborted) {
          throw new DOMException('Request aborted by user', 'AbortError');
        }

        // Simulate network roundtrip latency
        if (delayMs > 0) {
          await delay(delayMs);
        }

        // Check signal during transmission
        if (signal?.aborted) {
          throw new DOMException('Request aborted by user', 'AbortError');
        }

        // Simulate random network failure
        if (Math.random() < simulateErrorRate) {
          throw new Error('Network congestion, failed to connect to EXLUREO servers.');
        }

        // Query Database
        let data = mockDb[key];
        if (!data) {
          throw new Error(`Data source "${key}" not found in mock database.`);
        }

        // Cache the successful result
        if (useCache) {
          dataCache.set(cacheKey, data, cacheTtl);
        }

        return data;
      } catch (err) {
        if (err.name === 'AbortError') {
          throw err; // Do not retry aborted requests
        }
        
        lastError = err;
        console.warn(`[API Client] Attempt ${attempt + 1} failed for key "${key}". Retrying...`, err.message);
        
        if (attempt < retryCount) {
          // Exponential backoff delay
          await delay(Math.pow(2, attempt) * 200);
        }
      }
    }

    throw lastError || new Error(`Failed to fetch data for "${key}"`);
  }
};
