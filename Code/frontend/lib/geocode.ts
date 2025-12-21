import axios from 'axios';

// Rate limiting: Nominatim allows 1 request per second
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 1000; // 1 second

interface GeocodeResult {
  lat: number;
  lon: number;
}

async function tryGeocode(address: string): Promise<GeocodeResult | null> {
  try {
    const response = await axios.get(
      'https://nominatim.openstreetmap.org/search',
      {
        params: {
          q: address,
          format: 'json',
          limit: 1,
          countrycodes: 'sg'
        },
        headers: {
          'User-Agent': 'HomeCast/1.0'
        },
        timeout: 10000 // 10 second timeout
      }
    );

    if (!response.data || response.data.length === 0) {
      return null;
    }

    return {
      lat: parseFloat(response.data[0].lat),
      lon: parseFloat(response.data[0].lon)
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.code === 'ECONNABORTED') {
        console.error(`Geocoding timeout for address: ${address}`);
      } else if (error.response?.status === 429) {
        console.error('Nominatim rate limit exceeded. Please try again later.');
      } else {
        console.error(`Geocoding error for address ${address}:`, error.message);
      }
    }
    return null;
  }
}

export async function geocodeAddress(address: string): Promise<GeocodeResult | null> {
  try {
    // Enforce rate limiting
    const now = Date.now();
    const timeSinceLastRequest = now - lastRequestTime;
    if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
      await new Promise(resolve => setTimeout(resolve, MIN_REQUEST_INTERVAL - timeSinceLastRequest));
    }
    lastRequestTime = Date.now();

    // Try the original address first
    console.log(`🔍 Geocoding: ${address}`);
    let result = await tryGeocode(address);
    
    if (result) {
      console.log(`✅ Geocoded successfully: ${address}`);
      return result;
    }

    // If original fails, try alternative formats for Singapore addresses
    const alternativeFormats = getAlternativeFormats(address);
    
    for (const altAddress of alternativeFormats) {
      // Respect rate limiting between retries
      await new Promise(resolve => setTimeout(resolve, MIN_REQUEST_INTERVAL));
      lastRequestTime = Date.now();
      
      console.log(`🔄 Trying alternative format: ${altAddress}`);
      result = await tryGeocode(altAddress);
      
      if (result) {
        console.log(`✅ Geocoded with alternative format: ${altAddress}`);
        return result;
      }
    }

    console.warn(`❌ No geocoding results for address: ${address}`);
    return null;
  } catch (error) {
    console.error(`Unexpected geocoding error for address ${address}:`, error);
    return null;
  }
}

function getAlternativeFormats(address: string): string[] {
  const alternatives: string[] = [];
  
  // Remove common problematic patterns
  let cleaned = address
    .replace(/,\s*CENTRAL AREA/gi, '')
    .replace(/,\s*KALLANG\/WHAMPOA/gi, '')
    .replace(/,\s*BUKIT MERAH/gi, '')
    .replace(/,\s*QUEENSTOWN/gi, '')
    .replace(/,\s*GEYLANG/gi, '')
    .replace(/,\s*[A-Z\s]+,\s*Singapore/gi, ', Singapore')
    .trim();
  
  if (cleaned !== address) {
    alternatives.push(cleaned);
  }
  
  // Try with just the street name (remove block number)
  const parts = address.split(',')[0].trim().split(/\s+/);
  if (parts.length > 1) {
    const streetOnly = parts.slice(1).join(' ') + ', Singapore';
    alternatives.push(streetOnly);
  }
  
  // Try with "Road" instead of "RD"
  if (address.includes(' RD')) {
    alternatives.push(address.replace(/ RD/g, ' Road'));
  }
  
  // Try with "Street" instead of "ST"
  if (address.includes(' ST')) {
    alternatives.push(address.replace(/ ST/g, ' Street'));
  }
  
  // Try with "Avenue" instead of "AVE"
  if (address.includes(' AVE')) {
    alternatives.push(address.replace(/ AVE/g, ' Avenue'));
  }
  
  return alternatives;
}
