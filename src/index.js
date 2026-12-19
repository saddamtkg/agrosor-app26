// ==========================================================================
// সব হিসাব একসাথে চালানোর একটি ফাংশন। পর্দা (App) এটাই ডাকে।
// overrides = তুমি ছকে যেসব ঘর নিজে বদলিয়েছ (চাবি → সংখ্যা)।
// ==========================================================================

import { calculate } from './logic/calc.js'
import { runChecks, extraInfo } from './logic/checks.js'
import { makeComments } from './logic/comments.js'
import { priorYesTemplates, priorNoTemplates, visitTemplates } from './data/commentTemplates.js'

export function buildForm(inputs, projects, settings, overrides = {}) {
  const result = calculate(inputs, projects, settings, overrides)
  const checks = runChecks(result, settings)
  const comments = makeComments(result, {
    priorYes: priorYesTemplates,
    priorNo: priorNoTemplates,
    visit: visitTemplates,
  })
  const hardFails = checks.filter((c) => c.level === 'hard' && !c.ok)
  const softIssues = checks.filter((c) => c.level === 'soft' && !c.ok)
  return {
    result,
    checks,
    comments,
    info: extraInfo(result),
    hardFails,
    softIssues,
    allHardOk: hardFails.length === 0,
    allOk: hardFails.length === 0 && softIssues.length === 0,
  }
}
