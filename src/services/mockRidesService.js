// Realistic Nagpur locations database
const nagpurLocations = {
  'sitabuldi': { lat: 21.1458, lng: 79.0882 },
  'airport': { lat: 21.0922, lng: 79.0472 },
  'dharampeth': { lat: 21.1422, lng: 79.0644 },
  'wardha road': { lat: 21.1255, lng: 79.1089 },
  'sadar': { lat: 21.1499, lng: 79.0861 },
  'nagpur railway station': { lat: 21.1521, lng: 79.0866 },
  'seminary hills': { lat: 21.1167, lng: 79.0614 },
  'empress mall': { lat: 21.1453, lng: 79.0877 },
  'vnit': { lat: 21.1447, lng: 79.0470 },
  'medical square': { lat: 21.1346, lng: 79.0808 }
};

// Calculate realistic distance between two points
const calculateDistance = (location1, location2) => {
  const loc1 = nagpurLocations[location1.toLowerCase()] || { lat: 21.15, lng: 79.08 };
  const loc2 = nagpurLocations[location2.toLowerCase()] || { lat: 21.12, lng: 79.05 };
  
  const R = 6371; // Earth's radius in km
  const dLat = (loc2.lat - loc1.lat) * Math.PI / 180;
  const dLng = (loc2.lng - loc1.lng) * Math.PI / 180;
  
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(loc1.lat * Math.PI / 180) * Math.cos(loc2.lat * Math.PI / 180) *
            Math.sin(dLng/2) * Math.sin(dLng/2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c;
  
  return parseFloat(distance.toFixed(1));
};

// Calculate realistic travel time based on distance
const calculateTravelTime = (distance) => {
  // Average speed in Nagpur: 25 km/h (accounting for traffic)
  const baseTime = (distance / 25) * 60; // in minutes
  const trafficVariance = Math.random() * 5; // 0-5 min variance
  return Math.round(baseTime + trafficVariance);
};

// Surge pricing based on time of day
const getSurgePricing = () => {
  const hour = new Date().getHours();
  
  // Peak hours: 8-10 AM, 6-9 PM
  if ((hour >= 8 && hour <= 10) || (hour >= 18 && hour <= 21)) {
    return Math.random() > 0.5 ? 1.3 : 1.2; // Higher surge
  }
  
  // Off-peak: Late night
  if (hour >= 23 || hour <= 5) {
    return Math.random() > 0.6 ? 1.1 : 1.0;
  }
  
  // Normal hours
  return Math.random() > 0.8 ? 1.1 : 1.0;
};

const mockRidesService = {
  generateRides: async (pickup, destination) => {
    try {
      // Calculate REALISTIC distance
      const distance = calculateDistance(pickup, destination);
      const duration = calculateTravelTime(distance);
      const surge = getSurgePricing();

      const providers = [
        { 
          name: 'Uber', 
          types: [
            { type: 'UberGo', baseFare: 14, logo: '🚗' },
            { type: 'UberAuto', baseFare: 11, logo: '🛺' },
            { type: 'UberXL', baseFare: 18, logo: '🚙' }
          ]
        },
        { 
          name: 'Ola', 
          types: [
            { type: 'Mini', baseFare: 13, logo: '🚗' },
            { type: 'Auto', baseFare: 10, logo: '🛺' },
            { type: 'Prime', baseFare: 17, logo: '🚙' }
          ]
        },
        { 
          name: 'Rapido', 
          types: [
            { type: 'Bike', baseFare: 7, logo: '🏍️' },
            { type: 'Auto', baseFare: 10, logo: '🛺' }
          ]
        }
      ];

      const rides = [];

      providers.forEach(provider => {
        provider.types.forEach(vehicle => {
          // Calculate price: baseFare * distance * surge + booking fee
          const bookingFee = 10;
          const calculatedPrice = Math.round(
            (vehicle.baseFare * distance * surge) + bookingFee
          );
          
          // Time variance per vehicle type
          const timeVariance = vehicle.type.includes('Bike') ? -3 : 
                              vehicle.type.includes('Auto') ? 0 : 2;
          const estimatedTime = Math.max(5, duration + timeVariance);

          // Realistic ratings
          const baseRating = provider.name === 'Uber' ? 4.3 :
                            provider.name === 'Ola' ? 4.1 : 4.0;
          const rating = parseFloat((baseRating + (Math.random() * 0.4 - 0.2)).toFixed(1));

          rides.push({
            provider: provider.name,
            vehicleType: vehicle.type,
            price: calculatedPrice,
            estimatedTime: estimatedTime,
            distance: distance,
            surge: surge,
            rating: rating,
            pickup: pickup,
            destination: destination,
            realData: true, // Flag as realistic data
            availableSeats: vehicle.type.includes('XL') || vehicle.type.includes('Prime') ? 6 : 4,
            eta: Math.round(Math.random() * 5 + 2) // 2-7 mins pickup time
          });
        });
      });

      // Sort by price (cheapest first)
      rides.sort((a, b) => a.price - b.price);

      return {
        rides: rides,
        routeInfo: {
          distance: `${distance} km`,
          duration: `${duration} mins`,
          source: 'Realistic Simulation',
          surgeActive: surge > 1.0,
          peakHours: surge >= 1.2
        }
      };

    } catch (error) {
      console.error('Error generating rides:', error.message);
      throw error;
    }
  }
};

module.exports = mockRidesService;