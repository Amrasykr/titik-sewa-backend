const axios = require('axios');

/**
 * Geocode address menggunakan Nominatim OpenStreetMap
 * Returns { latitude, longitude } atau null jika tidak ditemukan
 */
const geocodeAddress = async (alamat) => {
  try {
    // Nominatim API endpoint
    const url = 'https://nominatim.openstreetmap.org/search';
    
    // Query params
    const params = {
      q: alamat,
      format: 'json',
      limit: 1,
      countrycodes: 'id', // Indonesia only
      addressdetails: 1
    };

    // Make request dengan custom headers (Nominatim requires User-Agent)
    const response = await axios.get(url, {
      params,
      headers: {
        'User-Agent': 'TitikSewa/1.0 (Kontrakan Mapping App)'
      }
    });

    if (response.data && response.data.length > 0) {
      const result = response.data[0];
      
      return {
        latitude: parseFloat(result.lat),
        longitude: parseFloat(result.lon),
        display_name: result.display_name
      };
    }

    // Alamat tidak ditemukan
    return null;

  } catch (error) {
    console.error('Geocoding error:', error.message);
    throw new Error('Geocoding service error');
  }
};

/**
 * Rate limiting helper
 * Nominatim has max 1 request/second policy
 */
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

let lastRequestTime = 0;

const geocodeWithRateLimit = async (alamat) => {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;
  
  // Ensure at least 1 second between requests
  if (timeSinceLastRequest < 1000) {
    await sleep(1000 - timeSinceLastRequest);
  }
  
  lastRequestTime = Date.now();
  return geocodeAddress(alamat);
};

module.exports = {
  geocodeAddress: geocodeWithRateLimit
};
