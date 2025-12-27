const express = require('express');
const router = express.Router();
const {
  getAIRecommendations,
  getPersonalizedRecommendations,
  analyzeSentiment,
  compareSentiment,
  processNaturalLanguageQuery,
  predictPriceTrends,
  getSmartInsights
} = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

// @route   POST /api/ai/recommendations
// @desc    Get AI-powered ride recommendations
// @access  Private
router.post('/recommendations', protect, getAIRecommendations);

// @route   POST /api/ai/personalized
// @desc    Get personalized recommendations based on user profile
// @access  Private
router.post('/personalized', protect, getPersonalizedRecommendations);

// @route   POST /api/ai/sentiment
// @desc    Analyze sentiment of reviews
// @access  Private
router.post('/sentiment', protect, analyzeSentiment);

// @route   POST /api/ai/sentiment/compare
// @desc    Compare sentiment across providers
// @access  Private
router.post('/sentiment/compare', protect, compareSentiment);

// @route   POST /api/ai/query
// @desc    Process natural language query
// @access  Private
router.post('/query', protect, processNaturalLanguageQuery);

// @route   POST /api/ai/price-trends
// @desc    Predict price trends for a route
// @access  Private
router.post('/price-trends', protect, predictPriceTrends);

// @route   POST /api/ai/insights
// @desc    Get smart insights for a route
// @access  Private
router.post('/insights', protect, getSmartInsights);

module.exports = router;