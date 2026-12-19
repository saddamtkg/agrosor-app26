// ==========================================================================
// "সেটিংস" পাতা: ঋণ অনুযায়ী ব্যয়ের মাত্রা ও ন্যূনতম সীমাগুলো।
// ==========================================================================

import { useState } from 'react'
import { defaultSettings } from '../data/defaultSettings.js'
import { parseNumber } from '../logic/format.js'

const LIMIT_FIELDS = [
  ['minLoan', 'ন্যূনতম ঋণ (টাকা)'],
  ['minExpense', 'মোট ব্যয় এর উপরে থাকতে হবে (টাকা)'],
  ['minOwnFund', 'নিজস্ব তহবিলের সর্বনিম্ন (টাকা)'],
  ['orgProfitMinPct', 'সংস্থার লাভ ঋণের কমপক্ষে (%)'],
  ['orgProfitMaxPct', 'সংস্থার লাভ ঋণের সর্বোচ্চ (%)'],
]

export default function SettingsPage({ settings, setSettings }) {
  // সংরক্ষণ চাপার আগে পর্যন্ত বদল এখানে (draft) থাকে
  const [points, setPoints] = useState(settings.scalePoints.map(([a, b]) => [String(a), String(b)]))
  const [limits, setLimits] = useState(() => Object.fromEntries(LIMIT_FIELDS.map(([k]) => [k, String(settings[k])])))
  const [message, setMessage] = useState('')

  function save(e) {
    e.preventDefault()
    const pts = points.map(([a, b]) => [parseNumber(a), parseNumber(b)])
    if (pts.length < 2 || pts.some(([a, b]) => !(a > 0) || !(b > 0))) return setMessage('✗ কমপক্ষে ২টি ঠিক জোড়া দাও (সব সংখ্যা ০-এর বেশি)')
    for (let i = 1; i < pts.length; i++) if (pts[i][0] <= pts[i - 1][0]) return setMessage('✗ ঋণের সংখ্যাগুলো ছোট থেকে বড় ক্রমে দাও')
    const next = { scalePoints: pts }
    for (const [k, label] of LIMIT_FIELDS) {
      const n = parseNumber(limits[k])
      if (!(n > 0)) return setMessage(`✗ "${label}" ঠিকমতো দাও`)
      next[k] = n
    }
    setSettings(next)
    setMessage('✓ সংরক্ষণ হয়েছে')
  }

  function reset() {
    if (!window.confirm('সেটিংস ডিফল্টে ফিরিয়ে নেবে?')) return
    setSettings(defaultSettings)
    setPoints(defaultSettings.scalePoints.map(([a, b]) => [String(a), String(b)]))
    setLimits(Object.fromEntries(LIMIT_FIELDS.map(([k]) => [k, String(defaultSettings[k])])))
    setMessage('✓ ডিফল্টে ফেরানো হয়েছে')
  }

  const cell = 'w-full border border-gray-300 rounded-lg px-3 py-2 bg-yellow-50'
  return (
    <form onSubmit={save} className="bg-white rounded-xl shadow p-4">
      <h2 className="font-semibold">ঋণ অনুযায়ী মোট পরিচালন ব্যয়ের মাত্রা</h2>
      <p className="text-xs text-gray-500">মাঝের ঋণে সরলরেখায় হিসাব হয়। ছোট ঋণ থেকে বড় ক্রমে সাজাও।</p>
      <div className="mt-2 grid gap-2">
        {points.map((pt, i) => (
          <div key={i} className="flex gap-2 items-center">
            <input className={cell} inputMode="numeric" value={pt[0]} onChange={(e) => setPoints(points.map((x, j) => (j === i ? [e.target.value, x[1]] : x)))} placeholder="ঋণ" />
            <input className={cell} inputMode="numeric" value={pt[1]} onChange={(e) => setPoints(points.map((x, j) => (j === i ? [x[0], e.target.value] : x)))} placeholder="ব্যয়" />
            <button type="button" className="border rounded px-3 py-2 text-red-700" onClick={() => setPoints(points.filter((_, j) => j !== i))}>
              ✕
            </button>
          </div>
        ))}
      </div>
      <button type="button" className="mt-2 border rounded-lg px-3 py-1 text-sm" onClick={() => setPoints([...points, ['', '']])}>
        + সারি যোগ
      </button>

      <h2 className="font-semibold mt-5">সীমা</h2>
      <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-3">
        {LIMIT_FIELDS.map(([k, label]) => (
          <label key={k} className="block text-sm">
            {label}
            <input className={cell + ' mt-1'} inputMode="numeric" value={limits[k]} onChange={(e) => setLimits({ ...limits, [k]: e.target.value })} />
          </label>
        ))}
      </div>

      {message && <p className={'mt-3 text-sm ' + (message.startsWith('✓') ? 'text-green-700' : 'text-red-700')}>{message}</p>}
      <div className="flex gap-2 mt-4">
        <button type="submit" className="bg-[#1f3864] text-white rounded-lg px-5 py-2 font-semibold">
          সংরক্ষণ
        </button>
        <button type="button" onClick={reset} className="border rounded-lg px-5 py-2">
          ডিফল্টে ফিরে যাও
        </button>
      </div>
    </form>
  )
}
