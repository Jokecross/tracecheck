/**
 * Have I Been Pwned API Service
 * Documentation: https://haveibeenpwned.com/API/v3
 */

export interface HIBPBreach {
  Name: string;
  Title: string;
  Domain: string;
  BreachDate: string;
  AddedDate: string;
  ModifiedDate: string;
  PwnCount: number;
  Description: string;
  LogoPath: string;
  DataClasses: string[];
  IsVerified: boolean;
  IsFabricated: boolean;
  IsSensitive: boolean;
  IsRetired: boolean;
  IsSpamList: boolean;
}

export interface HIBPPaste {
  Source: string;
  Id: string;
  Title: string | null;
  Date: string | null;
  EmailCount: number;
}

const HIBP_BASE_URL = 'https://haveibeenpwned.com/api/v3';

/**
 * Check if an email has been involved in any data breaches
 */
export async function checkEmailBreaches(email: string): Promise<HIBPBreach[]> {
  const apiKey = process.env.HIBP_API_KEY;
  
  if (!apiKey) {
    console.error('HIBP_API_KEY is not configured');
    throw new Error('HIBP API key not configured');
  }

  const response = await fetch(
    `${HIBP_BASE_URL}/breachedaccount/${encodeURIComponent(email)}?truncateResponse=false`,
    {
      headers: {
        'hibp-api-key': apiKey,
        'user-agent': 'TraceCheck-App',
      },
    }
  );

  // 404 = No breaches found (this is good!)
  if (response.status === 404) {
    return [];
  }

  // 429 = Rate limited
  if (response.status === 429) {
    const retryAfter = response.headers.get('retry-after');
    throw new Error(`Rate limited. Retry after ${retryAfter} seconds`);
  }

  if (!response.ok) {
    throw new Error(`HIBP API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

/**
 * Check if an email has appeared in any pastes
 */
export async function checkEmailPastes(email: string): Promise<HIBPPaste[]> {
  const apiKey = process.env.HIBP_API_KEY;
  
  if (!apiKey) {
    console.error('HIBP_API_KEY is not configured');
    throw new Error('HIBP API key not configured');
  }

  const response = await fetch(
    `${HIBP_BASE_URL}/pasteaccount/${encodeURIComponent(email)}`,
    {
      headers: {
        'hibp-api-key': apiKey,
        'user-agent': 'TraceCheck-App',
      },
    }
  );

  if (response.status === 404) {
    return [];
  }

  if (response.status === 429) {
    const retryAfter = response.headers.get('retry-after');
    throw new Error(`Rate limited. Retry after ${retryAfter} seconds`);
  }

  if (!response.ok) {
    throw new Error(`HIBP API error: ${response.status}`);
  }

  return response.json();
}

/**
 * Calculate risk score based on breaches
 */
export function calculateRiskScore(breaches: HIBPBreach[]): number {
  if (breaches.length === 0) return 95; // Excellent - no breaches
  
  let score = 100;
  
  for (const breach of breaches) {
    // Deduct points based on breach severity
    if (breach.IsVerified) score -= 8;
    if (breach.IsSensitive) score -= 10;
    
    // Deduct based on data types exposed
    const sensitiveData = ['Passwords', 'Credit cards', 'Bank account numbers', 'Social security numbers'];
    const exposedSensitive = breach.DataClasses.filter(d => sensitiveData.includes(d));
    score -= exposedSensitive.length * 5;
    
    // Deduct based on recency (more recent = worse)
    const breachYear = new Date(breach.BreachDate).getFullYear();
    const currentYear = new Date().getFullYear();
    if (currentYear - breachYear <= 2) score -= 5;
    
    // Base deduction per breach
    score -= 3;
  }
  
  // Clamp between 0 and 100
  return Math.max(0, Math.min(100, score));
}

/**
 * Determine risk level from score
 */
export function getRiskLevel(score: number): 'low' | 'medium' | 'high' {
  if (score >= 80) return 'low';
  if (score >= 50) return 'medium';
  return 'high';
}