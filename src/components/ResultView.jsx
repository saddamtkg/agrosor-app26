// ==========================================================================
// ফলাফল দেখানোর অংশ: ০৬, ০৪, ০৩ নং, মন্তব্য, মিল-পরীক্ষা।
// ফর্মের কোন ঘরে কোন নাম দেখাবে, কোন অঙ্কে ট্যাপ করে বদলানো যাবে, সবই এই ফাইলে।
// (কোন সারিতে key লিখলে সেই সারির অঙ্ক বদলানো যায়; key-র মানে জানতে calc.js-এর উপরের ব্যাখ্যা দেখো)
// ==========================================================================

import { useState } from 'react'
import TwoColumnTable from './TwoColumnTable.jsx'
import { APP_VERSION } from '../version.js'

function CommentCard({ title, text }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // কপি না হলে হাতে চেপে ধরে কপি করা যাবে
    }
  }
  return (
    <div className="border border-gray-300 rounded-lg bg-white p-3">
      <div className="flex justify-between items-center">
        <span className="font-semibold text-sm">{title}</span>
        <button onClick={copy} className="text-xs border rounded px-2 py-1 print:hidden">
          {copied ? 'কপি হয়েছে ✓' : 'কপি'}
        </button>
      </div>
      <p className="mt-2 text-sm leading-relaxed">{text}</p>
    </div>
  )
}

function Banner({ built }) {
  const nHard = built.hardFails.length
  const nSoft = built.softIssues.length
  if (nHard > 0) {
    return (
      <div className="rounded-lg px-3 py-3 font-semibold text-sm bg-red-100 text-red-800">
        ✗ {nHard}টি কঠিন অমিল আছে। নিচের মিল-পরীক্ষায় লেখা আছে কোথায় কী বদলালে মিলবে। মেলার আগে ফর্মে লিখবে না।
      </div>
    )
  }
  if (nSoft > 0) {
    return (
      <div className="rounded-lg px-3 py-3 font-semibold text-sm bg-yellow-100 text-yellow-900">
        ✓ হিসাবের মিল ঠিক আছে। ⚠ {nSoft}টি পরামর্শ আছে (নিচে দেখো, ইচ্ছে হলে ঠিক করো)।
      </div>
    )
  }
  return <div className="rounded-lg px-3 py-3 font-semibold text-sm bg-green-100 text-green-800">✓ সব মিল-পরীক্ষা ঠিক আছে</div>
}

export default function ResultView({ built, overrides, onSet, onSetLabel, onRevert, onClearOverrides, onReset }) {
  const { result: r, checks, comments, info } = built
  const s6 = r.sec06
  const s4 = r.sec04
  const s3 = r.sec03
  const product = r.inputs.productName
  const edit = { overrides, onSet, onSetLabel, onRevert }
  const overrideCount = Object.keys(overrides).length

  return (
    <div className="mt-6">
      <Banner built={built} />

      <div className="mt-2 text-xs text-gray-600 print:hidden">
        <b>অঙ্কে ট্যাপ করে যেকোনো সংখ্যা বদলানো যায়।</b> হলুদ ঘর = তুমি বদলিয়েছ। ↺ চাপলে অটো মানে ফেরে। অ্যাপ তোমার অঙ্ক নিজে বদলায় না, শুধু মিলছে কি না বলে দেয়।
        {overrideCount > 0 && (
          <button onClick={onClearOverrides} className="ml-2 border rounded px-2 py-1 bg-white text-gray-800">
            সব বদল তুলে অটোয় ফেরাও ({overrideCount})
          </button>
        )}
      </div>

      {/* ০৬ নং */}
      <TwoColumnTable
        title="০৬ নং: সম্ভাব্য আয়-ব্যয় হিসাব"
        note="মেয়াদ ১ বছর রেখে ৩ মাস/৬ মাস কেটে দিও।"
        leftTitle="ব্যয়: উদ্যোগ পরিচালন ব্যয়"
        rightTitle="আয়"
        edit={edit}
        left={[
          ...s6.items,
          { label: 'মোট ব্যয়', amount: s6.totalExpense, bold: true, key: 'expense' },
          { label: 'নীট লাভ/উদ্বৃত্ত', amount: s6.netProfit, key: 'netProfit' },
          { label: 'মোট', amount: s6.total, bold: true },
        ]}
        right={[
          { label: `উদ্যোগের মূল আয় (${product})`, amount: s6.income, key: 'income' },
          { label: 'অন্যান্য আয়', amount: s6.otherIncome, key: 'otherIncome' },
          { label: 'মোট', amount: s6.incomeTotal, bold: true },
        ]}
        footer={
          <div className="mt-2 border border-gray-300 rounded-lg bg-white px-3 py-2 text-sm">
            (অ) মোট ব্যয় ÷ মোট আয় × ১০০ = <b>{s6.expensePct}%</b>
            <br />
            (আ) নীট লাভ ÷ মোট আয় × ১০০ = <b>{s6.profitPct}%</b>
          </div>
        }
      />

      {/* ০৪ নং */}
      <TwoColumnTable
        title="০৪ নং: বিনিয়োগ পরিকল্পনা"
        leftTitle="তহবিলের উৎস"
        rightTitle="তহবিলের ব্যবহার"
        edit={edit}
        left={[
          { label: 'সংস্থায় আবেদনকৃত বিনিয়োগের পরিমাণ', amount: s4.loan },
          { label: 'নিজস্ব তহবিল (হাতে নগদ + ব্যাংক স্থিতি)', amount: s4.ownFund, key: 'ownFund04' },
          { label: 'অন্যান্য উৎস (যদি থাকে)', amount: s4.otherSource, key: 'otherSource' },
          { label: 'মোট বিনিয়োজিত তহবিল', amount: s4.totalSource, bold: true },
        ]}
        right={[
          { label: s4.kaLabel, amount: s4.ka, key: 'ka' },
          { label: '(খ) উদ্যোগ পরিচালন ব্যয়', amount: s4.kha, key: 'kha' },
          { label: s4.gaLabel, amount: s4.ga, key: 'ga' },
          { label: '(ঘ) অন্যান্য', amount: s4.gha, key: 'gha' },
          { label: 'মোট', amount: s4.totalUse, bold: true },
        ]}
      />

      {/* ০৩ নং */}
      <TwoColumnTable
        title="০৩ নং: বর্তমান আর্থিক চিত্র"
        leftTitle="তহবিল ও দায়"
        rightTitle="সম্পত্তি"
        edit={edit}
        left={[
          { label: '(i) নিজস্ব তহবিল/পুঁজি (Equity)', amount: s3.equity, key: 'equity' },
          { label: '(ii) সংস্থা থেকে গৃহীত বিনিয়োগের স্থিতি', amount: s3.liab[0], key: 'liab2' },
          { label: '(iii) অন্য সংস্থা/প্রতিষ্ঠান থেকে গৃহীত ঋণের স্থিতি', amount: s3.liab[1], key: 'liab3' },
          { label: '(iv) অন্য ব্যক্তি থেকে গৃহীত ঋণ/ধার স্থিতি', amount: s3.liab[2], key: 'liab4' },
          { label: '(v) বাকীতে মালামাল ক্রয়', amount: s3.liab[3], key: 'liab5' },
          { label: '(vi) অন্যান্য (যদি থাকে)', amount: s3.liab[4], key: 'liab6' },
          { label: 'মোট', amount: s3.leftTotal, bold: true },
        ]}
        right={[
          { label: '(i) উদ্যোগের সমাপনী মূল্য', amount: s3.closing, key: 'closing', zeroText: 'ফাঁকা' },
          { label: s3.fixedAssetLabel, amount: s3.fixedAsset, key: 'fixedAsset' },
          { label: '(iii) সংস্থায় জমাকৃত সঞ্চয়', amount: s3.savings },
          { label: '(iv) অন্যান্য সম্পত্তি', amount: s3.otherAssets, key: 'otherAssets' },
          { label: '(v) অগ্রীম প্রদান', amount: 0, text: 'ফাঁকা' },
          { label: '(vi) হাতে নগদ', amount: s3.cash, key: 'cash' },
          { label: '(vii) ব্যাংক স্থিতি', amount: s3.bank, key: 'bank' },
          { label: 'মোট', amount: s3.rightTotal, bold: true },
        ]}
      />

      {/* মন্তব্য */}
      <section className="mt-5">
        <h2 className="bg-[#1f3864] text-white rounded-lg px-3 py-2 font-semibold">মন্তব্য (অফিস পর্যায়)</h2>
        <p className="text-xs text-red-700 mt-1">
          [ ] বন্ধনীর তথ্য (তারিখ, মজুদ, পরিশোধের রেকর্ড) সত্যি দেখে নিজে বসাবে। "কথায়" অংশ লেখার আগে একবার পড়ে নিও।
        </p>
        <div className="grid gap-2 mt-2">
          <CommentCard title="(i) শাখা পর্যায়" text={comments.i} />
          <CommentCard title="(ii) সরজমিন পরিদর্শন" text={comments.ii} />
          <CommentCard title="(iii) চূড়ান্ত অনুমোদন" text={comments.iii} />
        </div>
      </section>

      {/* মিল-পরীক্ষা */}
      <section className="mt-5">
        <h2 className="bg-[#1f3864] text-white rounded-lg px-3 py-2 font-semibold">মিল-পরীক্ষা</h2>
        <p className="text-xs text-gray-600 mt-1">✗ = কঠিন অমিল (ঠিক করতে হবে), ⚠ = পরামর্শ (ইচ্ছে হলে)।</p>
        <div className="mt-2 border border-gray-300 rounded-lg bg-white overflow-hidden">
          {checks.map((c) => {
            const icon = c.ok ? '✓' : c.level === 'hard' ? '✗' : '⚠'
            const color = c.ok ? 'text-green-700' : c.level === 'hard' ? 'text-red-700' : 'text-yellow-700'
            const bg = c.ok ? '' : c.level === 'hard' ? 'bg-red-50' : 'bg-yellow-50'
            return (
              <div key={c.no} className={'px-3 py-2 text-sm border-t first:border-t-0 ' + bg}>
                <div className="flex gap-2">
                  <span className={color + ' font-bold'}>{icon}</span>
                  <span>{c.label}</span>
                </div>
                <div className="text-xs text-gray-500 ml-6">{c.detail}</div>
                {!c.ok && <div className={'text-xs ml-6 mt-1 font-medium ' + (c.level === 'hard' ? 'text-red-700' : 'text-yellow-800')}>→ {c.fix}</div>}
              </div>
            )
          })}
        </div>
      </section>

      {/* যাচাইয়ের তথ্য */}
      <section className="mt-5">
        <h2 className="bg-[#1f3864] text-white rounded-lg px-3 py-2 font-semibold">যাচাইয়ের তথ্য</h2>
        <p className="text-xs text-gray-600 mt-1">এগুলো অ্যাপ বিচার করে না। সদস্যের আসল অবস্থা দেখে তুমি বিচার করবে।</p>
        <div className="mt-2 border border-gray-300 rounded-lg bg-white overflow-hidden">
          {info.map((x, i) => (
            <div key={i} className="flex justify-between px-3 py-2 text-sm border-t first:border-t-0">
              <span>{x.label}</span>
              <span>{x.value}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-red-700 mt-2">
          সংস্থার নীতি (সঞ্চয়-ঋণ অনুপাত, প্রথম ঋণের সীমা, ঋণ-বৃদ্ধির ধাপ) এই অ্যাপ জানে না। ওগুলো তোমাকেই মেলাতে হবে।
        </p>
      </section>

      <div className="mt-5 flex flex-wrap gap-2 print:hidden">
        <button onClick={() => window.print()} className="border rounded-lg px-4 py-2 text-sm bg-white">
          প্রিন্ট / PDF
        </button>
        {/* নিচে নামার পর আবার উপরে না গিয়েই নতুন ফর্ম শুরু করা যায় */}
        <button onClick={onReset} className="bg-[#1f3864] text-white rounded-lg px-4 py-2 text-sm font-semibold">
          নতুন ফর্ম (সব ফাঁকা করো)
        </button>
      </div>
      <p className="text-xs text-gray-400 mt-3">ফর্ম সংস্করণ {APP_VERSION}</p>
    </div>
  )
}
