const mongoose = require('mongoose');

const rideSchema = new mongoose.Schema({
  provider: {
    type: String,
    enum: ['Ola', 'Uber', 'Rapido'],
    required: true
  },
  vehicleType: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  estimatedTime: {
    type: Number,
    required: true
  },
  distance: {
    type: Number,
    required: true
  },
  surge: {
    type: Number,
    default: 1.0
  },
  rating: {
    type: Number,
    default: 4.0
  },
  pickup: {
    type: String,
    required: true
  },
  destination: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Ride', rideSchema);