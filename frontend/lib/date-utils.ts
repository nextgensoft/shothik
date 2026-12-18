/**
 * Forensic Date-Time Formatting Utilities for Shothik.dev
 */

const BN_MONTHS = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

const EN_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function toBanglaNumber(num: number | string): string {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num).replace(/[0-9]/g, (w) => bnDigits[+w]);
}

/**
 * Format any ISO datetime string (e.g. "2026-08-29T14:00" or "2026-08-29") into
 * authentic, localized Bengali or English display strings without timezone drift.
 */
export function formatIncidentDateTime(
  dateInput: string | Date | undefined | null,
  lang: 'bn' | 'en' = 'bn'
): string {
  if (!dateInput) return '';
  try {
    let year: number;
    let monthIdx: number;
    let day: number;
    let hours: number | null = null;
    let mins: number = 0;
    let hasTime = false;

    if (typeof dateInput === 'string') {
      const cleanInput = dateInput.trim();
      const match = cleanInput.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2}))?/);
      if (match) {
        year = parseInt(match[1], 10);
        monthIdx = parseInt(match[2], 10) - 1;
        day = parseInt(match[3], 10);
        if (match[4] !== undefined && match[5] !== undefined) {
          hours = parseInt(match[4], 10);
          mins = parseInt(match[5], 10);
          hasTime = true;
        }
      } else {
        const d = new Date(cleanInput);
        if (isNaN(d.getTime())) return cleanInput;
        year = d.getFullYear();
        monthIdx = d.getMonth();
        day = d.getDate();
        hours = d.getHours();
        mins = d.getMinutes();
        hasTime = true;
      }
    } else {
      year = dateInput.getFullYear();
      monthIdx = dateInput.getMonth();
      day = dateInput.getDate();
      hours = dateInput.getHours();
      mins = dateInput.getMinutes();
      hasTime = true;
    }

    if (lang === 'bn') {
      const dayBn = toBanglaNumber(day);
      const monthBn = BN_MONTHS[monthIdx] || '';
      const yearBn = toBanglaNumber(year);

      if (!hasTime || hours === null) {
        return `${dayBn} ${monthBn} ${yearBn}`;
      }

      let period = 'সকাল';
      if (hours >= 12 && hours < 16) {
        period = 'দুপুর';
      } else if (hours >= 16 && hours < 19) {
        period = 'বিকাল';
      } else if (hours >= 19 || hours < 5) {
        period = 'রাত';
      }

      const displayHours = hours % 12 === 0 ? 12 : hours % 12;
      const hourBn = toBanglaNumber(String(displayHours).padStart(2, '0'));
      const minsBn = toBanglaNumber(String(mins).padStart(2, '0'));

      return `${dayBn} ${monthBn} ${yearBn}, ${period} ${hourBn}:${minsBn}`;
    } else {
      const monthEn = EN_MONTHS[monthIdx] || '';

      if (!hasTime || hours === null) {
        return `${monthEn} ${day}, ${year}`;
      }

      const period = hours >= 12 ? 'PM' : 'AM';
      const displayHours = hours % 12 === 0 ? 12 : hours % 12;
      const minsEn = String(mins).padStart(2, '0');

      return `${monthEn} ${day}, ${year}, ${String(displayHours).padStart(2, '0')}:${minsEn} ${period}`;
    }
  } catch {
    return String(dateInput);
  }
}
