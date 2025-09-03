
// Browser detection utility
export const getBrowserInfo = (): string => {
  const userAgent = navigator.userAgent.toLowerCase();
  
  // Check for common browsers
  if (userAgent.includes('firefox')) {
    return 'Firefox';
  } else if (userAgent.includes('edg') || userAgent.includes('edge')) {
    return 'Edge';
  } else if (userAgent.includes('opr') || userAgent.includes('opera')) {
    return 'Opera';
  } else if (userAgent.includes('chrome')) {
    return 'Chrome';
  } else if (userAgent.includes('safari') && !userAgent.includes('chrome')) {
    // Safari check must come after Chrome since Chrome also includes Safari in UA
    return 'Safari';
  } else if (userAgent.includes('trident') || userAgent.includes('msie')) {
    return 'Internet Explorer';
  } else {
    return 'Unknown';
  }
};

export const getClientIP = async (): Promise<string> => {
  try {
    const response = await fetch('https://api.ipify.org?format=json');
    const data = await response.json();
    return data.ip;
  } catch (error) {
    console.error('Could not get IP:', error);
    return 'Unavailable';
  }
};

// Enhanced geolocation utility that returns the city name
export const getGeoLocation = (): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      resolve('Geolocation not supported');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          // Use reverse geocoding to get location name
          const locationName = await getLocationNameFromCoords(latitude, longitude);
          resolve(locationName);
        } catch (error) {
          console.warn('Reverse geocoding error:', error);
          resolve(`Lat: ${latitude}, Long: ${longitude}`); // Fallback to coordinates
        }
      },
      (error) => {
        console.warn('Geolocation error:', error);
        resolve('Location unavailable');
      },
      { timeout: 10000, enableHighAccuracy: true } // Options for better accuracy
    );
  });
};

// Function to perform reverse geocoding
const getLocationNameFromCoords = async (latitude: number, longitude: number): Promise<string> => {
  // Use Nominatim OpenStreetMap API (free, no API key required)
  const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10`;
  
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'YourAppName/1.0', // Required by Nominatim's ToS
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch location data');
    }
    
    const data = await response.json();
    
    // Extract the most relevant location info
    // First try to get the city/town
    if (data.address) {
      // Try different fields in order of preference
      const locationName = 
        data.address.city || 
        data.address.town || 
        data.address.village || 
        data.address.suburb ||
        data.address.county ||
        data.address.state;
      
      if (locationName) {
        return locationName;
      }
    }
    
    // Fallback to the display name if address components aren't available
    if (data.display_name) {
      // Extract just the first part (usually the most specific location)
      const mainPart = data.display_name.split(',')[0];
      return mainPart;
    }
    
    return 'Unknown location';
  } catch (error) {
    console.error('Error fetching location name:', error);
    throw error;
  }
};