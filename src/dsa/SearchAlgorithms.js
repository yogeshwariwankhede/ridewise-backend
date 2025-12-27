class SearchAlgorithms {
  // Binary search to find rides within price range
  static binarySearchPriceRange(rides, minPrice, maxPrice) {
    // First sort rides by price
    const sortedRides = [...rides].sort((a, b) => a.price - b.price);
    
    // Find starting index (first ride >= minPrice)
    const startIndex = this.findLowerBound(sortedRides, minPrice);
    
    // Find ending index (last ride <= maxPrice)
    const endIndex = this.findUpperBound(sortedRides, maxPrice);
    
    if (startIndex === -1 || endIndex === -1 || startIndex > endIndex) {
      return [];
    }
    
    return sortedRides.slice(startIndex, endIndex + 1);
  }

  // Find lower bound (first element >= target)
  static findLowerBound(sortedRides, targetPrice) {
    let left = 0;
    let right = sortedRides.length - 1;
    let result = -1;

    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      
      if (sortedRides[mid].price >= targetPrice) {
        result = mid;
        right = mid - 1;
      } else {
        left = mid + 1;
      }
    }

    return result;
  }

  // Find upper bound (last element <= target)
  static findUpperBound(sortedRides, targetPrice) {
    let left = 0;
    let right = sortedRides.length - 1;
    let result = -1;

    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      
      if (sortedRides[mid].price <= targetPrice) {
        result = mid;
        left = mid + 1;
      } else {
        right = mid - 1;
      }
    }

    return result;
  }

  // Filter rides by multiple criteria
  static filterRides(rides, filters = {}) {
    let filteredRides = [...rides];

    // Filter by price range
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      const minPrice = filters.minPrice || 0;
      const maxPrice = filters.maxPrice || Infinity;
      filteredRides = this.binarySearchPriceRange(filteredRides, minPrice, maxPrice);
    }

    // Filter by provider
    if (filters.provider) {
      filteredRides = filteredRides.filter(ride => 
        ride.provider.toLowerCase() === filters.provider.toLowerCase()
      );
    }

    // Filter by vehicle type
    if (filters.vehicleType) {
      filteredRides = filteredRides.filter(ride => 
        ride.vehicleType.toLowerCase().includes(filters.vehicleType.toLowerCase())
      );
    }

    // Filter by max estimated time
    if (filters.maxTime) {
      filteredRides = filteredRides.filter(ride => 
        ride.estimatedTime <= filters.maxTime
      );
    }

    // Filter by minimum rating
    if (filters.minRating) {
      filteredRides = filteredRides.filter(ride => 
        ride.rating >= filters.minRating
      );
    }

    return filteredRides;
  }

  // Sort rides by multiple criteria
  static sortRides(rides, sortBy = 'price', order = 'asc') {
    const sorted = [...rides];

    sorted.sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'price':
          comparison = a.price - b.price;
          break;
        case 'time':
          comparison = a.estimatedTime - b.estimatedTime;
          break;
        case 'rating':
          comparison = b.rating - a.rating; // Higher rating first
          break;
        case 'distance':
          comparison = a.distance - b.distance;
          break;
        default:
          comparison = a.price - b.price;
      }

      return order === 'desc' ? -comparison : comparison;
    });

    return sorted;
  }
}

module.exports = SearchAlgorithms;