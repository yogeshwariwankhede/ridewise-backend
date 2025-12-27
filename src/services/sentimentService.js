const claudeService = require('./claudeService');

class SentimentService {
  /**
   * Analyze sentiment of reviews for a specific ride/provider
   * @param {Array} reviews - Array of review objects
   * @returns {Promise<Object>} - Sentiment analysis results
   */
  async analyzeReviews(reviews) {
    try {
      if (!reviews || reviews.length === 0) {
        return this.getDefaultSentiment();
      }

      // Get AI sentiment analysis
      const aiSentiment = await claudeService.analyzeSentiment(reviews);

      // Add our own basic sentiment scoring
      const basicSentiment = this.calculateBasicSentiment(reviews);

      return {
        ai: aiSentiment,
        basic: basicSentiment,
        combined: this.combineSentiments(aiSentiment, basicSentiment)
      };
    } catch (error) {
      console.error('Sentiment Analysis Error:', error);
      return this.getDefaultSentiment();
    }
  }

  /**
   * Calculate basic sentiment from reviews
   * @param {Array} reviews - Array of review objects
   * @returns {Object} - Basic sentiment metrics
   */
  calculateBasicSentiment(reviews) {
    const ratings = reviews.map(r => r.rating || 0);
    const avgRating = ratings.reduce((sum, r) => sum + r, 0) / ratings.length;

    // Count positive, neutral, negative
    const positive = reviews.filter(r => r.rating >= 4).length;
    const neutral = reviews.filter(r => r.rating === 3).length;
    const negative = reviews.filter(r => r.rating <= 2).length;

    // Calculate percentages
    const total = reviews.length;
    const sentiment = {
      avgRating: avgRating.toFixed(1),
      distribution: {
        positive: Math.round((positive / total) * 100),
        neutral: Math.round((neutral / total) * 100),
        negative: Math.round((negative / total) * 100)
      },
      totalReviews: total,
      recommendationRate: Math.round((positive / total) * 100)
    };

    // Determine overall sentiment
    if (avgRating >= 4.0) {
      sentiment.overall = 'positive';
    } else if (avgRating >= 3.0) {
      sentiment.overall = 'neutral';
    } else {
      sentiment.overall = 'negative';
    }

    return sentiment;
  }

  /**
   * Combine AI and basic sentiment
   * @param {Object} aiSentiment - AI analysis
   * @param {Object} basicSentiment - Basic analysis
   * @returns {Object} - Combined sentiment
   */
  combineSentiments(aiSentiment, basicSentiment) {
    return {
      overallSentiment: aiSentiment.overallSentiment,
      confidence: this.calculateConfidence(aiSentiment, basicSentiment),
      avgRating: basicSentiment.avgRating,
      summary: aiSentiment.summary,
      highlights: {
        positive: aiSentiment.keyPositives,
        negative: aiSentiment.keyNegatives
      },
      stats: basicSentiment.distribution,
      recommendation: this.generateRecommendation(aiSentiment, basicSentiment)
    };
  }

  /**
   * Calculate confidence score for sentiment
   * @param {Object} aiSentiment - AI sentiment
   * @param {Object} basicSentiment - Basic sentiment
   * @returns {number} - Confidence score (0-100)
   */
  calculateConfidence(aiSentiment, basicSentiment) {
    // If AI and basic sentiment agree, higher confidence
    const sentimentMap = { positive: 1, neutral: 0, negative: -1 };
    const aiScore = sentimentMap[aiSentiment.overallSentiment];
    const basicScore = sentimentMap[basicSentiment.overall];

    if (aiScore === basicScore) {
      return Math.min(95, 70 + Math.abs(aiSentiment.score) * 25);
    } else {
      return 60; // Lower confidence if they disagree
    }
  }

  /**
   * Generate recommendation based on sentiment
   * @param {Object} aiSentiment - AI sentiment
   * @param {Object} basicSentiment - Basic sentiment
   * @returns {string} - Recommendation text
   */
  generateRecommendation(aiSentiment, basicSentiment) {
    const rating = parseFloat(basicSentiment.avgRating);

    if (rating >= 4.5) {
      return 'Highly recommended! Excellent reviews across the board.';
    } else if (rating >= 4.0) {
      return 'Good choice! Most users had positive experiences.';
    } else if (rating >= 3.5) {
      return 'Decent option, but check recent reviews for any issues.';
    } else if (rating >= 3.0) {
      return 'Mixed reviews. Consider other options if available.';
    } else {
      return 'Low ratings. Proceed with caution or choose alternative.';
    }
  }

  /**
   * Get default sentiment for when no reviews available
   * @returns {Object} - Default sentiment object
   */
  getDefaultSentiment() {
    return {
      ai: {
        overallSentiment: 'neutral',
        score: 0,
        keyPositives: ['No reviews available yet'],
        keyNegatives: ['Insufficient data'],
        summary: 'No reviews available for this ride option.'
      },
      basic: {
        avgRating: 'N/A',
        distribution: {
          positive: 0,
          neutral: 0,
          negative: 0
        },
        totalReviews: 0,
        recommendationRate: 0,
        overall: 'neutral'
      },
      combined: {
        overallSentiment: 'neutral',
        confidence: 0,
        avgRating: 'N/A',
        summary: 'No reviews available yet. Be the first to review!',
        highlights: {
          positive: [],
          negative: []
        },
        stats: {
          positive: 0,
          neutral: 0,
          negative: 0
        },
        recommendation: 'New service - no reviews available yet.'
      }
    };
  }

  /**
   * Compare sentiment across multiple providers
   * @param {Object} providerReviews - Object with provider names as keys
   * @returns {Promise<Object>} - Comparison results
   */
  async compareProviders(providerReviews) {
    const comparisons = {};

    for (const [provider, reviews] of Object.entries(providerReviews)) {
      comparisons[provider] = await this.analyzeReviews(reviews);
    }

    // Find best and worst
    const providers = Object.keys(comparisons);
    const best = providers.reduce((best, current) => {
      const bestRating = parseFloat(comparisons[best]?.basic?.avgRating || 0);
      const currentRating = parseFloat(comparisons[current]?.basic?.avgRating || 0);
      return currentRating > bestRating ? current : best;
    });

    const worst = providers.reduce((worst, current) => {
      const worstRating = parseFloat(comparisons[worst]?.basic?.avgRating || 5);
      const currentRating = parseFloat(comparisons[current]?.basic?.avgRating || 5);
      return currentRating < worstRating ? current : worst;
    });

    return {
      comparisons,
      summary: {
        best: {
          provider: best,
          rating: comparisons[best]?.basic?.avgRating
        },
        worst: {
          provider: worst,
          rating: comparisons[worst]?.basic?.avgRating
        },
        totalProviders: providers.length
      }
    };
  }
}

module.exports = new SentimentService();