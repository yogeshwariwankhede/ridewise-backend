const generateMockRides = (pickup, destination) => {
  const distance = (Math.random() * 15 + 2).toFixed(1); // 2-17 km
  const baseTime = Math.ceil(distance * 3); // ~3 min per km

  const rides = [
    // Ola rides
    {
      provider: 'Ola',
      vehicleType: 'Mini',
      price: Math.round(distance * 12 + Math.random() * 20),
      estimatedTime: baseTime + Math.floor(Math.random() * 5),
      distance: parseFloat(distance),
      surge: parseFloat((Math.random() * 0.5 + 1).toFixed(1)),
      rating: parseFloat((Math.random() * 0.5 + 4.0).toFixed(1)),
      pickup,
      destination
    },
    {
      provider: 'Ola',
      vehicleType: 'Prime',
      price: Math.round(distance * 16 + Math.random() * 30),
      estimatedTime: baseTime + Math.floor(Math.random() * 5),
      distance: parseFloat(distance),
      surge: parseFloat((Math.random() * 0.5 + 1).toFixed(1)),
      rating: parseFloat((Math.random() * 0.3 + 4.2).toFixed(1)),
      pickup,
      destination
    },
    {
      provider: 'Ola',
      vehicleType: 'Auto',
      price: Math.round(distance * 8 + Math.random() * 15),
      estimatedTime: baseTime + Math.floor(Math.random() * 8),
      distance: parseFloat(distance),
      surge: parseFloat((Math.random() * 0.5 + 1).toFixed(1)),
      rating: parseFloat((Math.random() * 0.5 + 3.8).toFixed(1)),
      pickup,
      destination
    },
    
    // Uber rides
    {
      provider: 'Uber',
      vehicleType: 'UberGo',
      price: Math.round(distance * 13 + Math.random() * 25),
      estimatedTime: baseTime + Math.floor(Math.random() * 5),
      distance: parseFloat(distance),
      surge: parseFloat((Math.random() * 0.5 + 1).toFixed(1)),
      rating: parseFloat((Math.random() * 0.5 + 4.1).toFixed(1)),
      pickup,
      destination
    },
    {
      provider: 'Uber',
      vehicleType: 'UberX',
      price: Math.round(distance * 17 + Math.random() * 35),
      estimatedTime: baseTime + Math.floor(Math.random() * 5),
      distance: parseFloat(distance),
      surge: parseFloat((Math.random() * 0.5 + 1).toFixed(1)),
      rating: parseFloat((Math.random() * 0.3 + 4.3).toFixed(1)),
      pickup,
      destination
    },
    {
      provider: 'Uber',
      vehicleType: 'UberAuto',
      price: Math.round(distance * 9 + Math.random() * 18),
      estimatedTime: baseTime + Math.floor(Math.random() * 8),
      distance: parseFloat(distance),
      surge: parseFloat((Math.random() * 0.5 + 1).toFixed(1)),
      rating: parseFloat((Math.random() * 0.5 + 3.9).toFixed(1)),
      pickup,
      destination
    },
    
    // Rapido rides
    {
      provider: 'Rapido',
      vehicleType: 'Bike',
      price: Math.round(distance * 6 + Math.random() * 10),
      estimatedTime: baseTime - Math.floor(Math.random() * 5),
      distance: parseFloat(distance),
      surge: parseFloat((Math.random() * 0.3 + 1).toFixed(1)),
      rating: parseFloat((Math.random() * 0.5 + 4.0).toFixed(1)),
      pickup,
      destination
    },
    {
      provider: 'Rapido',
      vehicleType: 'Auto',
      price: Math.round(distance * 7 + Math.random() * 12),
      estimatedTime: baseTime + Math.floor(Math.random() * 6),
      distance: parseFloat(distance),
      surge: parseFloat((Math.random() * 0.3 + 1).toFixed(1)),
      rating: parseFloat((Math.random() * 0.5 + 3.9).toFixed(1)),
      pickup,
      destination
    },
    {
      provider: 'Rapido',
      vehicleType: 'Cab Economy',
      price: Math.round(distance * 11 + Math.random() * 20),
      estimatedTime: baseTime + Math.floor(Math.random() * 5),
      distance: parseFloat(distance),
      surge: parseFloat((Math.random() * 0.3 + 1).toFixed(1)),
      rating: parseFloat((Math.random() * 0.4 + 4.0).toFixed(1)),
      pickup,
      destination
    }
  ];

  return rides;
};

module.exports = { generateMockRides };