import { computeImageSimilarity } from './imageAnalysisService.js';

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'with', 'and', 'or', 'in', 'on', 'at', 'near', 'of', 'to', 'for', 'is', 'was', 'it', 'by',
]);

const SYNONYMS = {
  smartphone: 'phone',
  mobile: 'phone',
  cellphone: 'phone',
  transparent: 'clear',
  protective: 'case',
  cover: 'case',
  dark: 'black',
  earphones: 'earbuds',
  airpods: 'earbuds',
  bag: 'backpack',
  rucksack: 'backpack',
  fob: 'key',
  keys: 'key',
  keyring: 'keychain',
};

function tokenize(text = '') {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w))
    .map((w) => SYNONYMS[w] || w);
}

/**
 * Computes Jaccard + Dice token similarity (0 to 100) with synonym normalization.
 */
export function computeTextSimilarity(textA = '', textB = '') {
  const tokensA = tokenize(textA);
  const tokensB = tokenize(textB);
  if (tokensA.length === 0 || tokensB.length === 0) return 0;

  const setA = new Set(tokensA);
  const setB = new Set(tokensB);
  let intersection = 0;
  for (const t of setA) {
    if (setB.has(t)) intersection += 1;
  }

  const dice = (2 * intersection) / (setA.size + setB.size);
  const jaccard = intersection / (setA.size + setB.size - intersection);
  return Math.round(((dice * 0.65 + jaccard * 0.35) * 100));
}

const LOCATION_CLUSTERS = [
  ['college library', 'main library', 'library', 'study hall', 'quiet study'],
  ['student center', 'cafeteria', 'espresso counter', 'dining hall'],
  ['engineering building', 'lab 304', 'innovation hub', 'tech wing'],
  ['sports complex', 'basketball courts', 'gym', 'treadmill'],
  ['north campus bus stop', 'bus stop', 'innovation hub'],
];

export function computeLocationSimilarity(locA = '', locB = '') {
  const a = locA.trim().toLowerCase();
  const b = locB.trim().toLowerCase();
  if (!a || !b) return 20;
  if (a === b) return 100;
  if (a.includes(b) || b.includes(a)) return 90;

  for (const cluster of LOCATION_CLUSTERS) {
    const matchA = cluster.some((place) => a.includes(place));
    const matchB = cluster.some((place) => b.includes(place));
    if (matchA && matchB) return 80;
  }

  return Math.max(15, computeTextSimilarity(a, b));
}

export function computeColorBrandSimilarity(itemA, itemB) {
  const colorA = (itemA.color || '').trim().toLowerCase();
  const colorB = (itemB.color || '').trim().toLowerCase();
  const brandA = (itemA.brand || '').trim().toLowerCase();
  const brandB = (itemB.brand || '').trim().toLowerCase();

  let colorScore = 30;
  if (colorA && colorB) {
    if (colorA === colorB) colorScore = 100;
    else if (colorA.includes(colorB) || colorB.includes(colorA)) colorScore = 82;
    else if (
      (colorA.includes('black') && colorB.includes('dark')) ||
      (colorB.includes('black') && colorA.includes('dark')) ||
      (colorA.includes('blue') && colorB.includes('blue'))
    ) {
      colorScore = 72;
    } else {
      colorScore = 10;
    }
  }

  let brandScore = 40;
  if (brandA && brandB) {
    if (brandA === brandB) brandScore = 100;
    else if (brandA.includes(brandB) || brandB.includes(brandA)) brandScore = 85;
    else brandScore = 10;
  }

  return Math.round(colorScore * 0.5 + brandScore * 0.5);
}

export function computeTimeSimilarity(itemA, itemB) {
  if (!itemA.date || !itemB.date) return 50;
  const dtA = new Date(`${itemA.date}T${itemA.time || '12:00'}:00`);
  const dtB = new Date(`${itemB.date}T${itemB.time || '12:00'}:00`);
  if (Number.isNaN(dtA.getTime()) || Number.isNaN(dtB.getTime())) return 50;

  const diffHours = Math.abs(dtB.getTime() - dtA.getTime()) / (1000 * 60 * 60);
  if (diffHours <= 2) return 100;
  if (diffHours <= 6) return 90;
  if (diffHours <= 24) return 78;
  if (diffHours <= 72) return 55;
  if (diffHours <= 168) return 35;
  return 15;
}

export function classifyMatch(score) {
  if (score >= 85) return { label: 'Excellent Match', tier: 'excellent' };
  if (score >= 65) return { label: 'Strong Match', tier: 'strong' };
  if (score >= 40) return { label: 'Possible Match', tier: 'possible' };
  return { label: 'Low Confidence', tier: 'low' };
}

/**
 * Weighted AI Matching Algorithm:
 * - Image similarity: 25%
 * - Description similarity: 20%
 * - Item name similarity: 15%
 * - Location similarity: 15%
 * - Category similarity: 10%
 * - Colour and brand: 10%
 * - Time similarity: 5%
 */
export function evaluateMatch(lostItem, foundItem) {
  const imageResult = computeImageSimilarity(lostItem, foundItem);
  const descriptionScore = computeTextSimilarity(
    `${lostItem.description} ${lostItem.identifyingFeatures || ''}`,
    `${foundItem.description} ${foundItem.identifyingFeatures || ''}`
  );
  const nameScore = computeTextSimilarity(lostItem.itemName, foundItem.itemName);
  const locationScore = computeLocationSimilarity(lostItem.location, foundItem.location);
  const categoryScore =
    (lostItem.category || '').toLowerCase() === (foundItem.category || '').toLowerCase() ? 100 : 15;
  const colorBrandScore = computeColorBrandSimilarity(lostItem, foundItem);
  const timeScore = computeTimeSimilarity(lostItem, foundItem);

  const weightedScore = Math.round(
    imageResult.score * 0.25 +
    descriptionScore * 0.20 +
    nameScore * 0.15 +
    locationScore * 0.15 +
    categoryScore * 0.10 +
    colorBrandScore * 0.10 +
    timeScore * 0.05
  );

  const classification = classifyMatch(weightedScore);

  const matchingFactors = [];
  const differences = [];

  if (categoryScore === 100) matchingFactors.push(`Same category (${lostItem.category})`);
  else differences.push(`Category mismatch (${lostItem.category} vs ${foundItem.category})`);

  if (locationScore >= 85) matchingFactors.push(`Same or adjacent location (${lostItem.location})`);
  else if (locationScore >= 60) matchingFactors.push(`Nearby campus zone (${lostItem.location} ↔ ${foundItem.location})`);
  else differences.push(`Different locations (${lostItem.location} vs ${foundItem.location})`);

  if (colorBrandScore >= 80) matchingFactors.push(`Matching color & brand (${lostItem.color} ${lostItem.brand})`);
  else differences.push(`Color/brand variance (${lostItem.color}/${lostItem.brand} vs ${foundItem.color}/${foundItem.brand})`);

  if (nameScore >= 65) matchingFactors.push('High item title similarity');
  if (descriptionScore >= 60) matchingFactors.push('Shared descriptive attributes & identifying clues');
  else differences.push('Description wording differs');

  if (timeScore >= 80) matchingFactors.push('Reported within the same timeframe');
  else if (timeScore < 50) differences.push(`Reported on different dates (${lostItem.date} vs ${foundItem.date})`);

  if (imageResult.score >= 75) matchingFactors.push(`Visual feature alignment (${imageResult.score}%)`);

  const aiExplanation =
    weightedScore >= 85
      ? `High-confidence match (${weightedScore}%). Both reports describe a ${lostItem.color} ${lostItem.brand || lostItem.category} around ${lostItem.location} within a tight timeframe.`
      : weightedScore >= 65
      ? `Strong match (${weightedScore}%). Core attributes (category, visual tone, and descriptive keywords) align closely; ownership verification is recommended.`
      : weightedScore >= 40
      ? `Possible match (${weightedScore}%). Partial overlap detected, though some location, time, or attribute details differ.`
      : `Low confidence (${weightedScore}%). Minimal overlap between these reports.`;

  return {
    id: `${lostItem.id}__${foundItem.id}`,
    lostItemId: lostItem.id,
    foundItemId: foundItem.id,
    score: weightedScore,
    classification: classification.label,
    tier: classification.tier,
    breakdown: {
      image: { score: imageResult.score, weight: 25, mode: imageResult.mode },
      description: { score: descriptionScore, weight: 20 },
      name: { score: nameScore, weight: 15 },
      location: { score: locationScore, weight: 15 },
      category: { score: categoryScore, weight: 10 },
      colorBrand: { score: colorBrandScore, weight: 10 },
      time: { score: timeScore, weight: 5 },
    },
    matchingFactors,
    differences,
    aiExplanation,
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Runs matching across all active lost and found items.
 * Returns matches sorted by highest score (filtering out very low noise < 30% unless needed).
 */
export function runGlobalMatching(items) {
  const lostItems = items.filter((i) => i.type === 'lost');
  const foundItems = items.filter((i) => i.type === 'found');
  const matches = [];

  for (const lost of lostItems) {
    for (const found of foundItems) {
      const result = evaluateMatch(lost, found);
      if (result.score >= 35) {
        matches.push(result);
      }
    }
  }

  return matches.sort((a, b) => b.score - a.score);
}
