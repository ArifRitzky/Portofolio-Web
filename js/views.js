// Shows one page at a time and remembers the theme. The address keeps the open page
// (#skills, #aiqu), so links and the Back button work. Without JavaScript the site is
// one long document.
(() => {
  const VIEWS = ['home', 'projects', 'experience', 'skills', 'contact']
  const ITEMS = ['smart-cash-flow', 'demo', 'parabank', 'aiqu']
  const root = document.documentElement
  const route = () => {
    const id = location.hash.slice(1)
    if (ITEMS.includes(id)) return { view: 'projects', item: id }
    return { view: VIEWS.includes(id) ? id : 'home', item: ITEMS[0] }
  }
  const mark = () => {
    const r = route()
    root.dataset.view = r.view
    root.dataset.item = r.item
    return r
  }
  let saved = null
  try { saved = localStorage.getItem('theme') } catch { /* storage can be blocked */ }
  root.dataset.theme = saved === 'light' ? 'light' : 'dark'
  root.classList.add('js')
  mark() // before first paint, so no other page flashes

  function show(moveFocus) {
    const r = mark()
    document.querySelectorAll('[data-tab]').forEach((a) => {
      const on = a.dataset.tab === r.item && r.view === 'projects' || a.dataset.tab === r.view
      if (on) a.setAttribute('aria-current', 'page')
      else a.removeAttribute('aria-current')
    })
    document.querySelector('main').scrollTop = 0
    if (!moveFocus) return
    const page = document.getElementById(r.view === 'projects' ? r.item : r.view)
    page.querySelector('h1, h2')?.focus({ preventScroll: true })
  }

  document.addEventListener('DOMContentLoaded', () => {
    show(false)
    addEventListener('hashchange', () => show(true))
    const theme = document.getElementById('theme')
    const label = () => { theme.querySelector('span').textContent = root.dataset.theme === 'dark' ? 'Light mode' : 'Dark mode' }
    label()
    theme.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
      try { localStorage.setItem('theme', root.dataset.theme) } catch { /* not remembered */ }
      label()
    })
  })
})()
