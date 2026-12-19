// ==========================================================================
// ফর্মের দুই কলামের ছক (বাম ও ডান)।
// মোবাইলে বাম অংশ উপরে, ডান অংশ নিচে আসে। বড় পর্দায় (md) পাশাপাশি।
// এই লাইনটাই সেটা ঠিক করে:  grid grid-cols-1 md:grid-cols-2
//
// কোনো সারিতে key থাকলে তার অঙ্কে ট্যাপ করে বদলানো যায় (EditableAmount দেখো)।
// ==========================================================================

import { showAmount } from '../logic/format.js'
import { EditableAmount, EditableLabel } from './EditableAmount.jsx'

function Side({ title, rows, edit }) {
  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden bg-white">
      <div className="bg-blue-100 px-3 py-2 text-sm font-semibold">{title}</div>
      {rows.map((row, i) => {
        const overridden = row.key && edit.overrides[row.key] !== undefined
        const labelOverridden = row.labelKey && edit.overrides[row.labelKey] !== undefined
        return (
          <div
            key={i}
            className={
              'flex justify-between gap-3 px-3 py-2 text-sm border-t border-gray-200 ' +
              (row.bold ? 'font-bold bg-gray-50' : '')
            }
          >
            {row.labelKey ? (
              <EditableLabel row={row} overridden={labelOverridden} onSetLabel={edit.onSetLabel} onRevert={edit.onRevert} />
            ) : (
              <span>{row.label}</span>
            )}
            {row.key ? (
              <EditableAmount row={row} overridden={overridden} onSet={edit.onSet} onRevert={edit.onRevert} />
            ) : (
              <span className="whitespace-nowrap">{row.text ?? (row.amount === 0 && row.zeroText ? row.zeroText : showAmount(row.amount))}</span>
            )}
          </div>
        )
      })}
    </div>
  )
}

export default function TwoColumnTable({ title, note, leftTitle, rightTitle, left, right, footer, edit }) {
  return (
    <section className="mt-5">
      <h2 className="bg-[#1f3864] text-white rounded-lg px-3 py-2 font-semibold">{title}</h2>
      {note && <p className="text-xs text-gray-600 mt-1">{note}</p>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
        <Side title={leftTitle} rows={left} edit={edit} />
        <Side title={rightTitle} rows={right} edit={edit} />
      </div>
      {footer}
    </section>
  )
}
