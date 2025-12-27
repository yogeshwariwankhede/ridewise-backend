class CacheManager {
  constructor(maxSize = 100, ttl = 300000) { // TTL = 5 minutes default
    this.cache = new Map();
    this.maxSize = maxSize;
    this.ttl = ttl; // Time to live in milliseconds
  }

  // Generate cache key from pickup and destination
  generateKey(pickup, destination) {
    return `${pickup.toLowerCase().trim()}|${destination.toLowerCase().trim()}`;
  }

  // Set cache with timestamp
  set(pickup, destination, data) {
    const key = this.generateKey(pickup, destination);
    
    // If cache is full, remove oldest entry (LRU)
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      hits: 0
    });
  }

  // Get cache if not expired
  get(pickup, destination) {
    const key = this.generateKey(pickup, destination);
    const cached = this.cache.get(key);

    if (!cached) {
      return null;
    }

    // Check if cache has expired
    const age = Date.now() - cached.timestamp;
    if (age > this.ttl) {
      this.cache.delete(key);
      return null;
    }

    // Increment hit counter
    cached.hits++;
    
    return cached.data;
  }

  // Check if cache exists and is valid
  has(pickup, destination) {
    const key = this.generateKey(pickup, destination);
    const cached = this.cache.get(key);

    if (!cached) return false;

    const age = Date.now() - cached.timestamp;
    if (age > this.ttl) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  // Delete specific cache entry
  delete(pickup, destination) {
    const key = this.generateKey(pickup, destination);
    return this.cache.delete(key);
  }

  // Clear all cache
  clear() {
    this.cache.clear();
  }

  // Get cache statistics
  getStats() {
    let totalHits = 0;
    let validEntries = 0;
    const now = Date.now();

    for (let [key, value] of this.cache.entries()) {
      const age = now - value.timestamp;
      if (age <= this.ttl) {
        validEntries++;
        totalHits += value.hits;
      }
    }

    return {
      totalEntries: this.cache.size,
      validEntries,
      totalHits,
      maxSize: this.maxSize,
      ttl: this.ttl
    };
  }

  // Clean expired entries
  cleanExpired() {
    const now = Date.now();
    let removed = 0;

    for (let [key, value] of this.cache.entries()) {
      const age = now - value.timestamp;
      if (age > this.ttl) {
        this.cache.delete(key);
        removed++;
      }
    }

    return removed;
  }
}

module.exports = CacheManager;