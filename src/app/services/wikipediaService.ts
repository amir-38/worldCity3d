import { WikiData } from '../types';

export async function getCityWiki(cityName: string): Promise<WikiData | null> {
  try {
    const encodedName = encodeURIComponent(cityName);
    const response = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodedName}`);
    
    if (!response.ok) {
      if (response.status === 404) return null; // No wiki page found
      throw new Error(`Wikipedia API error: ${response.status}`);
    }

    const data = await response.json();
    
    return {
      extract: data.extract,
      description: data.description || 'Global Location',
      thumbnail: data.thumbnail?.source
    };
  } catch (error) {
    console.error('Failed to fetch Wikipedia data:', error);
    return null;
  }
}
