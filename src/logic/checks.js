// ==========================================================================
// মিল-পরীক্ষা। দুই স্তরের:
//   ✗ কঠিন (hard) : হিসাবের নিয়ম, ভাঙলে ফর্ম অসম্পূর্ণ। ফর্মে লেখার আগে ঠিক করতে হবে।
//   ⚠ পরামর্শ (soft): তোমার পছন্দের নিয়ম (গোল অঙ্ক, ব্যয়ের সীমা ইত্যাদি)। ইচ্ছে করলে ছাড়া যায়।
// প্রতিটি অমিলের সাথে "fix" লেখা থাকে: কোথায় কী করলে মিলবে।
// অ্যাপ কখনো তোমার দেওয়া অঙ্ক নিজে বদলায় না, শুধু বলে দেয়।
// ==========================================================================

import { indian } from './format.js'

export function runChecks(r, settings) {
  const L = r.inputs.loan
  const C = r.inputs.orgProfit
  const s6 = r.sec06
  const s4 = r.sec04
  const s3 = r.sec03
  const lines = s6.items.map((x) => x.amount)
  const list = []
  const hard = (label, ok, detail, fix) => list.push({ level: 'hard', label, ok, detail, fix: ok ? '' : fix })
  const soft = (label, ok, detail, fix) => list.push({ level: 'soft', label, ok, detail, fix: ok ? '' : fix })

  // ---------------- ✗ কঠিন ----------------
  hard(
    '০৩ নং: বাম মোট = ডান মোট',
    s3.leftTotal === s3.rightTotal,
    `বাম ${indian(s3.leftTotal)} / ডান ${indian(s3.rightTotal)}`,
    `০৩ বাম (i) নিজস্ব তহবিল ${indian(s3.rightTotal - s3.liabilities)} করলে মিলবে (এখন ${indian(s3.equity)})`,
  )
  hard(
    '০৪ নং: বাম মোট = ডান মোট',
    s4.totalSource === s4.totalUse,
    `বাম ${indian(s4.totalSource)} / ডান ${indian(s4.totalUse)}`,
    `(গ) কাঁচামাল ${indian(s4.totalSource - s4.ka - s4.kha - s4.gha)} করলে মিলবে (এখন ${indian(s4.ga)})`,
  )
  const material = s4.ka + s4.ga
  hard(
    'কাঁচামাল (বা গৃহ নির্মাণ) ≥ ঋণ',
    material >= L,
    `${indian(material)} / ঋণ ${indian(L)}`,
    `০৪ নিজস্ব তহবিল (নগদ + ব্যাংক) কমপক্ষে ${indian(s4.ownFund + (L - material))} হতে হবে (এখন ${indian(s4.ownFund)}), অথবা মোট ব্যয় কমাও`,
  )
  hard(
    '০৪ (খ) = ০৬ মোট ব্যয়',
    s4.kha === s6.totalExpense,
    `০৪(খ) ${indian(s4.kha)} / ০৬ ব্যয় ${indian(s6.totalExpense)}`,
    `০৪ (খ) ${indian(s6.totalExpense)} করো, অথবা ০৬-এর (vi) ${indian(lines[5] + s4.kha - s6.totalExpense)} করো`,
  )
  hard(
    '০৪ নিজস্ব তহবিল = ০৩ নগদ + ব্যাংক',
    s4.ownFund === s3.cash + s3.bank,
    `০৪ ${indian(s4.ownFund)} / ০৩ ${indian(s3.cash + s3.bank)}`,
    `০৪ নিজস্ব তহবিল ${indian(s3.cash + s3.bank)} করো, অথবা ০৩-এর নগদ/ব্যাংক বদলাও`,
  )
  hard(
    '০৬: ব্যয় + লাভ = আয়',
    s6.totalExpense + s6.netProfit === s6.incomeTotal,
    `${indian(s6.totalExpense)} + ${indian(s6.netProfit)} = ${indian(s6.totalExpense + s6.netProfit)} / আয় ${indian(s6.incomeTotal)}`,
    `নীট লাভ ${indian(s6.incomeTotal - s6.totalExpense)} করলে মিলবে (এখন ${indian(s6.netProfit)})`,
  )
  hard(
    'ব্যয়ের কোনো লাইন ঋণাত্মক নয়',
    Math.min(...lines) >= 0,
    `সবচেয়ে ছোট লাইন ${indian(Math.min(...lines))}`,
    'লাইনগুলোর যোগফল মোট ব্যয়ের চেয়ে বেশি হয়ে গেছে। কোনো লাইন কমাও বা মোট ব্যয় বাড়াও',
  )
  hard('মোট আয় ০-এর বেশি', s6.incomeTotal > 0, `মোট আয় ${indian(s6.incomeTotal)}`, 'মোট আয় লেখো')

  // ---------------- ⚠ পরামর্শ ----------------
  soft(
    `মোট ব্যয় ${indian(settings.minExpense)}-এর উপরে`,
    s6.totalExpense > settings.minExpense,
    `মোট ব্যয় ${indian(s6.totalExpense)}`,
    `তোমার নিয়মে ব্যয় ${indian(settings.minExpense)}-এর উপরে থাকে। দরকার না হলে এটা ছাড়তে পারো`,
  )
  soft(
    `নিজস্ব তহবিল (০৩ ও ০৪) ≥ ${indian(settings.minOwnFund)}`,
    s3.equity >= settings.minOwnFund && s4.ownFund >= settings.minOwnFund,
    `০৩ নিজস্ব ${indian(s3.equity)} / ০৪ নিজস্ব ${indian(s4.ownFund)}`,
    `তোমার নিয়মে নিজস্ব তহবিল ${indian(settings.minOwnFund)} বা তার বেশি থাকে`,
  )
  const allNumbers = [
    ...lines, s6.totalExpense, s6.netProfit, s6.total, s6.income, s6.otherIncome, s6.incomeTotal,
    s4.ownFund, s4.otherSource, s4.totalSource, s4.ka, s4.kha, s4.ga, s4.gha, s4.totalUse,
    s3.equity, s3.leftTotal, s3.closing, s3.fixedAsset, s3.savings, s3.otherAssets, s3.cash, s3.bank, s3.rightTotal,
    ...s3.liab,
  ]
  const sameAsLoan = allNumbers.filter((n) => n === L).length
  soft(
    'কোনো অঙ্ক ঋণের সমান নয়',
    sameAsLoan === 0,
    `ঋণ ${indian(L)}; সমান পাওয়া গেছে: ${sameAsLoan} টি`,
    'যে ঘরের অঙ্ক ঋণের সমান, সেটা সামান্য বদলাও (দেখতে বানানো মনে হতে পারে)',
  )
  const roundChecks = [
    ['নগদ', s3.cash],
    ['ব্যাংক', s3.bank],
    ['০৪ নিজস্ব তহবিল', s4.ownFund],
    ['স্থায়ী সম্পত্তি', s3.fixedAsset],
    ['সমাপনী মূল্য', s3.closing],
    ['অন্যান্য সম্পত্তি', s3.otherAssets],
  ]
  const notRound = roundChecks.filter(([, n]) => n % 1000 !== 0).map(([name]) => name)
  soft(
    'সম্পত্তি ও নগদ-ব্যাংক গোল অঙ্ক (১,০০০-এর গুণিতক)',
    notRound.length === 0,
    notRound.length === 0 ? 'সব গোল' : `গোল নয়: ${notRound.join(', ')}`,
    `${notRound.join(', ')} গোল অঙ্কে (যেমন ১,৩০,০০০) বদলাও। সঞ্চয় আসল অঙ্কেই থাকবে`,
  )
  const vi = lines[5]
  const viRatio = s6.totalExpense > 0 ? vi / s6.totalExpense : 0
  soft(
    '(vi) অন্যান্য মোট ব্যয়ের ৫-৬০%',
    viRatio >= 0.05 && viRatio <= 0.6,
    `(vi) ${indian(vi)} (${(viRatio * 100).toFixed(0)}%)`,
    viRatio > 0.6
      ? '(vi)-এ ব্যয় অনেক বেশি। অডিটে প্রশ্ন উঠতে পারে, তাই (vi)-এর খাতগুলো আলাদা করে লিখে রাখো (✎ চেপে বিবরণ বদলানো যায়)'
      : '(vi) খুব কম। চাইলে অন্য লাইন থেকে কিছু (vi)-এ আনো',
  )
  const ratio = L > 0 ? C / L : 0
  soft(
    `ইনপুট যুক্তিসঙ্গত (ঋণ ≥ ${indian(settings.minLoan)}, সংস্থার লাভ ঋণের ${settings.orgProfitMinPct}-${settings.orgProfitMaxPct}%)`,
    L >= settings.minLoan && ratio >= settings.orgProfitMinPct / 100 && ratio <= settings.orgProfitMaxPct / 100,
    `সংস্থার লাভ ÷ ঋণ = ${(ratio * 100).toFixed(1)}%`,
    'ঋণ বা সংস্থার লাভ ঠিকমতো লিখেছ কি না আবার দেখো (টাইপের ভুল হতে পারে)',
  )

  return list.map((c, i) => ({ ...c, no: i + 1, label: `${i + 1}. ${c.label}` }))
}

// যাচাইয়ের তথ্য: এগুলো অ্যাপ বিচার করে না, তুমি সদস্যের আসল অবস্থা দেখে বিচার করবে
export function extraInfo(r) {
  const L = r.inputs.loan
  return [
    { label: 'সঞ্চয় ÷ ঋণ', value: `${((r.inputs.savings / L) * 100).toFixed(1)}%` },
    { label: 'নীট লাভ ÷ মোট আয়', value: `${((r.sec06.netProfit / r.sec06.incomeTotal) * 100).toFixed(1)}%` },
    {
      label: 'ঋণ ÷ আগের ঋণ (গুণ)',
      value: r.sec03.priorLoan > 0 ? (L / r.sec03.priorLoan).toFixed(2) : 'আগের ঋণ নেই',
    },
    { label: '০৪ নিজস্ব তহবিল ÷ সঞ্চয় (গুণ)', value: (r.sec04.ownFund / r.inputs.savings).toFixed(1) },
  ]
}
