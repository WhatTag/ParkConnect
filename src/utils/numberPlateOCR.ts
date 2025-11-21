/**
 * Number Plate OCR Utilities
 * Extract and validate vehicle number plates from OCR text
 */

import { formatVehicleNumber } from './validation';

/**
 * Indian vehicle number plate patterns:
 * - Standard: XX-00-XX-0000 (e.g., MH-12-AB-1234)
 * - Compact: XX00XX0000 (e.g., MH12AB1234)
 * - With spaces: XX 00 XX 0000
 *
 * Format breakdown:
 * - 2 letters: State code (e.g., MH, KA, DL)
 * - 2 digits: District code (e.g., 01, 12)
 * - 1-3 letters: Series (e.g., A, AB, ABC)
 * - 4 digits: Unique number (e.g., 1234)
 */

export interface NumberPlateMatch {
  text: string;           // Original matched text
  formatted: string;      // Formatted version (XX-00-XX-0000)
  confidence: number;     // Confidence score (0-100)
  pattern: string;        // Pattern that matched
}

/**
 * Extract potential vehicle number plates from OCR text
 * @param ocrText - Raw text from OCR
 * @returns Array of potential number plate matches
 */
export const extractNumberPlates = (ocrText: string): NumberPlateMatch[] => {
  if (!ocrText || ocrText.trim().length === 0) {
    return [];
  }

  const matches: NumberPlateMatch[] = [];
  
  // Clean the text - remove extra spaces and normalize
  const cleanedText = ocrText
    .toUpperCase()
    .replace(/[|]/g, 'I')  // Common OCR mistake: | instead of I
    .replace(/[O]/g, '0')  // Common OCR mistake: O instead of 0 in numbers
    .replace(/\s+/g, ' ')
    .trim();

  // Pattern 1: Standard format with hyphens (XX-00-XX-0000)
  const pattern1 = /\b([A-Z]{2})[\s-]?(\d{2})[\s-]?([A-Z]{1,3})[\s-]?(\d{4})\b/g;
  let match;
  
  while ((match = pattern1.exec(cleanedText)) !== null) {
    const [fullMatch, state, district, series, number] = match;
    const rawPlate = `${state}${district}${series}${number}`;
    const formatted = formatVehicleNumber(rawPlate);

    matches.push({
      text: fullMatch,
      formatted,
      confidence: calculateConfidence(state, district, series, number),
      pattern: 'standard',
    });
  }

  // Pattern 2: Compact format without separators (XX00XX0000)
  const pattern2 = /\b([A-Z]{2})(\d{2})([A-Z]{1,3})(\d{4})\b/g;

  while ((match = pattern2.exec(cleanedText)) !== null) {
    const [fullMatch, state, district, series, number] = match;
    const rawPlate = `${state}${district}${series}${number}`;
    const formatted = formatVehicleNumber(rawPlate);

    // Avoid duplicates from pattern 1
    if (!matches.some(m => m.formatted === formatted)) {
      matches.push({
        text: fullMatch,
        formatted,
        confidence: calculateConfidence(state, district, series, number),
        pattern: 'compact',
      });
    }
  }

  // Pattern 3: With spaces (XX 00 XX 0000)
  const pattern3 = /\b([A-Z]{2})\s+(\d{2})\s+([A-Z]{1,3})\s+(\d{4})\b/g;

  while ((match = pattern3.exec(cleanedText)) !== null) {
    const [fullMatch, state, district, series, number] = match;
    const rawPlate = `${state}${district}${series}${number}`;
    const formatted = formatVehicleNumber(rawPlate);

    // Avoid duplicates
    if (!matches.some(m => m.formatted === formatted)) {
      matches.push({
        text: fullMatch,
        formatted,
        confidence: calculateConfidence(state, district, series, number),
        pattern: 'spaced',
      });
    }
  }

  // Sort by confidence (highest first)
  return matches.sort((a, b) => b.confidence - a.confidence);
};

/**
 * Calculate confidence score for a number plate match
 * @returns Confidence score (0-100)
 */
const calculateConfidence = (
  state: string,
  district: string,
  series: string,
  number: string
): number => {
  let confidence = 70; // Base confidence

  // Valid Indian state codes (common ones)
  const validStateCodes = [
    'AP', 'AR', 'AS', 'BR', 'CG', 'GA', 'GJ', 'HR', 'HP', 'JH', 'KA', 'KL',
    'MP', 'MH', 'MN', 'ML', 'MZ', 'NL', 'OD', 'PB', 'RJ', 'SK', 'TN', 'TS',
    'TR', 'UP', 'UK', 'WB', 'AN', 'CH', 'DN', 'DD', 'DL', 'LD', 'PY'
  ];

  if (validStateCodes.includes(state)) {
    confidence += 15;
  }

  // District code should be 01-99
  const districtNum = parseInt(district, 10);
  if (districtNum >= 1 && districtNum <= 99) {
    confidence += 10;
  }

  // Series should be 1-3 letters
  if (series.length >= 1 && series.length <= 3 && /^[A-Z]+$/.test(series)) {
    confidence += 5;
  }

  return Math.min(confidence, 100);
};

/**
 * Get the best number plate match from OCR text
 * @param ocrText - Raw text from OCR
 * @returns Best match or null
 */
export const getBestNumberPlate = (ocrText: string): NumberPlateMatch | null => {
  const matches = extractNumberPlates(ocrText);
  return matches.length > 0 ? matches[0] : null;
};

/**
 * Validate if a string looks like a valid number plate
 * @param text - Text to validate
 * @returns true if valid
 */
export const isValidNumberPlate = (text: string): boolean => {
  const matches = extractNumberPlates(text);
  return matches.length > 0 && matches[0].confidence >= 70;
};

