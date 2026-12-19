// ==========================================================================
// হিসাবের মূল ইঞ্জিন (সংস্করণ ২)। সব নিয়ম এই ফাইলে।
//
// কাজের ধারা:
//   ১. প্রতিটি ঘরের একটি "অটো" মান বের হয় (আগের মতোই)।
//   ২. তুমি কোনো ঘর বদলালে (overrides) সেই ঘরে তোমার মান বসে, আর যেসব ঘর
//      তার উপর নির্ভর করে সেগুলো নিজে নিজে মিলে যায়।
//   ৩. অ্যাপ তোমার দেওয়া অঙ্ক কখনো নিজে বদলায় না। অমিল থাকলে checks.js
//      সেটা ধরে বলে দেয় কোথায় কী করলে মিলবে।
//
// overrides-এর চাবিগুলো (সব ঐচ্ছিক, সংখ্যা):
//   ০৬ নং : expense(মোট ব্যয়) l1 l2 l3 l4 l6 (ব্যয়ের লাইন) income otherIncome netProfit
//   ০৪ নং : ownFund04 otherSource ka kha ga gha
//   ০৩ নং : closing fixedAsset otherAssets cash bank equity liab2 liab3 liab4 liab5 liab6
//   লেখা  : otherLabel ((vi) লাইনের খাতের বিবরণ)
// ==========================================================================

import { roundTo, ceilTo, amountWords } from './format.js'
import { FALLBACK_PROJECT_NAME } from '../data/defaultProjects.js'
import { numberWords } from '../data/numberWords.js'

const sin = Math.sin

// নাম ধরে প্রকল্প খোঁজা। না পেলে "অন্যান্য দোকান-ব্যবসা" ব্যবহার হয়।
export function findProject(projects, name) {
  const found = projects.find((p) => p.name === name)
  if (found) return { project: found, known: true }
  const fallback = projects.find((p) => p.name === FALLBACK_PROJECT_NAME) || projects[projects.length - 1]
  return { project: fallback, known: false }
}

// ঋণ অনুযায়ী মোট পরিচালন ব্যয়ের মাত্রা (সরলরেখায় মাঝের মান)
export function scaleExpense(loan, points) {
  const pts = [...points].sort((a, b) => a[0] - b[0])
  const first = pts[0]
  const last = pts[pts.length - 1]
  if (loan <= first[0]) return (first[1] * loan) / first[0]
  if (loan >= last[0]) return (last[1] * loan) / last[0]
  let i = 0
  for (let k = 0; k < pts.length; k++) if (pts[k][0] <= loan) i = k
  const [a1, b1] = pts[i]
  const [a2, b2] = pts[i + 1]
  return b1 + ((loan - a1) * (b2 - b1)) / (a2 - a1)
}

// যেকোনো সংখ্যা দিলে ১ থেকে ১০-এর মধ্যে আনে
export function normalizeVariation(x) {
  if (!Number.isFinite(x)) return 1
  return ((Math.floor(x) - 1) % 10 + 10) % 10 + 1
}

const sum = (arr) => arr.reduce((s, x) => s + x, 0)

export function calculate(inputs, projects, settings, ov = {}) {
  // ov-তে কোনো চাবির মান আছে কি না (০ও একটি মান: মানে "নেই")
  const g = (k) => ov[k] !== undefined && ov[k] !== null && Number.isFinite(ov[k])

  const L = inputs.loan
  const S = inputs.savings
  const C = inputs.orgProfit
  const prior = inputs.priorLoan > 0 ? inputs.priorLoan : 0
  const WO = inputs.workersOutside > 0 ? inputs.workersOutside : 0
  const exp = inputs.expensePct / 100
  const v = normalizeVariation(inputs.variation)
  const pInput = inputs.expenseOverride > 0 ? inputs.expenseOverride : 0 // "আরও অপশন"-এ দেওয়া মোট ব্যয়
  const incomeInput = inputs.incomeOverride > 0 ? inputs.incomeOverride : 0 // "আরও অপশন"-এ দেওয়া মোট আয়
  const { project, known } = findProject(projects, inputs.projectName)
  const otherIncome = g('otherIncome') ? ov.otherIncome : 0

  // ---- মোট ব্যয় P ঠিক করা ----
  // অগ্রাধিকার: (১) ছকে বদলানো মোট ব্যয়  (২) আরও অপশনের মোট ব্যয়
  //             (৩) ব্যয়ের সবগুলো লাইন নিজে দিলে তাদের যোগফল  (৪) অটো
  const LINE_KEYS = ['l1', 'l2', 'l3', 'l4', 'l6']
  let pFixed = 0
  if (g('expense') && ov.expense > 0) pFixed = ov.expense
  else if (pInput > 0) pFixed = pInput
  else if (LINE_KEYS.every(g)) pFixed = sum(LINE_KEYS.map((k) => ov[k])) + C

  const pScale = scaleExpense(L, settings.scalePoints)
  const pAdjusted = pScale * (1 + (v - 5.5) * 0.012)
  let incomeTarget // মোট আয় (মূল + অন্যান্য), অটো
  if (pFixed > 0) incomeTarget = Math.round(pFixed / exp)
  else if (incomeInput > 0) incomeTarget = incomeInput
  else {
    incomeTarget = roundTo(pAdjusted / exp, -3)
    // আয়, ব্যয় বা লাভ ঋণের সমান হয়ে গেলে দেখতে বানানো মনে হয়, তাই আয় ১,০০০ করে বাড়িয়ে এড়ানো হয়
    for (let k = 0; k < 6; k++) {
      const p = Math.round(incomeTarget * exp)
      if (incomeTarget !== L && p !== L && incomeTarget - p !== L) break
      incomeTarget += 1000
    }
  }
  const P = pFixed > 0 ? pFixed : Math.round(incomeTarget * exp)

  const income = g('income') ? ov.income : incomeTarget - otherIncome
  const incomeTotal = income + otherIncome

  // ---- ০৬ নং-এর ব্যয়ের লাইন ----
  const rem = P - C // সংস্থার লাভ বাদে বাকি ব্যয়
  const monthlyPay = project.basePay * Math.pow(L / 100000, 0.25) * (1 + 0.08 * sin(v * 1.3))
  const raw = {
    l1: WO === 0 ? 0 : Math.min(roundTo(WO * monthlyPay * 12, -3), roundTo(0.4 * rem, -3)),
    l2: rem * project.wageShare * (1 + 0.12 * sin(v * 2.3 + 1)),
    l3: rem * project.rentShare * (1 + 0.1 * sin(v * 3.1 + 2)),
    l4: rem * project.transportShare * (1 + 0.12 * sin(v * 4.3 + 3)),
  }
  const fixedKeys = ['l1', 'l2', 'l3', 'l4'].filter(g)
  const autoKeys = ['l1', 'l2', 'l3', 'l4'].filter((k) => !g(k))
  const fixedSum = sum(fixedKeys.map((k) => ov[k]))
  const line = {}
  fixedKeys.forEach((k) => (line[k] = ov[k]))

  if (!g('l6')) {
    // (vi) "অন্যান্য" বাকিটা নেয়, তাই লাইনের যোগফল সবসময় P-এর সমান হয়
    const scalable = autoKeys.filter((k) => k !== 'l1')
    const rawSum = sum(scalable.map((k) => raw[k]))
    const l1v = autoKeys.includes('l1') ? raw.l1 : 0
    // "অন্যান্য" ঘর অন্তত ১০% রাখতে অটো লাইনগুলো দরকার হলে ছোট করা হয়
    const factor = rawSum > 0 ? Math.max(0, Math.min(1, (0.9 * rem - fixedSum - l1v) / rawSum)) : 1
    if (autoKeys.includes('l1')) line.l1 = raw.l1
    scalable.forEach((k) => (line[k] = roundTo(raw[k] * factor, -2)))
    line.l6 = P - C - (line.l1 + line.l2 + line.l3 + line.l4)
  } else {
    // (vi) তুমি দিয়েছ: বাকি অটো লাইনগুলো অবশিষ্ট টাকা ভাগ করে নেয়
    line.l6 = ov.l6
    const Q = P - C - ov.l6 - fixedSum
    if (autoKeys.length > 0) {
      if (Q <= 0) {
        autoKeys.forEach((k) => (line[k] = 0))
      } else {
        const wSum = sum(autoKeys.map((k) => raw[k]))
        let used = 0
        autoKeys.forEach((k, idx) => {
          if (idx === autoKeys.length - 1) {
            line[k] = Math.max(0, Q - used)
          } else {
            const share = wSum > 0 ? raw[k] / wSum : 1 / autoKeys.length
            line[k] = roundTo(Q * share, -2)
            used += line[k]
          }
        })
      }
    }
  }
  const lineAmounts = [line.l1, line.l2, line.l3, line.l4, C, line.l6]
  const totalExpense = sum(lineAmounts)
  const netProfit = g('netProfit') ? ov.netProfit : incomeTotal - totalExpense
  const expensePct = incomeTotal > 0 ? Math.round((totalExpense / incomeTotal) * 100) : 0

  // ---- নিজস্ব তহবিল N: নগদ + ব্যাংক (রাউন্ড, P-এর উপরে) ----
  const autoN = Math.max(settings.minOwnFund, ceilTo(P + 5000, 10000))
  const bankShare = 0.34 + 0.014 * v
  const bank0 = roundTo(autoN * bankShare, -4)
  // নগদ বা ব্যাংক ঋণের সমান হলে ১০,০০০ সরিয়ে দেওয়া হয় (দুটোর একটাও যেন ঋণের সমান না হয়)
  let autoBank = bank0
  if (autoBank === L || autoN - autoBank === L) autoBank += 10000
  if (autoBank === L || autoN - autoBank === L) autoBank -= 20000
  const autoCash = autoN - autoBank
  const cash = g('cash') ? ov.cash : autoCash
  const bank = g('bank') ? ov.bank : autoBank
  const N = cash + bank

  // ---- ০৪ নং ----
  const ownFund04 = g('ownFund04') ? ov.ownFund04 : N
  const otherSource = g('otherSource') ? ov.otherSource : 0
  const totalSource = L + ownFund04 + otherSource
  const kha = g('kha') ? ov.kha : P // (খ) উদ্যোগ পরিচালন ব্যয়
  const gha = g('gha') ? ov.gha : 0
  const ka = g('ka') ? ov.ka : project.isConstruction ? totalSource - kha - gha : 0 // (ক) মূলধনী ব্যয়
  const ga = g('ga') ? ov.ga : totalSource - kha - ka - gha // (গ) কাঁচামাল ক্রয়
  const totalUse = ka + kha + ga + gha

  // ---- ০৩ নং ----
  const closing0 = prior > 0 ? roundTo(prior * (1 + 0.07 * sin(v * 5.7 + 0.5)), -3) : 0
  const closingAuto = closing0 === L ? closing0 + 3000 : closing0
  const faRaw = project.fixedAssetBase * Math.pow(L / 100000, 0.6) * (1 + 0.15 * sin(v * 2.9))
  let faAuto = Math.max(5000, Math.round(faRaw / 5000) * 5000) // ৫,০০০-এর গুণিতক
  if (faAuto === L) faAuto += 5000
  const closing = g('closing') ? ov.closing : closingAuto
  const fixedAsset = g('fixedAsset') ? ov.fixedAsset : faAuto
  const otherAssets = g('otherAssets') ? ov.otherAssets : 0
  const rightTotal = closing + fixedAsset + S + otherAssets + cash + bank
  const liab = [2, 3, 4, 5, 6].map((n) => (g('liab' + n) ? ov['liab' + n] : 0))
  const liabilities = sum(liab)
  const equity = g('equity') ? ov.equity : rightTotal - liabilities
  const leftTotal = equity + liabilities

  const otherLabel =
    typeof ov.otherLabel === 'string' && ov.otherLabel.trim() ? ov.otherLabel.trim() : project.otherLabel

  return {
    inputs: { ...inputs, loan: L, savings: S, variation: v },
    project,
    known,
    words: amountWords(L, numberWords),

    sec06: {
      items: [
        { key: 'l1', label: `(i) কর্মী/শ্রমিকের বেতন-ভাতা (বাইরের ${WO} জন)`, amount: lineAmounts[0] },
        { key: 'l2', label: `(ii) ${project.wageLabel}`, amount: lineAmounts[1] },
        { key: 'l3', label: '(iii) ঘর ভাড়া', amount: lineAmounts[2] },
        { key: 'l4', label: `(iv) ${project.transportLabel}`, amount: lineAmounts[3] },
        { key: null, label: '(v) বিনিয়োগের লাভ (সংস্থার)', amount: lineAmounts[4] },
        { key: 'l6', label: `(vi) ${otherLabel}`, amount: lineAmounts[5], labelKey: 'otherLabel', labelPrefix: '(vi) ', labelText: otherLabel },
      ],
      totalExpense,
      netProfit,
      total: totalExpense + netProfit,
      income,
      otherIncome,
      incomeTotal,
      expensePct,
      profitPct: 100 - expensePct,
    },

    sec04: {
      loan: L,
      ownFund: ownFund04,
      otherSource,
      totalSource,
      ka,
      kha,
      ga,
      gha,
      totalUse,
      kaLabel: ka > 0 ? `(ক) মূলধনী ব্যয় → ২) গৃহ নির্মাণ (${inputs.productName})` : '(ক) মূলধনী ব্যয়',
      gaLabel: `(গ) কাঁচামাল ক্রয় (${inputs.productName})`,
    },

    sec03: {
      equity,
      liab,
      liabilities,
      leftTotal,
      closing,
      fixedAsset,
      fixedAssetLabel: `(ii) স্থায়ী সম্পত্তি (${project.fixedAssetDesc}, আনুমানিক)`,
      savings: S,
      otherAssets,
      cash,
      bank,
      rightTotal,
      priorLoan: prior,
    },
  }
}
