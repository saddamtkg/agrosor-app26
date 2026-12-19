// ==========================================================================
// সংখ্যা ও লেখা সাজানোর ছোট ছোট কাজ।
// (বাংলা অঙ্ক, ১,০০,০০০-এর মতো কমা, কথায় টাকা ইত্যাদি)
// ==========================================================================

const BN = '০১২৩৪৫৬৭৮৯'

// 150000 → "১৫০০০০"
export function toBengaliDigits(text) {
  return String(text).replace(/[0-9]/g, (d) => BN[d])
}

// "১৫০০০০" → "150000"
export function toEnglishDigits(text) {
  return String(text).replace(/[০-৯]/g, (d) => String(BN.indexOf(d)))
}

// ইনপুট ঘর থেকে সংখ্যা বের করে। বাংলা বা ইংরেজি অঙ্ক, কমা সব চলবে।
// ফাঁকা বা ভুল হলে null দেয়।
export function parseNumber(text) {
  if (text === null || text === undefined) return null
  const clean = toEnglishDigits(text).replace(/[,\s]/g, '')
  if (clean === '') return null
  const n = Number(clean)
  return Number.isFinite(n) ? n : null
}

// 200000 → "2,00,000" (ভারতীয়/বাংলাদেশি কমা)
export function indian(n) {
  const s = String(Math.round(n))
  if (s.length <= 3) return s
  const last3 = s.slice(-3)
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',')
  return rest + ',' + last3
}

// পর্দায় টাকা দেখানো: 0 হলে "-" দেখায়
export function showAmount(n) {
  if (n === 0) return '-'
  return indian(n)
}

// 150000 → "এক লক্ষ পঞ্চাশ হাজার"
export function amountWords(n, numberWords) {
  const lakh = Math.floor(n / 100000)
  const thousand = Math.floor((n % 100000) / 1000)
  const hundred = Math.floor((n % 1000) / 100)
  const parts = []
  if (lakh > 0) parts.push(numberWords[lakh] + ' লক্ষ')
  if (thousand > 0) parts.push(numberWords[thousand] + ' হাজার')
  if (hundred > 0) parts.push(numberWords[hundred] + ' শত')
  return parts.join(' ')
}

// দশ, শত, হাজার ইত্যাদির কাছাকাছি গোল করা।
// roundTo(1234, -2) → 1200   roundTo(15500, -3) → 16000
export function roundTo(x, digits) {
  const step = Math.pow(10, -digits)
  return Math.round(x / step) * step
}

// step-এর পরের গোল সংখ্যায় তোলা। ceilTo(236000, 10000) → 240000
export function ceilTo(x, step) {
  return Math.ceil(x / step) * step
}
