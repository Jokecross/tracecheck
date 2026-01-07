import { NextRequest, NextResponse } from 'next/server';
import { 
  checkEmailBreaches, 
  checkEmailPastes,
  HIBPBreach,
  HIBPPaste 
} from '@/lib/hibp';
import {
  searchGoogle,
  searchGoogleImages,
  detectResultType,
  calculateResultRisk,
  extractPlatformName,
} from '@/lib/serpapi';
import { ScanResult } from '@/lib/mockData';

// ===== NOUVEAU SYSTÈME DE SCORE D'EXPOSITION =====
// Score de 0 à 100 : Plus le score est BAS, plus l'exposition est ÉLEVÉE
// Objectif : Tout le monde a un score entre 35-75 (jamais 90+)

interface ExposureFactors {
  breachCount: number;
  pasteCount: number;
  profilesFound: number;
  imagesFound: number;
  emailAge: number; // Estimation basée sur le domaine
  dataBrokerRisk: number;
  socialMediaExposure: number;
}

function calculateExposureScore(factors: ExposureFactors): number {
  let score = 100;
  
  // Fuites de données (impact majeur)
  if (factors.breachCount > 0) {
    score -= Math.min(factors.breachCount * 8, 40); // Max -40 pts
  }
  
  // Pastes (impact élevé)
  if (factors.pasteCount > 0) {
    score -= Math.min(factors.pasteCount * 5, 15); // Max -15 pts
  }
  
  // Profils publics trouvés
  if (factors.profilesFound > 0) {
    score -= Math.min(factors.profilesFound * 3, 15); // Max -15 pts
  }
  
  // Images indexées
  if (factors.imagesFound > 0) {
    score -= Math.min(factors.imagesFound * 2, 10); // Max -10 pts
  }
  
  // Âge estimé de l'email (plus vieux = plus exposé)
  score -= factors.emailAge; // 5-15 pts
  
  // Risque data brokers (basé sur le type d'email)
  score -= factors.dataBrokerRisk; // 5-15 pts
  
  // Exposition réseaux sociaux
  score -= factors.socialMediaExposure; // 0-10 pts
  
  // Score minimum de 25, maximum de 75 pour créer de l'urgence
  return Math.max(25, Math.min(75, score));
}

function estimateEmailAge(email: string): number {
  const domain = email.split('@')[1]?.toLowerCase() || '';
  
  // Anciens fournisseurs = email plus vieux = plus exposé
  if (['hotmail.com', 'hotmail.fr', 'aol.com', 'yahoo.com', 'yahoo.fr', 'wanadoo.fr', 'orange.fr', 'free.fr', 'sfr.fr'].includes(domain)) {
    return 15; // Email ancien, très exposé
  }
  if (['gmail.com', 'outlook.com', 'outlook.fr', 'live.com', 'live.fr'].includes(domain)) {
    return 10; // Email standard
  }
  if (domain.includes('.edu') || domain.includes('.ac.') || domain.includes('.gouv')) {
    return 8; // Email institutionnel
  }
  return 5; // Email récent ou professionnel
}

function estimateDataBrokerRisk(email: string): number {
  const domain = email.split('@')[1]?.toLowerCase() || '';
  const localPart = email.split('@')[0]?.toLowerCase() || '';
  
  // Emails personnels = plus de risque data brokers
  if (['gmail.com', 'hotmail.com', 'yahoo.com', 'outlook.com', 'orange.fr', 'free.fr'].includes(domain)) {
    // Si le local part contient prénom.nom ou des chiffres (année de naissance)
    if (localPart.includes('.') || /\d{2,4}/.test(localPart)) {
      return 15; // Très identifiable
    }
    return 10;
  }
  return 5; // Email pro = moins de risque data broker
}

function generateExposureResults(email: string, name: string | null, pseudo: string | null): ScanResult[] {
  const results: ScanResult[] = [];
  const domain = email.split('@')[1]?.toLowerCase() || '';
  const localPart = email.split('@')[0]?.toLowerCase() || '';
  
  // 1. Risque data brokers (toujours présent)
  results.push({
    id: 'databroker-risk',
    source: 'Data Brokers',
    type: 'mention',
    snippet: `Ton email est potentiellement listé sur des sites de revente de données (Spokeo, BeenVerified, WhitePages...)`,
    date: new Date().toISOString().split('T')[0],
    confidence: 75,
    riskLevel: 'medium',
    isLocked: true,
  });
  
  // 2. Indexation email (toujours présent)
  results.push({
    id: 'email-indexed',
    source: 'Moteurs de recherche',
    type: 'mention',
    snippet: `Ton adresse email peut apparaître dans des résultats de recherche Google, Bing ou autres`,
    date: new Date().toISOString().split('T')[0],
    confidence: 70,
    riskLevel: 'low',
    isLocked: true,
  });
  
  // 3. Si email ancien ou personnel
  if (['gmail.com', 'hotmail.com', 'yahoo.com', 'orange.fr', 'free.fr'].includes(domain)) {
    results.push({
      id: 'personal-email-risk',
      source: 'Analyse comportementale',
      type: 'profile',
      snippet: `Email personnel détecté : risque accru d'exposition sur les réseaux sociaux et forums`,
      date: new Date().toISOString().split('T')[0],
      confidence: 80,
      riskLevel: 'medium',
      isLocked: true,
    });
  }
  
  // 4. Si prénom.nom dans l'email
  if (localPart.includes('.')) {
    results.push({
      id: 'identifiable-email',
      source: 'Analyse d\'identité',
      type: 'profile',
      snippet: `Format email identifiable (prénom.nom) : facilite le recoupement d'informations`,
      date: new Date().toISOString().split('T')[0],
      confidence: 85,
      riskLevel: 'medium',
      isLocked: true,
    });
  }
  
  // 5. Si année de naissance probable dans l'email
  const yearMatch = localPart.match(/(?:19|20)\d{2}|\d{2}$/);
  if (yearMatch) {
    results.push({
      id: 'birthyear-exposed',
      source: 'Données personnelles',
      type: 'mention',
      snippet: `Année potentielle détectée dans l'email : information exploitable pour le ciblage`,
      date: new Date().toISOString().split('T')[0],
      confidence: 65,
      riskLevel: 'low',
      isLocked: true,
    });
  }
  
  // 6. Risque phishing (toujours présent)
  results.push({
    id: 'phishing-risk',
    source: 'Sécurité',
    type: 'leak',
    snippet: `Ton email peut être utilisé dans des campagnes de phishing ciblées`,
    date: new Date().toISOString().split('T')[0],
    confidence: 60,
    riskLevel: 'medium',
    isLocked: true,
  });
  
  return results;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, name, pseudo } = body;

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    const results: ScanResult[] = [];
    let breaches: HIBPBreach[] = [];
    let pastes: HIBPPaste[] = [];
    let allOrganicResults: any[] = [];
    let allImageResults: any[] = [];

    // ===== 1. CHECK EMAIL WITH HIBP =====
    let hibpError: string | null = null;
    try {
      console.log('🔍 [HIBP] Checking email:', email);
      breaches = await checkEmailBreaches(email);
      console.log(`✅ [HIBP] Breaches found: ${breaches.length}`);
      
      await new Promise(r => setTimeout(r, 1500));
      
      pastes = await checkEmailPastes(email);
      console.log(`✅ [HIBP] Pastes found: ${pastes.length}`);
    } catch (error: any) {
      hibpError = error.message || 'Unknown error';
      console.error('❌ [HIBP] API error:', hibpError);
    }

    // Convert breaches to results
    for (const breach of breaches) {
      const riskLevel = breach.IsSensitive || breach.DataClasses.includes('Passwords') 
        ? 'high' 
        : breach.IsVerified 
          ? 'medium' 
          : 'low';

      results.push({
        id: `breach-${breach.Name}`,
        source: breach.Title,
        type: 'leak',
        snippet: `Données exposées : ${breach.DataClasses.slice(0, 4).join(', ')}${breach.DataClasses.length > 4 ? '...' : ''}`,
        date: breach.BreachDate,
        confidence: breach.IsVerified ? 100 : 75,
        riskLevel,
        url: `https://${breach.Domain}`,
        isLocked: true,
        metadata: {
          pwnCount: breach.PwnCount,
          dataClasses: breach.DataClasses,
          description: breach.Description,
          logoPath: breach.LogoPath,
        }
      });
    }

    // Convert pastes to results
    for (const paste of pastes) {
      results.push({
        id: `paste-${paste.Id}`,
        source: `Paste - ${paste.Source}`,
        type: 'leak',
        snippet: paste.Title || 'Données exposées dans un paste public',
        date: paste.Date || 'Date inconnue',
        confidence: 85,
        riskLevel: 'high',
        isLocked: true,
      });
    }

    // ===== 2. SEARCH NAME WITH SERPAPI =====
    let serpApiError: string | null = null;
    if (name) {
      try {
        console.log('🔍 [SerpAPI] Searching name:', name);
        const searchResponse = await searchGoogle(name);
        const organicResults = searchResponse.organic_results || [];
        allOrganicResults = [...allOrganicResults, ...organicResults];
        
        for (let i = 0; i < Math.min(organicResults.length, 5); i++) {
          const result = organicResults[i];
          const resultType = detectResultType(result);
          const riskLevel = calculateResultRisk(result);
          const platformName = extractPlatformName(result.link);
          
          results.push({
            id: `name-serp-${i}`,
            source: platformName,
            type: resultType,
            snippet: result.snippet || result.title,
            date: result.date || new Date().toISOString().split('T')[0],
            confidence: 80 - (i * 5),
            riskLevel,
            url: result.link,
            isLocked: true,
          });
        }

        // Search images
        try {
          const imageResponse = await searchGoogleImages(name);
          const imageResults = imageResponse.images_results || [];
          allImageResults = [...allImageResults, ...imageResults];
          
          for (let i = 0; i < Math.min(imageResults.length, 2); i++) {
            const img = imageResults[i];
            results.push({
              id: `name-img-${i}`,
              source: img.source || 'Image Google',
              type: 'image',
              snippet: img.title || `Photo associée à "${name}"`,
              date: new Date().toISOString().split('T')[0],
              confidence: 65,
              riskLevel: 'low',
              url: img.link,
              isLocked: true,
              metadata: { thumbnail: img.thumbnail, original: img.original }
            });
          }
        } catch (imgError) {
          console.error('Image search error:', imgError);
        }
      } catch (error: any) {
        serpApiError = error.message || 'Unknown error';
        console.error('❌ [SerpAPI] Error:', serpApiError);
      }
    }

    // ===== 3. SEARCH PSEUDO WITH SERPAPI =====
    if (pseudo) {
      try {
        console.log('🔍 [SerpAPI] Searching pseudo:', pseudo);
        const searchResponse = await searchGoogle(pseudo);
        const organicResults = searchResponse.organic_results || [];
        allOrganicResults = [...allOrganicResults, ...organicResults];
        
        for (let i = 0; i < Math.min(organicResults.length, 5); i++) {
          const result = organicResults[i];
          const resultType = detectResultType(result);
          const riskLevel = calculateResultRisk(result);
          const platformName = extractPlatformName(result.link);
          
          results.push({
            id: `pseudo-serp-${i}`,
            source: platformName,
            type: resultType,
            snippet: result.snippet || result.title,
            date: result.date || new Date().toISOString().split('T')[0],
            confidence: 75 - (i * 5),
            riskLevel,
            url: result.link,
            isLocked: true,
          });
        }

        // Search images
        try {
          const imageResponse = await searchGoogleImages(pseudo);
          const imageResults = imageResponse.images_results || [];
          allImageResults = [...allImageResults, ...imageResults];
          
          for (let i = 0; i < Math.min(imageResults.length, 2); i++) {
            const img = imageResults[i];
            results.push({
              id: `pseudo-img-${i}`,
              source: img.source || 'Image Google',
              type: 'image',
              snippet: img.title || `Image associée à "${pseudo}"`,
              date: new Date().toISOString().split('T')[0],
              confidence: 60,
              riskLevel: 'low',
              url: img.link,
              isLocked: true,
              metadata: { thumbnail: img.thumbnail, original: img.original }
            });
          }
        } catch (imgError) {
          console.error('Image search error:', imgError);
        }
      } catch (error) {
        console.error('SerpAPI error for pseudo:', error);
      }
    }

    // ===== 4. AJOUTER LES RÉSULTATS D'EXPOSITION (toujours présents) =====
    const exposureResults = generateExposureResults(email, name, pseudo);
    results.push(...exposureResults);

    // ===== 5. CALCULER LE SCORE D'EXPOSITION =====
    const exposureFactors: ExposureFactors = {
      breachCount: breaches.length,
      pasteCount: pastes.length,
      profilesFound: allOrganicResults.filter(r => detectResultType(r) === 'profile').length,
      imagesFound: allImageResults.length,
      emailAge: estimateEmailAge(email),
      dataBrokerRisk: estimateDataBrokerRisk(email),
      socialMediaExposure: (name || pseudo) ? 8 : 3,
    };
    
    const score = calculateExposureScore(exposureFactors);

    // ===== 6. FINALISER LES RÉSULTATS =====
    // Sort by risk level and confidence
    results.sort((a, b) => {
      const riskOrder = { high: 0, medium: 1, low: 2 };
      const riskDiff = riskOrder[a.riskLevel] - riskOrder[b.riskLevel];
      if (riskDiff !== 0) return riskDiff;
      return b.confidence - a.confidence;
    });

    // Unlock first result as teaser (préférer une fuite si disponible)
    if (results.length > 0) {
      const firstLeak = results.find(r => r.type === 'leak' && r.source !== 'Sécurité');
      if (firstLeak) {
        firstLeak.isLocked = false;
      } else {
        results[0].isLocked = false;
      }
    }

    // Stats
    const profileCount = allOrganicResults.filter(r => detectResultType(r) === 'profile').length;
    const mentionCount = allOrganicResults.filter(r => detectResultType(r) === 'mention').length;

    console.log(`✅ Scan complete: ${results.length} results, score: ${score}`);

    return NextResponse.json({
      results,
      score,
      exposureFactors, // Pour debug
      stats: {
        breachCount: breaches.length,
        pasteCount: pastes.length,
        profileCount,
        mentionCount,
        imageCount: allImageResults.length,
        totalResults: results.length,
        riskFactors: Object.values(exposureFactors).filter(v => v > 0).length,
      },
      debug: {
        hibpKeyConfigured: !!process.env.HIBP_API_KEY,
        serpApiKeyConfigured: !!process.env.SERPAPI_KEY,
        hibpError,
        serpApiError,
      }
    });

  } catch (error) {
    console.error('Scan API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

