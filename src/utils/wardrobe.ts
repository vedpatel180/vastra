import type { GarmentType, Product, WardrobeItem } from '../types';

export function hexToRgb(hex: string): [number, number, number] {
  const cleaned = hex.replace('#', '').trim();
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [128, 128, 128];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function colorDistance(hexA: string, hexB: string): number {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
}

function isNeutralHex(hex: string): boolean {
  const [r, g, b] = hexToRgb(hex);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max - min < 32;
}

const COMPLEMENTARY_PAIRS: Record<GarmentType, GarmentType[]> = {
  kurta: ['trousers', 'jacket', 'scarf', 'shoe', 'jewelry'],
  saree: ['jewelry', 'shoe', 'bag', 'scarf'],
  jacket: ['shirt', 'trousers', 'kurta', 'shoe', 'scarf'],
  trousers: ['shirt', 'kurta', 'jacket', 'shoe', 'bag'],
  dress: ['jacket', 'shoe', 'bag', 'jewelry', 'scarf'],
  shirt: ['trousers', 'jacket', 'shoe', 'bag'],
  shoe: ['kurta', 'trousers', 'dress', 'saree', 'jacket', 'shirt'],
  bag: ['dress', 'saree', 'kurta', 'trousers', 'shirt', 'jacket'],
  scarf: ['kurta', 'jacket', 'dress', 'shirt', 'saree'],
  jewelry: ['saree', 'kurta', 'dress', 'jacket'],
};

export interface WardrobeMatchResult {
  item: WardrobeItem;
  score: number;
  reason: string;
}

export function findWardrobeMatches(
  product: Pick<Product, 'garmentType' | 'colorHex' | 'colorName'>,
  wardrobe: WardrobeItem[]
): WardrobeMatchResult[] {
  const compatibleTypes = COMPLEMENTARY_PAIRS[product.garmentType] ?? [];
  const results: WardrobeMatchResult[] = [];

  for (const item of wardrobe) {
    if (!compatibleTypes.includes(item.type)) continue;
    const dist = colorDistance(product.colorHex, item.colorHex);
    const neutralPair = isNeutralHex(product.colorHex) || isNeutralHex(item.colorHex);

    let score = 60;
    let reason = `Balances ${item.type} silhouette`;

    if (neutralPair) {
      score = 92;
      reason = `Timeless neutral contrast with ${item.colorName} ${item.type}`;
    } else if (dist > 140) {
      score = 86;
      reason = `Rich tonal contrast alongside ${item.colorName}`;
    } else if (dist > 45 && dist <= 105) {
      score = 78;
      reason = `Refined monochromatic layering in ${item.colorName}`;
    }

    results.push({ item, score, reason });
  }

  return results.sort((a, b) => b.score - a.score).slice(0, 4);
}

export interface DuplicateCheckResult {
  isDuplicate: boolean;
  matchedItem?: WardrobeItem;
  similarityScore: number;
}

export function detectDuplicateInWardrobe(
  product: Pick<Product, 'garmentType' | 'colorHex'>,
  wardrobe: WardrobeItem[]
): DuplicateCheckResult {
  let bestMatch: WardrobeItem | undefined;
  let bestSimilarity = 0;

  for (const item of wardrobe) {
    if (item.type !== product.garmentType) continue;
    const dist = colorDistance(product.colorHex, item.colorHex);
    const similarity = Math.max(0, Math.round((1 - dist / 441.67) * 100));
    if (similarity > bestSimilarity) {
      bestSimilarity = similarity;
      bestMatch = item;
    }
  }

  return {
    isDuplicate: bestSimilarity >= 84 && Boolean(bestMatch),
    matchedItem: bestSimilarity >= 84 ? bestMatch : undefined,
    similarityScore: bestSimilarity,
  };
}
