const claudeService = require('../services/claudeService');
const recommendationService = require('../services/recommendationService');
const sentimentService = require('../services/sentimentService');
const { generateMockRides } = require('../utils/mockData');

// @desc    Get AI-powered ride recommendations
// @route   POST /api/ai/recommendations
// @access  Private
const getAIRecommendations = async (req, res) => {
  try {
    const { pickup, destination, userPreferences = {} } = req.body;

    if (!pickup || !destination) {
      return res.status(400).json({
        success: false,
        message: 'Please provide pickup and destination'
      });
    }

    // Generate rides
    const rides = generateMockRides(pickup, destination);

    // Get AI recommendations
    const recommendations = await recommendationService.getRecommendations(
      rides,
      userPreferences
    );

    res.status(200).json({
      success: true,
      data: {
        route: `${pickup} → ${destination}`,
        totalRides: rides.length,
        recommendations
      }
    });
  } catch (error) {
    console.error('AI Recommendations Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get personalized recommendations based on user profile
// @route   POST /api/ai/personalized
// @access  Private
const getPersonalizedRecommendations = async (req, res) => {
  try {
    const { pickup, destination, userProfile = {} } = req.body;

    if (!pickup || !destination) {
      return res.status(400).json({
        success: false,
        message: 'Please provide pickup and destination'
      });
    }

    // Generate rides
    const rides = generateMockRides(pickup, destination);

    // Get personalized recommendations
    const personalized = recommendationService.getPersonalizedRecommendations(
      rides,
      userProfile
    );

    res.status(200).json({
      success: true,
      data: {
        route: `${pickup} → ${destination}`,
        personalized
      }
    });
  } catch (error) {
    console.error('Personalized Recommendations Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Analyze sentiment of reviews
// @route   POST /api/ai/sentiment
// @access  Private
const analyzeSentiment = async (req, res) => {
  try {
    const { reviews } = req.body;

    if (!reviews || !Array.isArray(reviews)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide reviews array'
      });
    }

    // Analyze sentiment
    const sentiment = await sentimentService.analyzeReviews(reviews);

    res.status(200).json({
      success: true,
      data: sentiment
    });
  } catch (error) {
    console.error('Sentiment Analysis Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Compare sentiment across providers
// @route   POST /api/ai/sentiment/compare
// @access  Private
const compareSentiment = async (req, res) => {
  try {
    const { providerReviews } = req.body;

    if (!providerReviews || typeof providerReviews !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'Please provide providerReviews object'
      });
    }

    // Compare sentiment
    const comparison = await sentimentService.compareProviders(providerReviews);

    res.status(200).json({
      success: true,
      data: comparison
    });
  } catch (error) {
    console.error('Sentiment Comparison Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Process natural language query
// @route   POST /api/ai/query
// @access  Private
const processNaturalLanguageQuery = async (req, res) => {
  try {
    const { query, pickup, destination } = req.body;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a query'
      });
    }

    if (!pickup || !destination) {
      return res.status(400).json({
        success: false,
        message: 'Please provide pickup and destination'
      });
    }

    // Generate available rides
    const availableRides = generateMockRides(pickup, destination);

    // Process query
    const result = await claudeService.processNaturalLanguageQuery(
      query,
      availableRides
    );

    // Get matching rides
    const matchedRides = result.recommendations.map(id => 
      availableRides.find((r, idx) => idx.toString() === id.toString())
    ).filter(Boolean);

    res.status(200).json({
      success: true,
      data: {
        query,
        route: `${pickup} → ${destination}`,
        understanding: {
          intent: result.intent,
          filters: result.filters
        },
        recommendations: matchedRides,
        explanation: result.explanation,
        totalMatches: matchedRides.length
      }
    });
  } catch (error) {
    console.error('NL Query Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Predict price trends
// @route   POST /api/ai/price-trends
// @access  Private
const predictPriceTrends = async (req, res) => {
  try {
    const { pickup, destination } = req.body;

    if (!pickup || !destination) {
      return res.status(400).json({
        success: false,
        message: 'Please provide pickup and destination'
      });
    }

    const route = `${pickup}|${destination}`;

    // Generate historical data (mock)
    const historicalData = generateHistoricalPriceData(pickup, destination);

    // Get price trend prediction
    const prediction = await claudeService.predictPriceTrends(
      historicalData,
      route
    );

    res.status(200).json({
      success: true,
      data: {
        route: `${pickup} → ${destination}`,
        historical: historicalData,
        prediction
      }
    });
  } catch (error) {
    console.error('Price Trend Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Helper function to generate mock historical price data
function generateHistoricalPriceData(pickup, destination) {
  const basePrice = 100 + Math.random() * 100;
  const data = [];
  
  // Generate data for last 7 hours
  for (let i = 6; i >= 0; i--) {
    const timestamp = new Date(Date.now() - i * 60 * 60 * 1000);
    const variance = (Math.random() - 0.5) * 40;
    const surge = i === 0 ? 1.2 : 1.0; // Current hour has surge
    
    data.push({
      timestamp: timestamp.toISOString(),
      avgPrice: Math.round(basePrice + variance),
      surge,
      demandLevel: i === 0 ? 'high' : 'medium'
    });
  }
  
  return data;
}

// @desc    Get smart insights for a route
// @route   POST /api/ai/insights
// @access  Private
const getSmartInsights = async (req, res) => {
  try {
    const { pickup, destination } = req.body;

    if (!pickup || !destination) {
      return res.status(400).json({
        success: false,
        message: 'Please provide pickup and destination'
      });
    }

    // Generate rides
    const rides = generateMockRides(pickup, destination);

    // Get DSA insights
    const insights = recommendationService.getDSAInsights(rides);

    // Generate smart tips
    const smartTips = recommendationService.generateSmartTips(insights);

    res.status(200).json({
      success: true,
      data: {
        route: `${pickup} → ${destination}`,
        insights: {
          statistics: insights.statistics,
          priceRange: insights.priceRange,
          top3Cheapest: insights.top3Cheapest,
          fastestRides: insights.fastestRides,
          highestRated: insights.highestRated
        },
        smartTips
      }
    });
  } catch (error) {
    console.error('Smart Insights Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getAIRecommendations,
  getPersonalizedRecommendations,
  analyzeSentiment,
  compareSentiment,
  processNaturalLanguageQuery,
  predictPriceTrends,
  getSmartInsights
};