import { TEMPLATES, mailLink } from './message.js'
import { search } from './search.js'

const $ = (id) => document.getElementById(id)

// Contact: a normal compose window. Phones have a mail app; on computers a mailto link
// often does nothing, so use Gmail there.
const compose = $('compose')
const send = $('send')
const useMailApp = matchMedia('(pointer: coarse)').matches
if (useMailApp) {
  send.removeAttribute('target')
  send.textContent = 'Continue in your mail app'
}
const updateLink = () => {
  send.href = mailLink({ subject: compose.elements.subject.value, body: compose.elements.body.value }, useMailApp)
}
function useTemplate(key) {
  compose.elements.subject.value = TEMPLATES[key].subject
  compose.elements.body.value = TEMPLATES[key].body
  document.querySelectorAll('[data-template]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.template === key))
  updateLink()
}
document.querySelectorAll('[data-template]').forEach((b) => b.addEventListener('click', () => useTemplate(b.dataset.template)))
compose.addEventListener('input', updateLink)
compose.addEventListener('submit', (e) => { e.preventDefault(); send.click() })
send.addEventListener('click', updateLink)
useTemplate('interview')
compose.hidden = false

async function copyAddress() {
  const copy = $('copy')
  try {
    await navigator.clipboard.writeText('arifritzky123@gmail.com')
    copy.textContent = 'Address copied'
  } catch {
    getSelection().selectAllChildren($('address'))
    copy.textContent = 'Selected, press Ctrl+C'
  }
  setTimeout(() => { copy.textContent = 'Copy address' }, 2500)
}
$('copy').hidden = false
$('copy').addEventListener('click', copyAddress)

// Skills: a column heading narrows the table to what was used there.
const heads = document.querySelectorAll('[data-col]')
heads.forEach((b) => b.addEventListener('click', () => {
  const on = b.getAttribute('aria-pressed') !== 'true'
  heads.forEach((h) => h.setAttribute('aria-pressed', on && h === b))
  document.querySelectorAll('[data-in]').forEach((row) => {
    row.classList.toggle('off', on && !row.dataset.in.split(' ').includes(b.dataset.col))
  })
}))

// Quick search
const go = (hash) => () => { location.hash = hash }
const click = (id) => () => $(id).click()
const ITEMS = [
  { label: 'Smart Cash Flow', note: 'Project', words: 'finance app java spring boot react', run: go('smart-cash-flow') },
  { label: 'Try the allocation rules', note: 'Demo', words: 'smart cash flow bug test checks', run: go('demo') },
  { label: 'ParaBank tests', note: 'Project', words: 'qa automation selenium pytest banking', run: go('parabank') },
  { label: 'AIQU sales system', note: 'Project', words: 'cashier water shop google sheets', run: go('aiqu') },
  { label: 'Experience and education', note: 'Page', words: 'work adins cashier physics university mataram degree', run: go('experience') },
  { label: 'Skills', note: 'Page', words: 'tools languages certificates dicoding aws', run: go('skills') },
  { label: 'Write to Arif', note: 'Page', words: 'contact email hire interview', run: go('contact') },
  { label: 'Download developer CV', note: 'File', words: 'resume pdf', run: click('cv-dev') },
  { label: 'Download QA CV', note: 'File', words: 'resume pdf tester', run: click('cv-qa') },
  { label: 'Switch light or dark mode', note: 'Setting', words: 'theme colour', run: click('theme') },
  ...[...document.querySelectorAll('[data-in]')].map((row) => ({
    label: row.querySelector('th').textContent, note: 'Skill', words: 'skill', run: go('skills'),
  })),
]
const box = $('search')
const field = $('search-field')
const list = $('search-list')
let found = []
let at = 0

function paint() {
  list.replaceChildren(...found.map((item, i) => {
    const li = document.createElement('li')
    li.id = `hit-${i}`
    li.role = 'option'
    li.setAttribute('aria-selected', i === at)
    const note = document.createElement('small')
    note.textContent = item.note
    li.append(item.label, note)
    li.addEventListener('click', () => choose(i))
    return li
  }))
  $('search-none').hidden = found.length > 0
  if (found.length) field.setAttribute('aria-activedescendant', `hit-${at}`)
  else field.removeAttribute('aria-activedescendant')
  list.children[at]?.scrollIntoView({ block: 'nearest' })
}
function look() {
  found = search(ITEMS, field.value)
  if (!field.value.trim()) found = found.filter((i) => i.note !== 'Skill')
  at = 0
  paint()
}
function choose(i) {
  if (!found[i]) return
  box.close()
  found[i].run()
}
function open() {
  if (box.open) return
  field.value = ''
  box.showModal()
  look()
}
field.addEventListener('input', look)
field.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    if (found.length) at = (at + (e.key === 'ArrowDown' ? 1 : found.length - 1)) % found.length
    paint()
  } else if (e.key === 'Enter') {
    e.preventDefault()
    choose(at)
  }
})
box.addEventListener('click', (e) => { if (e.target === box) box.close() })
document.querySelectorAll('.find').forEach((b) => { b.hidden = false; b.addEventListener('click', open) })
addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open() }
})
