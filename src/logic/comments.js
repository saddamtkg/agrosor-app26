// ==========================================================================
// মন্তব্য তৈরি। ছাঁচগুলো আছে src/data/commentTemplates.js ফাইলে।
// এখানে শুধু ছাঁচ বাছা আর চিহ্ন ({টাকা} ইত্যাদি) বসানোর কাজ হয়।
// ==========================================================================

import { indian, toBengaliDigits } from './format.js'

export function makeComments(r, templates) {
  const L = r.inputs.loan
  const v = r.inputs.variation // ১-১০
  const hasPrior = r.sec03.priorLoan > 0
  const proj = r.project
  const shortName = r.known ? proj.shortName : r.inputs.projectName

  // ভ্যারিয়েশন নম্বর ধরে ৮টি ছাঁচের একটি বাছা হয়
  const iList = hasPrior ? templates.priorYes : templates.priorNo
  const tI = iList[(v - 1) % 8]
  const tII = templates.visit[(v * 3 + 1) % 8]

  const fill = (t) =>
    toBengaliDigits(
      t
        .replaceAll('{টাকা}', indian(L))
        .replaceAll('{কর্মী}', String(Math.round(r.inputs.workersTotal || 0)))
        .replaceAll('{প্রকল্প}', shortName)
        .replaceAll('{স্থান}', proj.place)
        .replaceAll('{মজুদ}', proj.stockSlot),
    )

  return {
    i: fill(tI),
    ii: fill(tII),
    // চূড়ান্ত অনুমোদন সবসময় এক লাইনে
    iii: `অনুমোদিত বিনিয়োগ: ${toBengaliDigits(indian(L))} (${r.words}) টাকা, মেয়াদ ১ বছর।`,
  }
}
