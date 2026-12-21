(() => {
  const root = document.documentElement
  const theme = document.querySelector('.theme-toggle')
  const systemTheme = matchMedia('(prefers-color-scheme: dark)')
  const applyTheme = mode => {
    root.dataset.theme = mode
    const label = mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
    theme.setAttribute('aria-label', label)
    theme.title = label
    document.querySelector('meta[name="theme-color"]').content =
      getComputedStyle(root).getPropertyValue('--page').trim()
  }
  applyTheme(root.dataset.theme)
  theme.hidden = false
  theme.addEventListener('click', () => {
    applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark')
    try { localStorage.setItem('shi-theme', root.dataset.theme) } catch {}
  })
  systemTheme.addEventListener('change', event => {
    let saved
    try { saved = localStorage.getItem('shi-theme') } catch {}
    if (!saved) applyTheme(event.matches ? 'dark' : 'light')
  })

  const navigation = Array.from(document.querySelectorAll('nav a'))
  const sections = navigation.map(link => document.querySelector(link.hash))
  const mast = document.querySelector('.mast')
  let current
  function highlightSection() {
    const edge = mast.offsetHeight + 45
    const atEnd = innerHeight + scrollY >= root.scrollHeight - 3
    let index = 0
    sections.forEach((section, i) => {
      if (atEnd || section.getBoundingClientRect().top <= edge) index = i
    })
    mast.classList.toggle('scrolled', scrollY > 150)
    if (current === navigation[index]) return
    current?.removeAttribute('aria-current')
    current = navigation[index]
    current.setAttribute('aria-current', 'location')
  }
  addEventListener('scroll', highlightSection, { passive: true })
  addEventListener('resize', highlightSection)

  // All papers and full-size images remain accessible with JavaScript disabled.
  const filters = document.querySelector('.filters')
  const extraPapers = document.querySelectorAll('.more-paper')
  function showPapers(all) {
    extraPapers.forEach(item => { item.hidden = !all })
    filters.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', String(all === (button.dataset.mode === 'all')))
    })
    document.querySelector('#paper-status').textContent =
      all ? 'Showing all eight papers' : 'Showing five selected papers'
  }
  filters.hidden = false
  filters.addEventListener('click', event => {
    const button = event.target.closest('button')
    if (button) showPapers(button.dataset.mode === 'all')
  })
  showPapers(false)
  const plans = document.querySelector('.plans')
  plans.addEventListener('toggle', () => {
    if (!plans.open) plans.querySelectorAll('video').forEach(video => video.pause())
  })
  function revealTarget() {
    const target = document.getElementById(location.hash.slice(1))
    if (target?.closest('.more-paper[hidden]')) {
      showPapers(true)
      target.scrollIntoView()
    }
    if (target === plans || target?.closest('#design-gallery')) plans.open = true
    highlightSection()
  }
  addEventListener('hashchange', revealTarget)
  revealTarget()

  const viewer = document.querySelector('#viewer')
  if (!viewer.showModal) return
  const image = viewer.querySelector('img')
  const caption = viewer.querySelector('p')
  const previous = viewer.querySelector('.prev')
  const next = viewer.querySelector('.next')
  let group, index
  function display(offset) {
    index = (index + offset + group.length) % group.length
    const link = group[index]
    image.alt = link.querySelector('img').alt
    image.src = link.href
    caption.textContent = image.alt
    previous.hidden = next.hidden = group.length === 1
  }
  document.querySelectorAll('[data-view], .portrait').forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      const gallery = link.closest('[data-gallery], .papers')
      group = gallery ? Array.from(gallery.querySelectorAll('[data-view]')).filter(a => !a.closest('[hidden]')) : [link]
      index = group.indexOf(link)
      display(0)
      viewer.showModal()
    })
  })
  viewer.querySelector('.close').addEventListener('click', () => viewer.close())
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close()
  })
  previous.addEventListener('click', () => display(-1))
  next.addEventListener('click', () => display(1))
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') display(-1)
    if (event.key === 'ArrowRight') display(1)
  })
})()
