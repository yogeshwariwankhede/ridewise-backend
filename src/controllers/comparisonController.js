const Ride = require('../models/Ride');
const { generateMockRides } = require('../utils/mockData');
const Trie = require('../dsa/Trie');
const MinHeap = require('../dsa/MinHeap');
const CacheManager = require('../dsa/CacheManager');
const SearchAlgorithms = require('../dsa/SearchAlgorithms');
const locations = require('../data/locations');

// Initialize Trie with locations
const locationTrie = new Trie();
locations.forEach(location => locationTrie.insert(location));

// Initialize cache manager (100 entries, 5 min TTL)
const cacheManager = new CacheManager(100, 300000);

// @desc    Autocomplete locations
// @route   GET /api/comparison/autocomplete?q=search_term
const autocompleteLocation = (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a search query'
      });
    }

    const suggestions = locationTrie.search(q);

    res.status(200).json({
      success: true,
      count: suggestions.length,
      data: suggestions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Compare rides with advanced algorithm
// @route   POST /api/comparison/compare
const compareRides = async (req, res) => {
  try {
    const { pickup, destination, filters = {} } = req.body;

    if (!pickup || !destination) {
      return res.status(400).json({
        success: false,
        message: 'Please provide pickup and destination'
      });
    }

    // Check cache first
    const cachedRides = cacheManager.get(pickup, destination);
    if (cachedRides) {
      return res.status(200).json({
        success: true,
        cached: true,
        message: 'Results from cache',
        data: cachedRides
      });
    }

    // Generate mock rides from all providers
    const mockRides = generateMockRides(pickup, destination);

    // Apply filters using binary search and algorithms
    let filteredRides = SearchAlgorithms.filterRides(mockRides, filters);

    // Use MinHeap to get cheapest rides
    const heap = new MinHeap();
    filteredRides.forEach(ride => heap.insert(ride));
    
    // Get top 5 cheapest
    const topCheapest = heap.getTopN(5);

    // Calculate optimal score for each ride
    const ridesWithScore = filteredRides.map(ride => ({
      ...ride,
      optimalScore: calculateOptimalScore(ride)
    }));

    // Sort by optimal score
    ridesWithScore.sort((a, b) => b.optimalScore - a.optimalScore);

    const result = {
      allRides: ridesWithScore,
      topCheapest,
      bestOverall: ridesWithScore[0],
      summary: {
        totalRides: filteredRides.length,
        avgPrice: (filteredRides.reduce((sum, r) => sum + r.price, 0) / filteredRides.length).toFixed(2),
        minPrice: Math.min(...filteredRides.map(r => r.price)),
        maxPrice: Math.max(...filteredRides.map(r => r.price)),
        providers: [...new Set(filteredRides.map(r => r.provider))]
      }
    };

    // Cache the results
    cacheManager.set(pickup, destination, result);

    // Save to database
    await Ride.insertMany(mockRides);

    res.status(200).json({
      success: true,
      cached: false,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Calculate optimal score based on multiple factors
function calculateOptimalScore(ride) {
  // Normalize price (lower is better)
  const priceScore = 100 - (ride.price / 10); // Assuming max price ~1000

  // Normalize time (lower is better)
  const timeScore = 100 - (ride.estimatedTime / 2); // Assuming max time ~200 min

  // Rating score (higher is better)
  const ratingScore = (ride.rating / 5) * 100;

  // Surge penalty (lower surge is better)
  const surgeScore = 100 - ((ride.surge - 1) * 50);

  // Weighted average
  const weights = {
    price: 0.4,
    time: 0.2,
    rating: 0.3,
    surge: 0.1
  };

  const score = (
    priceScore * weights.price +
    timeScore * weights.time +
    ratingScore * weights.rating +
    surgeScore * weights.surge
  );

  return Math.round(score * 10) / 10;
}

// @desc    Get cache statistics
// @route   GET /api/comparison/cache-stats
const getCacheStats = (req, res) => {
  try {
    const stats = cacheManager.getStats();
    
    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Clear cache
// @route   DELETE /api/comparison/cache
const clearCache = (req, res) => {
  try {
    cacheManager.clear();
    
    res.status(200).json({
      success: true,
      message: 'Cache cleared successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  autocompleteLocation,
  compareRides,
  getCacheStats,
  clearCache
};