// ==========================================================================
// "ফর্ম তৈরি" পাতা: উপরে ইনপুট, বাটন চাপলে নিচে পুরো ফর্ম।
// ইনপুটের ঘর বাড়াতে বা কমাতে চাইলে এই ফাইলে বদলাও।
// ==========================================================================

import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { parseNumber } from '../logic/format.js'
import { buildForm } from '../index.js'
import ResultView from './ResultView.jsx'

const OTHER = '__other__' // "অন্য (নিজে লিখব)" বেছে নিলে

const EMPTY_INPUTS = {
  date: '',
  loan: '',
  savings: '',
  projectChoice: '',
  customProject: '',
  productName: '',
  orgProfit: '',
  priorLoan: '0',
  workersTotal: '',
  workersOutside: '',
  expensePct: '70',
  variation: '1',
  expenseOverride: '',
  incomeOverride: '',
}

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="block text-xs text-gray-500 mt-0.5">{hint}</span>}
    </label>
  )
}

const inputClass = 'mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 bg-yellow-50'

export default function FormPage({ projects, settings }) {
  const [form, setForm] = useLocalStorage('agrosor.inputs', EMPTY_INPUTS)
  const [errors, setErrors] = useState([])
  // snapshot = "ফর্ম তৈরি করো" চাপার সময়কার ইনপুট; overrides = ছকে তুমি যেসব ঘর বদলিয়েছ
  const [snapshot, setSnapshot] = useState(null)
  const [overrides, setOverrides] = useState({})
  const resultRef = useRef(null)

  // ইনপুট বা ছকের বদল হলেই সব হিসাব আবার চলে
  const built = useMemo(
    () => (snapshot ? buildForm(snapshot, projects, settings, overrides) : null),
    [snapshot, projects, settings, overrides],
  )

  function setCell(key, n) {
    setOverrides((o) => ({ ...o, [key]: n }))
  }
  function revertCell(key) {
    setOverrides((o) => {
      const next = { ...o }
      delete next[key]
      return next
    })
  }

  // পুরনো জমানো তথ্যে নতুন ঘর না থাকলে খালি মান দিয়ে ভরে নেয়
  const f = { ...EMPTY_INPUTS, ...form }
  const set = (key) => (e) => setForm({ ...f, [key]: e.target.value })

  useEffect(() => {
    if (snapshot && resultRef.current) resultRef.current.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  }, [snapshot])

  // সব ঘর ফাঁকা করে নতুন ইনপুটের জন্য তৈরি করে (ব্যয় 70 ও আগের ঋণ 0 আবার বসে যায়)
  function resetAll() {
    setForm(EMPTY_INPUTS)
    setErrors([])
    setSnapshot(null)
    setOverrides({})
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      // স্ক্রল না হলে সমস্যা নেই
    }
  }

  function randomVariation() {
    setForm({ ...f, variation: String(1 + Math.floor(Math.random() * 10)) })
  }

  function handleSubmit(e) {
    e.preventDefault()
    const num = parseNumber
    const loan = num(f.loan)
    const savings = num(f.savings)
    const orgProfit = num(f.orgProfit)
    const priorLoan = num(f.priorLoan) ?? 0
    const workersTotal = num(f.workersTotal) ?? 0
    const workersOutside = num(f.workersOutside) ?? 0
    const expensePct = num(f.expensePct)
    const variation = num(f.variation) ?? 1
    const expenseOverride = num(f.expenseOverride)
    const incomeOverride = num(f.incomeOverride)
    const projectName = f.projectChoice === OTHER ? f.customProject.trim() : f.projectChoice
    const productName = f.productName.trim()

    const errs = []
    if (!(loan > 0)) errs.push('ঋণের পরিমাণ লেখো')
    if (!(savings > 0)) errs.push('সদস্যের সঞ্চয় লেখো (০-এর বেশি)')
    if (!projectName) errs.push('প্রকল্পের ধরন বাছো বা লেখো')
    if (!productName) errs.push('পণ্যের নাম লেখো')
    if (!(orgProfit > 0)) errs.push('সংস্থার লাভ লেখো')
    if (workersOutside > workersTotal) errs.push('বাইরের শ্রমিক মোট শ্রমিকের চেয়ে বেশি হতে পারে না')
    if (!(expensePct >= 50 && expensePct <= 95)) errs.push('ব্যয়ের শতাংশ ৫০ থেকে ৯৫-এর মধ্যে দাও (যেমন 70)')
    if (errs.length) {
      setErrors(errs)
      setSnapshot(null)
      return
    }
    setErrors([])
    setOverrides({}) // নতুন করে তৈরি করলে আগের বদলানো ঘরগুলো সরে যায়
    setSnapshot({ loan, savings, projectName, productName, orgProfit, priorLoan, workersTotal, workersOutside, expensePct, variation, expenseOverride, incomeOverride })
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-4 print:hidden">
        <p className="text-xs text-gray-500 mb-3">হলুদ ঘরগুলো পূরণ করো। বাংলা বা ইংরেজি, দুই রকম অঙ্কই চলবে।</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field label="তারিখ (ঐচ্ছিক)">
            <input className={inputClass} value={f.date} onChange={set('date')} placeholder="যেমন 04-12-26" />
          </Field>
          <Field label="ঋণের পরিমাণ (টাকা)">
            <input className={inputClass} inputMode="numeric" value={f.loan} onChange={set('loan')} placeholder="যেমন 100000" />
          </Field>
          <Field label="সদস্যের সঞ্চয় (টাকা)">
            <input className={inputClass} inputMode="numeric" value={f.savings} onChange={set('savings')} />
          </Field>
          <Field label="ঋণের প্রকল্পের ধরন">
            <select className={inputClass} value={f.projectChoice} onChange={set('projectChoice')}>
              <option value="">-- বাছো --</option>
              {projects.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
              <option value={OTHER}>অন্য (নিজে লিখব)</option>
            </select>
          </Field>
          {f.projectChoice === OTHER && (
            <Field label="প্রকল্পের নাম (নিজে লেখো)" hint="সাধারণ দোকান-ব্যবসার ধরনে হিসাব হবে। স্থায়ীভাবে যোগ করতে 'প্রকল্প' ট্যাবে যাও।">
              <input className={inputClass} value={f.customProject} onChange={set('customProject')} />
            </Field>
          )}
          <Field label="পণ্যের নাম" hint="০৪ ও ০৬ নং-এ বসবে">
            <input className={inputClass} value={f.productName} onChange={set('productName')} />
          </Field>
          <Field label="সংস্থার লাভ (১ বছরে, টাকা)">
            <input className={inputClass} inputMode="numeric" value={f.orgProfit} onChange={set('orgProfit')} />
          </Field>
          <Field label="আগের ঋণ (টাকা)" hint="না থাকলে 0 রাখো, তখন সমাপনী মূল্য ফাঁকা থাকবে">
            <input className={inputClass} inputMode="numeric" value={f.priorLoan} onChange={set('priorLoan')} />
          </Field>
          <Field label="মোট শ্রমিক (জন)">
            <input className={inputClass} inputMode="numeric" value={f.workersTotal} onChange={set('workersTotal')} />
          </Field>
          <Field label="বাইরের শ্রমিক (জন)" hint="শুধু এদের বেতন ধরা হয়">
            <input className={inputClass} inputMode="numeric" value={f.workersOutside} onChange={set('workersOutside')} />
          </Field>
          <Field label="ব্যয়ের শতাংশ" hint="যেমন 70 লিখলে ব্যয় ৭০%, লাভ ৩০%">
            <input className={inputClass} inputMode="numeric" value={f.expensePct} onChange={set('expensePct')} />
          </Field>
          <Field label="ভ্যারিয়েশন নম্বর (১-১০)" hint="প্রতিটি ফর্মে আলাদা দাও। একই নম্বর দিলে একই ফল আসবে।">
            <div className="flex gap-2">
              <input className={inputClass} inputMode="numeric" value={f.variation} onChange={set('variation')} />
              <button type="button" onClick={randomVariation} className="mt-1 border rounded-lg px-3 text-sm whitespace-nowrap">
                এলোমেলো
              </button>
            </div>
          </Field>
        </div>

        <details className="mt-3">
          <summary className="text-sm text-blue-700 cursor-pointer">আরও অপশন (নিজে ব্যয় বা আয় দিতে চাইলে)</summary>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
            <Field label="মোট ব্যয় নিজে দিতে চাইলে (ঐচ্ছিক)" hint="ফাঁকা রাখলে অ্যাপ নিজে ধরবে">
              <input className={inputClass} inputMode="numeric" value={f.expenseOverride} onChange={set('expenseOverride')} />
            </Field>
            <Field label="মোট আয় নিজে দিতে চাইলে (ঐচ্ছিক)" hint="ফাঁকা রাখলে অ্যাপ নিজে ধরবে">
              <input className={inputClass} inputMode="numeric" value={f.incomeOverride} onChange={set('incomeOverride')} />
            </Field>
          </div>
        </details>

        {errors.length > 0 && (
          <ul className="mt-3 bg-red-50 text-red-700 text-sm rounded-lg p-3 list-disc list-inside">
            {errors.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <button type="submit" className="bg-[#1f3864] text-white rounded-lg px-6 py-3 font-semibold">
            ফর্ম তৈরি করো
          </button>
          <button type="button" onClick={resetAll} className="border border-gray-400 rounded-lg px-6 py-3 bg-white">
            সব ফাঁকা করো (রিসেট)
          </button>
        </div>
      </form>

      <div ref={resultRef}>{built && (
          <ResultView
            built={built}
            overrides={overrides}
            onSet={setCell}
            onSetLabel={setCell}
            onRevert={revertCell}
            onClearOverrides={() => setOverrides({})}
            onReset={resetAll}
          />
        )}</div>
    </div>
  )
}
