const claudeService = require('./claudeService');
const MinHeap = require('../dsa/MinHeap');
const SearchAlgorithms = require('../dsa/SearchAlgorithms');

class RecommendationService {
  /**
   * Get AI-powered recommendations for rides
   * @param {Array} rides - Array of ride objects
   * @param {Object} userPreferences - User preferences
   * @returns {Promise<Object>} - Complete recommendation package
   */
  async getRecommendations(rides, userPreferences = {}) {
    try {
      // Step 1: Get AI analysis from Claude
      const aiAnalysis = await claudeService.analyzeRides(rides, userPreferences);

      // Step 2: Apply our DSA algorithms for additional insights
      const dsamInsights = this.getDSAInsights(rides);

      // Step 3: Combine AI and algorithmic insights
      const combinedRecommendation = {
        ai: aiAnalysis,
        algorithmic: dsamInsights,
        combined: this.combineInsights(aiAnalysis, dsamInsights)
      };

      return combinedRecommendation;
    } catch (error) {
      console.error('Recommendation Service Error:', error);
      throw new Error(`Failed to generate recommendations: ${error.message}`);
    }
  }

  /**
   * Get insights using DSA algorithms
   * @param {Array} rides - Array of ride objects
   * @returns {Object} - DSA-based insights
   */
  getDSAInsights(rides) {
    // Use MinHeap to find cheapest rides
    const heap = new MinHeap();
    rides.forEach(ride => heap.insert(ride));
    
    const top3Cheapest = heap.getTopN(3);

    // Sort by different criteria
    const fastestRides = SearchAlgorithms.sortRides(rides, 'time', 'asc').slice(0, 3);
    const highestRated = SearchAlgorithms.sortRides(rides, 'rating', 'desc').slice(0, 3);

    // Calculate statistics
    const avgPrice = rides.reduce((sum, r) => sum + r.price, 0) / rides.length;
    const avgTime = rides.reduce((sum, r) => sum + r.estimatedTime, 0) / rides.length;
    const avgRating = rides.reduce((sum, r) => sum + r.rating, 0) / rides.length;

    // Find rides with no surge
    const noSurgeRides = rides.filter(r => r.surge === 1.0);

    return {
      top3Cheapest,
      fastestRides,
      highestRated,
      statistics: {
        avgPrice: Math.round(avgPrice),
        avgTime: Math.round(avgTime),
        avgRating: avgRating.toFixed(1),
        totalRides: rides.length,
        noSurgeCount: noSurgeRides.length
      },
      priceRange: {
        min: Math.min(...rides.map(r => r.price)),
        max: Math.max(...rides.map(r => r.price)),
        spread: Math.max(...rides.map(r => r.price)) - Math.min(...rides.map(r => r.price))
      }
    };
  }

  /**
   * Combine AI insights with algorithmic insights
   * @param {Object} aiAnalysis - AI-generated analysis
   * @param {Object} dsamInsights - DSA-based insights
   * @returns {Object} - Combined insights
   */
  combineInsights(aiAnalysis, dsamInsights) {
    return {
      ultimateRecommendation: {
        ride: aiAnalysis.recommendation,
        reasoning: `AI Analysis: ${aiAnalysis.recommendation}. ` +
                  `Algorithmic data shows average price is ₹${dsamInsights.statistics.avgPrice} ` +
                  `with ${dsamInsights.statistics.noSurgeCount} rides without surge pricing.`
      },
      keyHighlights: [
        `Cheapest option: ₹${dsamInsights.top3Cheapest[0]?.price} (${dsamInsights.top3Cheapest[0]?.provider})`,
        `Fastest option: ${dsamInsights.fastestRides[0]?.estimatedTime} min (${dsamInsights.fastestRides[0]?.provider})`,
        `Highest rated: ${dsamInsights.highestRated[0]?.rating}★ (${dsamInsights.highestRated[0]?.provider})`
      ],
      aiInsights: aiAnalysis.insights,
      smartTips: this.generateSmartTips(dsamInsights)
    };
  }

  /**
   * Generate smart tips based on data
   * @param {Object} insights - DSA insights
   * @returns {Array} - Array of smart tips
   */
  generateSmartTips(insights) {
    const tips = [];

    // Price spread tip
    if (insights.priceRange.spread > 100) {
      tips.push(`💰 Price varies by ₹${insights.priceRange.spread}! Compare carefully to save money.`);
    }

    // Surge tip
    if (insights.statistics.noSurgeCount > 0) {
      tips.push(`✨ ${insights.statistics.noSurgeCount} ride(s) available without surge pricing!`);
    } else {
      tips.push(`⚠️ All rides have surge pricing. Consider waiting if not urgent.`);
    }

    // Rating tip
    if (parseFloat(insights.statistics.avgRating) < 4.0) {
      tips.push(`⭐ Average rating is ${insights.statistics.avgRating}. Check reviews before booking.`);
    }

    // Time vs Price tip
    const timeDiff = insights.fastestRides[0]?.estimatedTime - insights.top3Cheapest[0]?.estimatedTime;
    if (timeDiff < 5) {
      tips.push(`⚡ Fastest option is only ${Math.abs(timeDiff)} min slower than cheapest!`);
    }

    return tips;
  }

  /**
   * Get personalized recommendations based on user profile
   * @param {Array} rides - Available rides
   * @param {Object} userProfile - User profile with history
   * @returns {Object} - Personalized recommendations
   */
  getPersonalizedRecommendations(rides, userProfile) {
    const { preferences = {}, history = [] } = userProfile;

    // Analyze user's past choices
    const preferredProviders = this.analyzePreferredProviders(history);
    const avgSpendingRange = this.analyzeSpendingPattern(history);

    // Filter rides based on preferences
    let filtered = [...rides];

    // Preference: Budget-conscious
    if (preferences.priority === 'price') {
      filtered = SearchAlgorithms.sortRides(filtered, 'price', 'asc');
    }

    // Preference: Time-conscious
    if (preferences.priority === 'time') {
      filtered = SearchAlgorithms.sortRides(filtered, 'time', 'asc');
    }

    // Preference: Quality-conscious
    if (preferences.priority === 'quality') {
      filtered = filtered.filter(r => r.rating >= 4.0);
      filtered = SearchAlgorithms.sortRides(filtered, 'rating', 'desc');
    }

    // Boost preferred providers
    if (preferredProviders.length > 0) {
      filtered.sort((a, b) => {
        const aPreferred = preferredProviders.includes(a.provider) ? 1 : 0;
        const bPreferred = preferredProviders.includes(b.provider) ? 1 : 0;
        return bPreferred - aPreferred;
      });
    }

    return {
      topPicks: filtered.slice(0, 3),
      preferredProviders,
      spendingInsight: `You typically spend ₹${avgSpendingRange.min}-₹${avgSpendingRange.max} per ride`,
      matchedToProfile: filtered.filter(r => 
        r.price >= avgSpendingRange.min - 50 && 
        r.price <= avgSpendingRange.max + 50
      ).length
    };
  }

  /**
   * Analyze user's preferred providers from history
   * @param {Array} history - User's ride history
   * @returns {Array} - Array of preferred provider names
   */
  analyzePreferredProviders(history) {
    if (history.length === 0) return [];

    const providerCount = {};
    history.forEach(ride => {
      providerCount[ride.provider] = (providerCount[ride.provider] || 0) + 1;
    });

    // Sort by count and return top 2
    return Object.entries(providerCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(entry => entry[0]);
  }

  /**
   * Analyze user's spending pattern
   * @param {Array} history - User's ride history
   * @returns {Object} - Min/max spending range
   */
  analyzeSpendingPattern(history) {
    if (history.length === 0) {
      return { min: 0, max: 500 };
    }

    const prices = history.map(r => r.price);
    const avgPrice = prices.reduce((sum, p) => sum + p, 0) / prices.length;
    const stdDev = Math.sqrt(
      prices.reduce((sum, p) => sum + Math.pow(p - avgPrice, 2), 0) / prices.length
    );

    return {
      min: Math.max(0, Math.round(avgPrice - stdDev)),
      max: Math.round(avgPrice + stdDev),
      avg: Math.round(avgPrice)
    };
  }
}

module.exports = new RecommendationService();