import { allocate, runChecks } from './allocation.js'

const $ = (id) => document.getElementById(id)
const form = $('demo-form')
const bug = $('demo-bug')
const money = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
const rp = (n) => `Rp ${money.format(n)}`

// The deliberate bug: hand over whatever is left when a rule does not fit.
function buggyAllocate(income, rules) {
  const result = allocate(income, rules)
  for (const d of result.deficits) {
    if (result.main <= 0) continue
    result.allocations.push({ name: d.name, amount: result.main })
    result.main = 0
  }
  result.deficits = []
  return result
}

function el(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text) node.textContent = text
  return node
}

function readRules() {
  const value = (name) => form.elements[name].valueAsNumber
  const [rent, savings, transport] = ['rent', 'savings', 'transport'].map(value)
  if (!(rent >= 0)) throw new RangeError('Rent must be zero or more')
  if (![savings, transport].every((p) => p >= 0 && p <= 100)) throw new RangeError('Percentages must be between 0 and 100')
  return [
    { name: 'Rent', fixed: rent },
    { name: 'Savings', percent: savings },
    { name: 'Transport', percent: transport },
  ]
}

function renderSplit(run) {
  let result
  $('demo-error').textContent = ''
  try {
    result = run(form.elements.income.valueAsNumber, readRules())
  } catch (e) {
    $('demo-error').textContent = `${e.message}.`
    $('demo-bar').replaceChildren()
    $('demo-split').replaceChildren()
    return
  }

  const rows = ['Rent', 'Savings', 'Transport'].map((name) => ({
    name,
    key: `c-${name.toLowerCase()}`,
    amount: result.allocations.find((a) => a.name === name)?.amount ?? 0,
    short: result.deficits.find((d) => d.name === name)?.short,
  }))
  rows.push({ name: 'Main wallet', key: 'c-main', amount: result.main })

  $('demo-bar').replaceChildren(...rows.filter((r) => r.amount > 0).map((r) => {
    const part = el('span', r.key)
    part.style.flexGrow = r.amount
    return part
  }))
  $('demo-split').replaceChildren(...rows.map((r) => {
    const li = el('li')
    li.append(el('span', `key ${r.key}`), el('span', '', r.name), el('b', '', rp(r.amount)))
    if (r.short) li.append(el('small', '', `Not paid, ${rp(r.short)} short`))
    return li
  }))
}

function renderChecks(run) {
  const checks = runChecks(run)
  const failed = checks.filter((c) => !c.pass).length
  $('demo-summary').textContent = failed
    ? `${failed} of ${checks.length} checks failed`
    : `All ${checks.length} checks passed`
  $('demo-list').replaceChildren(...checks.map((c) => {
    const li = el('li', c.pass ? '' : 'failed')
    li.append(el('b', '', c.pass ? 'Pass' : 'Fail'), el('span', '', c.name))
    return li
  }))
}

function render() {
  const run = bug.checked ? buggyAllocate : allocate
  renderSplit(run)
  renderChecks(run)
}

form.addEventListener('submit', (e) => e.preventDefault())
form.addEventListener('input', render)
bug.addEventListener('change', render)
$('demo').hidden = false
document.querySelectorAll('.demo-link').forEach((a) => { a.hidden = false })
render()
