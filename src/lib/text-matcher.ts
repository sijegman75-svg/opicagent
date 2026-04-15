// Design Ref: §9.3 — Domain layer, text similarity matching
// Plan SC: SC-3 — STT 음성 인식 후 텍스트 매칭 평가

/**
 * Normalize text for comparison:
 * - lowercase
 * - remove punctuation
 * - trim whitespace
 */
function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Calculate similarity between two strings (0~1).
 * Uses word-level comparison for robustness with STT output.
 */
export function calculateSimilarity(original: string, recognized: string): number {
  const origWords = normalize(original).split(' ');
  const recWords = normalize(recognized).split(' ');

  if (origWords.length === 0) return 0;

  let matchCount = 0;
  const recCopy = [...recWords];

  for (const word of origWords) {
    const idx = recCopy.indexOf(word);
    if (idx !== -1) {
      matchCount++;
      recCopy.splice(idx, 1);
    }
  }

  return matchCount / origWords.length;
}

/**
 * Check if recognized text matches the original sentence.
 * Threshold: 90% word match (configurable).
 */
export function isMatch(original: string, recognized: string, threshold = 0.9): boolean {
  return calculateSimilarity(original, recognized) >= threshold;
}
