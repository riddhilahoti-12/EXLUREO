class DataCache {
  constructor() {
    this.cache = new Map();
  }

  set(key, data, ttlMs = 5 * 60 * 1000) {
    const expiresAt = Date.now() + ttlMs;
    this.cache.set(key, { data, expiresAt });
  }

  get(key) {
    if (!this.cache.has(key)) return null;
    const { data, expiresAt } = this.cache.get(key);
    if (Date.now() > expiresAt) {
      this.cache.delete(key);
      return null;
    }
    return data;
  }

  delete(key) {
    this.cache.delete(key);
  }

  clear() {
    this.cache.clear();
  }
}

export const dataCache = new DataCache();
