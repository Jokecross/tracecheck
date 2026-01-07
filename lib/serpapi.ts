/**
 * SerpAPI Service for Google Search
 * Documentation: https://serpapi.com/search-api
 */

const SERPAPI_BASE_URL = 'https://serpapi.com/search.json';

export interface SerpAPIOrganicResult {
  position: number;
  title: string;
  link: string;
  displayed_link: string;
  snippet: string;
  date?: string;
  source?: string;
}

export interface SerpAPIImageResult {
  position: number;
  thumbnail: string;
  original: string;
  title: string;
  source: string;
  link: string;
}

export interface SerpAPISearchResponse {
  organic_results?: SerpAPIOrganicResult[];
  images_results?: SerpAPIImageResult[];
  knowledge_graph?: {
    title?: string;
    description?: string;
    source?: { name: string; link: string };
  };
  error?: string;
}

/**
 * Search Google for a query (name or pseudo)
 */
export async function searchGoogle(query: string): Promise<SerpAPISearchResponse> {
  const apiKey = process.env.SERPAPI_KEY;
  
  if (!apiKey) {
    console.error('SERPAPI_KEY is not configured');
    throw new Error('SerpAPI key not configured');
  }

  const params = new URLSearchParams({
    q: query,
    api_key: apiKey,
    engine: 'google',
    google_domain: 'google.fr',
    gl: 'fr',
    hl: 'fr',
    num: '10',
  });

  const response = await fetch(`${SERPAPI_BASE_URL}?${params}`);

  if (!response.ok) {
    throw new Error(`SerpAPI error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

/**
 * Search Google Images for a query
 */
export async function searchGoogleImages(query: string): Promise<SerpAPISearchResponse> {
  const apiKey = process.env.SERPAPI_KEY;
  
  if (!apiKey) {
    console.error('SERPAPI_KEY is not configured');
    throw new Error('SerpAPI key not configured');
  }

  const params = new URLSearchParams({
    q: query,
    api_key: apiKey,
    engine: 'google_images',
    google_domain: 'google.fr',
    gl: 'fr',
    hl: 'fr',
    num: '5',
  });

  const response = await fetch(`${SERPAPI_BASE_URL}?${params}`);

  if (!response.ok) {
    throw new Error(`SerpAPI error: ${response.status}`);
  }

  return response.json();
}

/**
 * Detect the type of result based on URL/content
 */
export function detectResultType(result: SerpAPIOrganicResult): 'profile' | 'mention' | 'image' | 'leak' {
  const url = result.link.toLowerCase();
  const socialPlatforms = [
    'linkedin.com', 'facebook.com', 'twitter.com', 'x.com',
    'instagram.com', 'tiktok.com', 'youtube.com', 'pinterest.com',
    'github.com', 'gitlab.com', 'behance.net', 'dribbble.com',
    'medium.com', 'reddit.com', 'viadeo.com', 'xing.com',
  ];

  if (socialPlatforms.some(platform => url.includes(platform))) {
    return 'profile';
  }

  if (url.includes('forum') || url.includes('discussion') || result.snippet?.toLowerCase().includes('commentaire')) {
    return 'mention';
  }

  return 'mention';
}

/**
 * Calculate risk level based on result
 */
export function calculateResultRisk(result: SerpAPIOrganicResult): 'low' | 'medium' | 'high' {
  const snippet = result.snippet?.toLowerCase() || '';
  const title = result.title?.toLowerCase() || '';
  
  // High risk indicators
  const highRiskKeywords = ['fuite', 'leak', 'hack', 'breach', 'compromis', 'exposé', 'volé'];
  if (highRiskKeywords.some(kw => snippet.includes(kw) || title.includes(kw))) {
    return 'high';
  }

  // Medium risk - personal info visible
  const mediumRiskKeywords = ['email', 'téléphone', 'adresse', 'personnel', 'privé'];
  if (mediumRiskKeywords.some(kw => snippet.includes(kw) || title.includes(kw))) {
    return 'medium';
  }

  return 'low';
}

/**
 * Extract platform name from URL
 */
export function extractPlatformName(url: string): string {
  try {
    const hostname = new URL(url).hostname;
    const platformMap: Record<string, string> = {
      'linkedin.com': 'LinkedIn',
      'www.linkedin.com': 'LinkedIn',
      'facebook.com': 'Facebook',
      'www.facebook.com': 'Facebook',
      'twitter.com': 'Twitter/X',
      'x.com': 'Twitter/X',
      'instagram.com': 'Instagram',
      'www.instagram.com': 'Instagram',
      'github.com': 'GitHub',
      'youtube.com': 'YouTube',
      'www.youtube.com': 'YouTube',
      'pinterest.com': 'Pinterest',
      'www.pinterest.fr': 'Pinterest',
      'reddit.com': 'Reddit',
      'www.reddit.com': 'Reddit',
      'medium.com': 'Medium',
      'tiktok.com': 'TikTok',
      'www.tiktok.com': 'TikTok',
    };

    return platformMap[hostname] || hostname.replace('www.', '').split('.')[0];
  } catch {
    return 'Site web';
  }
}

/**
 * Calculate overall exposure score from search results
 */
export function calculateExposureScore(
  organicResults: SerpAPIOrganicResult[],
  imageResults: SerpAPIImageResult[]
): number {
  // Start with a good score
  let score = 90;

  // Deduct points for each result found
  score -= organicResults.length * 3;
  score -= imageResults.length * 2;

  // Extra deduction for social profiles (more exposure)
  const socialProfiles = organicResults.filter(r => detectResultType(r) === 'profile');
  score -= socialProfiles.length * 2;

  // Clamp between 20 and 95
  return Math.max(20, Math.min(95, score));
}
