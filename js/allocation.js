// A JavaScript version of AllocationEngineService.java from smartcashflow-backend
// (root rules only). Works in whole cents so percentages never lose money to rounding.

const MAX_INCOME = 9_999_999_999_999

export function allocate(income, rules) {
  if (!Number.isFinite(income) || income <= 0 || income > MAX_INCOME) {
    throw new RangeError('Income must be above zero and below 10 trillion')
  }
  let left = Math.round(income * 100)
  const allocations = []
  const deficits = []

  const apply = (name, needed) => {
    if (needed > left) {
      // No partial allocation: record the shortfall and leave the balance alone.
      deficits.push({ name, needed: needed / 100, available: left / 100, short: (needed - left) / 100 })
      return
    }
    left -= needed
    allocations.push({ name, amount: needed / 100 })
  }

  for (const r of rules) if (r.fixed != null) apply(r.name, Math.round(r.fixed * 100))
  for (const r of rules) {
    if (r.percent == null) continue
    const basisPoints = BigInt(Math.round(r.percent * 100))
    apply(r.name, Number((BigInt(left) * basisPoints) / 10000n))
  }

  return { allocations, deficits, main: left / 100 }
}

// The same cases and figures as AllocationEngineServiceTest.java.
const CHECKS = [
  ['A fixed rule takes its amount, the rest goes to the main wallet', (run) => {
    const r = run(1000000, [{ name: 'Savings', fixed: 200000 }])
    return r.allocations[0].amount === 200000 && r.main === 800000
  }],
  ['A 30% rule takes 30% of the income', (run) => {
    const r = run(1000000, [{ name: 'Savings', percent: 30 }])
    return r.allocations[0].amount === 300000 && r.main === 700000
  }],
  ['A rule larger than the income is recorded, not partly paid', (run) => {
    const r = run(1000000, [{ name: 'Savings', fixed: 1500000 }])
    return r.allocations.length === 0 && r.deficits[0].short === 500000 && r.main === 1000000
  }],
  ['With no rules, everything goes to the main wallet', (run) => {
    const r = run(500000, [])
    return r.allocations.length === 0 && r.main === 500000
  }],
]

export function runChecks(run = allocate) {
  return CHECKS.map(([name, check]) => {
    let pass = false
    try { pass = check(run) } catch { /* a throwing engine is a failed check */ }
    return { name, pass }
  })
}
