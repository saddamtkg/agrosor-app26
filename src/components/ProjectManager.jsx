// ==========================================================================
// "প্রকল্প" পাতা: প্রকল্পের ধরন যোগ, সম্পাদনা, কপি ও মোছা।
// নতুন প্রকল্প যোগ করলে সঙ্গে সঙ্গে "ফর্ম তৈরি" পাতার ড্রপডাউনে চলে আসে।
// প্রতিটি ঘরের মানে জানতে src/data/defaultProjects.js ফাইলের উপরের ব্যাখ্যা দেখো।
// ==========================================================================

import { useState } from 'react'
import { defaultProjects, FALLBACK_PROJECT_NAME } from '../data/defaultProjects.js'
import { parseNumber } from '../logic/format.js'

// ফর্মের ঘরের তালিকা: [ঘরের চাবি, নাম, ইঙ্গিত]
const TEXT_FIELDS = [
  ['name', 'প্রকল্পের নাম (ড্রপডাউনে যা দেখাবে)', 'যেমন: সেলাই মেশিন ব্যবসা'],
  ['shortName', 'মন্তব্যে নাম', 'যেমন: সেলাই ব্যবসা'],
  ['place', 'স্থান (মন্তব্যে)', 'দোকান / খামার / গুদাম / ওয়ার্কশপ'],
  ['stockSlot', 'মজুদের ঘর (মন্তব্যে)', 'যেমন: [মালামাল মজুদ] বা [গরুর সংখ্যা]'],
  ['wageLabel', '০৬ নং (ii) ঘরের নাম', 'যেমন: মজুরী (মাল ওঠানামা)'],
  ['transportLabel', '০৬ নং (iv) ঘরের নাম', 'যেমন: পরিবহন খরচ'],
  ['otherLabel', '০৬ নং (vi) ঘরের নাম', 'যেমন: অন্যান্য (বিদ্যুৎ, মোবাইল)'],
  ['fixedAssetDesc', 'স্থায়ী সম্পত্তির বিবরণ', 'যেমন: র‍্যাক, কাউন্টার, ওজন যন্ত্র'],
]
const NUMBER_FIELDS = [
  ['basePay', 'বাইরের শ্রমিকের মাসিক বেতন (১ লাখ ঋণে)', 'টাকায়, যেমন 4500'],
  ['wageShare', 'মজুরীর ভাগ', '০ থেকে ১, যেমন 0.10 মানে ১০%'],
  ['rentShare', 'ঘর ভাড়ার ভাগ', 'খামার হলে 0 দাও (তখন ড্যাশ আসবে)'],
  ['transportShare', 'পরিবহনের ভাগ', '০ থেকে ১, যেমন 0.10'],
  ['fixedAssetBase', 'স্থায়ী সম্পত্তি (১ লাখ ঋণে)', 'টাকায়, যেমন 40000'],
]

function ProjectForm({ initial, existingNames, onSave, onCancel }) {
  const [draft, setDraft] = useState(() => {
    const d = {}
    for (const [k] of TEXT_FIELDS) d[k] = initial[k] ?? ''
    for (const [k] of NUMBER_FIELDS) d[k] = String(initial[k] ?? '')
    d.isConstruction = !!initial.isConstruction
    return d
  })
  const [errors, setErrors] = useState([])
  const locked = initial.name === FALLBACK_PROJECT_NAME // বিকল্প প্রকল্পের নাম বদলানো যায় না

  function save(e) {
    e.preventDefault()
    const errs = []
    const out = { id: initial.id, isConstruction: draft.isConstruction }
    for (const [k, label] of TEXT_FIELDS) {
      out[k] = draft[k].trim()
      if (!out[k]) errs.push(`"${label}" লেখো`)
    }
    for (const [k, label] of NUMBER_FIELDS) {
      const n = parseNumber(draft[k])
      if (n === null || n < 0) errs.push(`"${label}" ঠিকমতো সংখ্যা দাও`)
      out[k] = n
    }
    for (const k of ['wageShare', 'rentShare', 'transportShare']) {
      if (out[k] > 1) errs.push('ভাগ ১-এর বেশি হতে পারে না')
    }
    if (out.wageShare + out.rentShare + out.transportShare > 0.7) {
      errs.push('মজুরী + ভাড়া + পরিবহনের ভাগ মিলিয়ে ০.৭-এর বেশি হলে "অন্যান্য" ঘর খুব ছোট হয়ে যাবে')
    }
    if (out.name && existingNames.includes(out.name)) errs.push('এই নামে আগেই একটি প্রকল্প আছে')
    if (errs.length) return setErrors(errs)
    onSave(out)
  }

  const inputClass = 'mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 bg-yellow-50'
  return (
    <form onSubmit={save} className="bg-white rounded-xl shadow p-4 mt-3">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {TEXT_FIELDS.map(([k, label, hint]) => (
          <label key={k} className="block">
            <span className="block text-sm font-medium">{label}</span>
            <input
              className={inputClass}
              value={draft[k]}
              disabled={locked && k === 'name'}
              onChange={(e) => setDraft({ ...draft, [k]: e.target.value })}
            />
            <span className="block text-xs text-gray-500">{hint}</span>
          </label>
        ))}
        {NUMBER_FIELDS.map(([k, label, hint]) => (
          <label key={k} className="block">
            <span className="block text-sm font-medium">{label}</span>
            <input
              className={inputClass}
              inputMode="decimal"
              value={draft[k]}
              onChange={(e) => setDraft({ ...draft, [k]: e.target.value })}
            />
            <span className="block text-xs text-gray-500">{hint}</span>
          </label>
        ))}
        <label className="flex items-center gap-2 text-sm md:col-span-2">
          <input
            type="checkbox"
            checked={draft.isConstruction}
            onChange={(e) => setDraft({ ...draft, isConstruction: e.target.checked })}
          />
          ঘর নির্মাণের প্রকল্প (টাকাটা ০৪ নং-এর (ক) মূলধনী ব্যয়ে যাবে, কাঁচামালে নয়)
        </label>
      </div>
      {errors.length > 0 && (
        <ul className="mt-3 bg-red-50 text-red-700 text-sm rounded-lg p-3 list-disc list-inside">
          {errors.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      )}
      <div className="flex gap-2 mt-4">
        <button type="submit" className="bg-[#1f3864] text-white rounded-lg px-5 py-2 font-semibold">
          সংরক্ষণ
        </button>
        <button type="button" onClick={onCancel} className="border rounded-lg px-5 py-2">
          বাতিল
        </button>
      </div>
    </form>
  )
}

export default function ProjectManager({ projects, setProjects }) {
  // editing: null (কিছু না) অথবা { mode: 'new' | 'edit', project }
  const [editing, setEditing] = useState(null)

  function startNew() {
    const base = projects.find((p) => p.name === FALLBACK_PROJECT_NAME) || projects[0]
    setEditing({ mode: 'new', project: { ...base, id: 'p' + Date.now(), name: '', shortName: '' } })
  }

  function startCopy(p) {
    setEditing({ mode: 'new', project: { ...p, id: 'p' + Date.now(), name: p.name + ' (কপি)' } })
  }

  function save(p) {
    if (editing.mode === 'new') setProjects([...projects, p])
    else setProjects(projects.map((x) => (x.id === p.id ? p : x)))
    setEditing(null)
  }

  function remove(p) {
    if (window.confirm(`"${p.name}" মুছে ফেলবে?`)) setProjects(projects.filter((x) => x.id !== p.id))
  }

  function resetAll() {
    if (window.confirm('সব প্রকল্প মুছে ডিফল্ট তালিকা ফিরিয়ে আনবে? তোমার যোগ করা প্রকল্প চলে যাবে।')) {
      setProjects(defaultProjects)
      setEditing(null)
    }
  }

  const otherNames = editing ? projects.filter((p) => p.id !== editing.project.id).map((p) => p.name) : []

  return (
    <div>
      <div className="flex flex-wrap gap-2 items-center">
        <button onClick={startNew} className="bg-[#1f3864] text-white rounded-lg px-4 py-2 font-semibold">
          + নতুন প্রকল্প যোগ করো
        </button>
        <button onClick={resetAll} className="border rounded-lg px-4 py-2 text-sm bg-white">
          ডিফল্টে ফিরে যাও
        </button>
      </div>

      {editing && (
        <ProjectForm
          key={editing.project.id}
          initial={editing.project}
          existingNames={otherNames}
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      )}

      <div className="mt-4 bg-white rounded-xl shadow divide-y">
        {projects.map((p) => (
          <div key={p.id} className="p-3 flex flex-wrap justify-between items-center gap-2">
            <div>
              <div className="font-medium">{p.name}</div>
              <div className="text-xs text-gray-500">
                ঘর ভাড়ার ভাগ: {p.rentShare === 0 ? 'ড্যাশ' : p.rentShare}
                {p.isConstruction && ' · ঘর নির্মাণ'}
                {p.name === FALLBACK_PROJECT_NAME && ' · বিকল্প (মুছা যাবে না)'}
              </div>
            </div>
            <div className="flex gap-2 text-sm">
              <button className="border rounded px-3 py-1" onClick={() => setEditing({ mode: 'edit', project: p })}>
                সম্পাদনা
              </button>
              <button className="border rounded px-3 py-1" onClick={() => startCopy(p)}>
                কপি
              </button>
              {p.name !== FALLBACK_PROJECT_NAME && (
                <button className="border rounded px-3 py-1 text-red-700" onClick={() => remove(p)}>
                  মুছো
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
