const express = require('express');
const router = express.Router();
const mockRidesService = require('../services/mockRidesService');

// @route   GET /api/rides/search
// @desc    Search for rides with realistic data
// @access  Public
router.get('/search', async (req, res) => {
  try {
    const { pickup, destination } = req.query;

    if (!pickup || !destination) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both pickup and destination'
      });
    }

    console.log(`🔍 Searching: ${pickup} → ${destination}`);

    const { rides, routeInfo } = await mockRidesService.generateRides(pickup, destination);

    console.log(`✅ Found ${rides.length} rides | Distance: ${routeInfo.distance}`);

    res.status(200).json({
      success: true,
      count: rides.length,
      rides: rides,
      route: `${pickup} → ${destination}`,
      routeInfo: routeInfo,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search rides',
      error: error.message
    });
  }
});

module.exports = router;