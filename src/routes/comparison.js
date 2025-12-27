const express = require('express');
const router = express.Router();
const {
  autocompleteLocation,
  compareRides,
  getCacheStats,
  clearCache
} = require('../controllers/comparisonController');
const { protect } = require('../middleware/auth');

// @route   GET /api/comparison/autocomplete?q=search_term
// @desc    Autocomplete location search
// @access  Public
router.get('/autocomplete', autocompleteLocation);

// @route   POST /api/comparison/compare
// @desc    Advanced ride comparison with DSA
// @access  Private
router.post('/compare', protect, compareRides);

// @route   GET /api/comparison/cache-stats
// @desc    Get cache statistics
// @access  Private
router.get('/cache-stats', protect, getCacheStats);

// @route   DELETE /api/comparison/cache
// @desc    Clear cache
// @access  Private
router.delete('/cache', protect, clearCache);

module.exports = router;