// ==========================================================================
// ছকের অঙ্ক (ও (vi)-এর বিবরণ) ট্যাপ করে বদলানোর ঘর।
// - অঙ্কে ট্যাপ করলে লেখার ঘর খোলে। নতুন সংখ্যা লিখে Enter চাপো (Esc চাপলে বাতিল)।
// - বাংলা/ইংরেজি অঙ্ক ও কমা সব চলে। 0 লিখলে ফর্মে ড্যাশ ( - ) আসে।
// - হাতে বদলানো ঘর হলুদ হয়, পাশের ↺ চাপলে অটো মানে ফেরে।
// - EditableLabel: বিবরণের পাশের ✎ চেপে খাতের নাম নিজে লেখা যায়।
// ==========================================================================

import { useState } from 'react'
import { indian, parseNumber, showAmount } from '../logic/format.js'

const YELLOW = 'bg-yellow-100 ring-1 ring-yellow-400'

function RevertButton({ name, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${name} অটোয় ফেরাও`}
      title="অটো মানে ফেরাও"
      className="text-blue-700 px-1 rounded hover:bg-blue-50"
    >
      ↺
    </button>
  )
}

export function EditableAmount({ row, overridden, onSet, onRevert }) {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState('')
  const [error, setError] = useState(false)

  const shown = row.text ?? (row.amount === 0 && row.zeroText ? row.zeroText : showAmount(row.amount))

  function open() {
    setText(row.amount ? indian(row.amount) : '0')
    setError(false)
    setEditing(true)
  }

  function save() {
    const n = parseNumber(text)
    if (n === null || n < 0) {
      setError(true)
      return
    }
    onSet(row.key, Math.round(n))
    setEditing(false)
  }

  if (editing) {
    return (
      <span className="flex items-center gap-1">
        <input
          autoFocus
          inputMode="numeric"
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            setError(false)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              save()
            } else if (e.key === 'Escape') {
              setEditing(false)
            }
          }}
          onBlur={() => setEditing(false)}
          aria-label={`${row.label} নতুন অঙ্ক`}
          aria-invalid={error}
          className={
            'w-28 text-right border rounded px-1 py-0.5 ' + (error ? 'border-red-500' : 'border-blue-400')
          }
        />
      </span>
    )
  }

  return (
    <span className="flex items-center gap-1 whitespace-nowrap">
      <button
        type="button"
        onClick={open}
        aria-label={`${row.label} বদলাও`}
        className={
          'rounded px-1 underline decoration-dotted decoration-gray-400 underline-offset-2 ' +
          (overridden ? YELLOW : 'hover:bg-blue-50')
        }
      >
        {shown}
      </button>
      {overridden && <RevertButton name={row.label} onClick={() => onRevert(row.key)} />}
    </span>
  )
}

export function EditableLabel({ row, overridden, onSetLabel, onRevert }) {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState('')

  const prefix = row.labelPrefix ?? ''
  const name = `${prefix.trim()} বিবরণ`.trim()

  function save() {
    const value = text.trim()
    if (value) onSetLabel(row.labelKey, value)
    else onRevert(row.labelKey)
    setEditing(false)
  }

  if (editing) {
    return (
      <span className="flex items-center gap-1 flex-1">
        {prefix && <span>{prefix.trim()}</span>}
        <input
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              save()
            } else if (e.key === 'Escape') {
              setEditing(false)
            }
          }}
          onBlur={() => setEditing(false)}
          aria-label={`${name} লেখো`}
          className="flex-1 min-w-0 border border-blue-400 rounded px-1 py-0.5"
        />
      </span>
    )
  }

  return (
    <span className="flex items-center gap-1">
      <span className={overridden ? 'rounded px-1 ' + YELLOW : ''}>{row.label}</span>
      <button
        type="button"
        onClick={() => {
          setText(row.labelText ?? '')
          setEditing(true)
        }}
        aria-label={`${name} বদলাও`}
        title="বিবরণ বদলাও"
        className="text-blue-700 px-1 rounded hover:bg-blue-50"
      >
        ✎
      </button>
      {overridden && <RevertButton name={name} onClick={() => onRevert(row.labelKey)} />}
    </span>
  )
}
