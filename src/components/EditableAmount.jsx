import { useState } from 'react'
import { parseNumber, showAmount } from '../logic/format.js'

function RevertButton({ label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="ml-1 text-gray-500 print:hidden"
      aria-label={`${label} অটোয় ফেরাও`}
    >
      ↺
    </button>
  )
}

export function EditableAmount({ row, overridden, onSet, onRevert }) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(String(row.amount))

  function commit() {
    const amount = parseNumber(value)
    if (amount === null) {
      window.alert('সঠিক সংখ্যা লিখুন')
      return
    }
    onSet(row.key, amount)
    setEditing(false)
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter') {
      event.preventDefault()
      commit()
    } else if (event.key === 'Escape') {
      setEditing(false)
    }
  }

  if (editing) {
    return (
      <input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={commit}
        aria-label={`${row.label} নতুন অঙ্ক`}
        className="w-24 border border-blue-400 rounded px-1 text-right"
        autoFocus
      />
    )
  }

  return (
    <span className="whitespace-nowrap">
      <button
        type="button"
        onClick={() => {
          setValue(String(row.amount))
          setEditing(true)
        }}
        className={overridden ? 'bg-yellow-100 text-yellow-900' : ''}
        aria-label={`${row.label} বদলাও`}
      >
        {showAmount(row.amount)}
      </button>
      {overridden && <RevertButton label={row.label} onClick={() => onRevert(row.key)} />}
    </span>
  )
}

export function EditableLabel({ row, overridden, onSetLabel, onRevert }) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(row.labelText)

  function commit() {
    const label = value.trim()
    if (!label) {
      window.alert('নাম খালি রাখা যাবে না')
      return
    }
    onSetLabel(row.labelKey, label)
    setEditing(false)
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter') {
      event.preventDefault()
      commit()
    } else if (event.key === 'Escape') {
      setEditing(false)
    }
  }

  if (editing) {
    return (
      <input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={commit}
        aria-label={`${row.labelPrefix}বিবরণ লেখো`}
        className="w-full border border-blue-400 rounded px-1"
        autoFocus
      />
    )
  }

  return (
    <span>
      <button
        type="button"
        onClick={() => {
          setValue(row.labelText)
          setEditing(true)
        }}
        className={overridden ? 'bg-yellow-100 text-yellow-900' : ''}
        aria-label={`${row.labelPrefix}বিবরণ বদলাও`}
      >
        {row.labelPrefix}{row.labelText}
      </button>
      {overridden && (
        <RevertButton label={`${row.labelPrefix}বিবরণ`} onClick={() => onRevert(row.labelKey)} />
      )}
    </span>
  )
}
