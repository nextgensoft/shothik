/**
 * Automated Anti-Spam, Hate Speech & Content Moderation Engine
 * Stage 2: Civic Whistleblower Safeguards
 */

export interface ModerationAnalysis {
  isSevereViolation: boolean;
  violationReason?: string;
  riskLevel: 'CLEAN' | 'MEDIUM' | 'HIGH';
  isFlagged: boolean;
  flags: string[];
  normalizedText: string;
}

// ─── 1. Normalized Text Cleaner ────────────────────────────────────────────────
export function normalizeCivicText(input: string): string {
  if (!input) return '';
  return input
    // Remove zero-width characters and invisible control codepoints
    .replace(/[\u200B-\u200D\uFEFF\u00A0\u200E\u200F]/g, '')
    // Replace multiple newlines or tabs with a single space
    .replace(/[\r\n\t]+/g, ' ')
    // Normalize repeated punctuation to maximum 2 chars (e.g. "!!!!!" -> "!!")
    .replace(/([!?.,;:-])\1{2,}/g, '$1$1')
    .trim();
}

// ─── 2. Severe Prohibited Terms (Bengali & English) ───────────────────────────
// These represent extreme hate slurs, explicit vulgarity, and physical death threats.
const SEVERE_PROHIBITED_PATTERNS: RegExp[] = [
  // Violent threats & extremist incitement
  /\b(kill|murder|bomb|behead|assassinate|slaughter|massacre)\s+(you|them|all|minister|officer|police|judge)\b/iu,
  /(?:^|[^\p{L}\p{N}])(মেরে\s*ফেল[া-ৌ]*|হত্যা\s*কর[া-ৌ]*|বোমা\s*মার[া-ৌ]*|বোমা\s*মেরে|উড়িয়ে\s*দে[া-ৌ]*|উড়িয়ে\s*দি[া-ৌ]*|গলা\s*কাট[া-ৌ]*|গলা\s*কেটে|খুন\s*কর[া-ৌ]*)(?:$|[^\p{L}\p{N}])/iu,

  // Severe English profanities & sexual slurs
  /\b(fuck|fucker|fucking|bitch|bastard|cunt|motherfucker|asshole|dickhead|whore|slut)\b/iu,
  
  // Severe Bengali vulgarities & slurs (Bengali & Banglish)
  /(?:^|[^\p{L}\p{N}])(মাগীর\s*পোলা|খানকির\s*পোলা|কুত্তার\s*বাচ্চা|চোদার|চুদি|চোদনা|বেশ্যা|হারামজাদা|মাদারচোদ|ভোদাই|খানকি|বালছাল|শুয়োরের\s*বাচ্চা)(?:$|[^\p{L}\p{N}])/iu,
  /\b(khankir\s*pola|magir\s*pola|kuttar\s*bachha|madarchod|bessha|haramzada|balchal|chudna|chodna)\b/iu,

  // Communal / Sectarian slurs targeting groups
  /(?:^|[^\p{L}\p{N}])(মালাউন|কাফের\s*মেরে|নাস্তিক\s*কসাই)(?:$|[^\p{L}\p{N}])/iu,
  /\b(malaun|kafir\s*kill)\b/iu,
];

// ─── 3. Borderline / Suspicious Keywords (Flagged for Admin Review) ────────────
const SUSPICIOUS_FLAGS_PATTERNS: Array<{ pattern: RegExp; tag: string }> = [
  { pattern: /(?:^|[^\p{L}\p{N}])(টাকা\s*না\s*দিলে\s*দেখে\s*নেব|উচিত\s*শিক্ষা\s*দেওয়া\s*হবে)(?:$|[^\p{L}\p{N}])/iu, tag: 'সম্ভাব্য হুমকি (Threat Warning)' },
  { pattern: /(?:^|[^\p{L}\p{N}])(দালাল|চোর|বাটপার|চিটার|ডাকাত)(?:$|[^\p{L}\p{N}])/iu, tag: 'অপবাদমূলক শব্দ (Name-calling)' },
  { pattern: /\b(thief|cheat|fraud|corrupt\s*bastard)\b/iu, tag: 'Unverified Slur' },
  { pattern: /(https?:\/\/[^\s]+|www\.[^\s]+)/iu, tag: 'বাহ্যিক লিঙ্ক (External URL Link)' },
  { pattern: /(\+?88)?01[3-9]\d{8}/gu, tag: 'ব্যক্তিগত ফোন নম্বর (Personal Phone Number)' },
];

// ─── 4. Gibberish & Low-Quality Heuristic ──────────────────────────────────────
export function detectGibberishOrMashing(text: string): { isGibberish: boolean; reason?: string } {
  if (text.length < 20) {
    return { isGibberish: false };
  }

  // Check 1: Excessive identical character repetition (e.g. "aaaaaaaaaaaa" or "11111111111")
  if (/(.)\1{7,}/.test(text)) {
    return { isGibberish: true, reason: 'অস্বাভাবিক বর্ণ পুনরাবৃত্তি (Excessive Character Repetition)' };
  }

  // Check 2: Single word excessively long with no spacing (keyboard smashing)
  const words = text.split(/\s+/);
  const longestWord = words.reduce((max, w) => (w.length > max.length ? w : max), '');
  if (longestWord.length > 40 && !longestWord.startsWith('http')) {
    return { isGibberish: true, reason: 'শব্দহীন দীর্ঘ অক্ষরগুচ্ছ (Unbroken String Spam)' };
  }

  // Check 3: Unique character entropy ratio
  const uniqueChars = new Set(text.toLowerCase().replace(/\s/g, '')).size;
  const totalChars = text.replace(/\s/g, '').length;
  if (totalChars > 30 && uniqueChars / totalChars < 0.12) {
    return { isGibberish: true, reason: 'স্বল্প বৈচিত্র্যপূর্ণ অক্ষর (Low Character Entropy)' };
  }

  return { isGibberish: false };
}

// ─── 5. Duplicate Similarity Check (Token-based Jaccard Index) ─────────────────
export function calculateTextSimilarity(textA: string, textB: string): number {
  const getTokens = (t: string) =>
    new Set(
      t
        .toLowerCase()
        .replace(/[^\w\u0980-\u09FF\s]/g, '')
        .split(/\s+/)
        .filter((w) => w.length > 2)
    );

  const tokensA = getTokens(textA);
  const tokensB = getTokens(textB);

  if (tokensA.size === 0 || tokensB.size === 0) return 0;

  let intersectionCount = 0;
  tokensA.forEach((token) => {
    if (tokensB.has(token)) intersectionCount++;
  });

  const unionCount = new Set([...tokensA, ...tokensB]).size;
  return intersectionCount / unionCount;
}

// ─── 6. Comprehensive Moderation Scanner ───────────────────────────────────────
export function analyzeReportContent(
  rawDescription: string,
  recentSimilarDescriptions: string[] = []
): ModerationAnalysis {
  const normalized = normalizeCivicText(rawDescription);
  const flags: string[] = [];

  // A. Check Severe Prohibited Content
  for (const pattern of SEVERE_PROHIBITED_PATTERNS) {
    if (pattern.test(normalized)) {
      return {
        isSevereViolation: true,
        violationReason:
          'প্রতিবেদনটিতে আপত্তিকর, অবমাননাকর বা নিষিদ্ধ শব্দাবলি চিহ্নিত হয়েছে। দয়া করে দায়িত্বশীল ও তথ্যভিত্তিক ভাষা ব্যবহার করুন।',
        riskLevel: 'HIGH',
        isFlagged: true,
        flags: ['নিষিদ্ধ শব্দ / উস্কানি (Severe Prohibited Language)'],
        normalizedText: normalized,
      };
    }
  }

  // B. Check Gibberish / Keystroke Spam
  const gibberishCheck = detectGibberishOrMashing(normalized);
  if (gibberishCheck.isGibberish && gibberishCheck.reason) {
    flags.push(gibberishCheck.reason);
  }

  // C. Check Suspicious Keyword Patterns (PII phone numbers, external URLs, threats)
  for (const item of SUSPICIOUS_FLAGS_PATTERNS) {
    if (item.pattern.test(normalized)) {
      flags.push(item.tag);
    }
  }

  // D. Check Near-Duplicate / Spammed Reports in Same Thana
  for (const existing of recentSimilarDescriptions) {
    const similarity = calculateTextSimilarity(normalized, existing);
    if (similarity >= 0.8) {
      flags.push(`সম্ভাব্য ডুপ্লিকেট (${Math.round(similarity * 100)}% মিল)`);
      break;
    }
  }

  const isFlagged = flags.length > 0;
  const riskLevel: 'CLEAN' | 'MEDIUM' | 'HIGH' =
    flags.length >= 2 || flags.some((f) => f.includes('ডুপ্লিকেট') || f.includes('হুমকি'))
      ? 'HIGH'
      : flags.length === 1
      ? 'MEDIUM'
      : 'CLEAN';

  return {
    isSevereViolation: false,
    riskLevel,
    isFlagged,
    flags,
    normalizedText: normalized,
  };
}
