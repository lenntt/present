// "I decided" vs "the agent filled in", built up one column at a time. The columns start empty, only their headers
// show; then (entrance, from `at`) the human column lands item by item, each one a short decisive stamp. After a
// pause (`wait`) the agent column types itself in, terminal style, and keeps going; once it's done the human column
// lights up: the agent did the typing, you did the deciding. No clicks: a `. . .` after the columns comes after it all
// (effect clicks always come after a slide's pauses).
// Target: the `::: columns` component (two columns, a list in each; the first column is the human one).
// params: at (default 1b), wait (beats from the last decision to the typing, default 3b), stamp (beats between the human items, default 0.5b), speed (chars per beat in the agent column, default 30).
import { gsap, fromTimeline } from '@present/engine/effect'
import './type-in.css'
import './decide-vs-type.css'


// Wrap every character of every text node, keeping inline markup (strong, code) intact.
function wrapChars(li) {
  const units = []
  const walker = document.createTreeWalker(li, NodeFilter.SHOW_TEXT)
  const texts = []
  while (walker.nextNode()) texts.push(walker.currentNode)
  for (const node of texts) {
    const frag = document.createDocumentFragment()
    for (const ch of node.textContent) {
      const span = document.createElement('span')
      span.className = 'type-unit'
      span.textContent = ch
      frag.append(span)
      units.push(span)
    }
    node.replaceWith(frag)
  }
  return units
}

export default function decideVsType(el, params, { t, beat }) {
  const [human, agent] = el.querySelectorAll(':scope > .col')
  if (!human || !agent) throw new Error('decide-vs-type: target a ::: columns component with two columns')
  const humanItems = [...human.querySelectorAll(':scope > ul > li')]
  const agentItems = [...agent.querySelectorAll(':scope > ul > li')]
  const originals = agentItems.map((li) => li.innerHTML)
  const units = agentItems.map(wrapChars)
  el.classList.add('dvt')

  const tl = gsap.timeline()
  tl.set([...humanItems, ...agentItems], { autoAlpha: 0, immediateRender: true }, 0)
  // Entrance: short and decisive: each decision stamps down.
  const at = t(params.at, t('1b'))
  humanItems.forEach((li, i) => {
    tl.fromTo(li, { autoAlpha: 0, scale: 1.25, x: -10 }, { autoAlpha: 1, scale: 1, x: 0, duration: t('0.25b'), ease: 'back.out(3)', immediateRender: false }, at + i * t(params.stamp, t('0.5b')))
  })

  // Then the agent types, and types, and types.
  const typing = at + humanItems.length * t(params.stamp, t('0.5b')) + t(params.wait, t('3b'))
  const each = beat / (params.speed ?? 30)
  let pos = typing
  agentItems.forEach((li, i) => {
    tl.set(li, { autoAlpha: 1 }, pos)
    for (const box of li.querySelectorAll('code, kbd, a')) {
      const first = units[i].findIndex((u) => box.contains(u))
      tl.set(box, { visibility: 'hidden', immediateRender: false }, typing)
      tl.set(box, { visibility: 'visible' }, pos + first * each)
    }
    units[i].forEach((u, j) => {
      tl.set(u, { visibility: 'hidden', attr: { 'data-caret': 0 }, immediateRender: false }, typing)
      tl.set(u, { visibility: 'visible', attr: { 'data-caret': 1 } }, pos + j * each)
      tl.set(u, { attr: { 'data-caret': 0 } }, pos + (j + 1) * each)
    })
    pos += units[i].length * each + t('0.25b')
  })

  // Then the deciding column lights up.
  tl.fromTo(human, { '--dvt-lit': 0 }, { '--dvt-lit': 1, duration: t('0.5b'), ease: 'power2.out', immediateRender: false }, pos + t('0.5b'))
  tl.fromTo(human, { scale: 1 }, { scale: 1.02, duration: t('0.25b'), yoyo: true, repeat: 1, ease: 'power1.inOut', immediateRender: false }, pos + t('0.5b'))
  tl.to({}, { duration: 0.05 })

  return fromTimeline(tl, {
    onDestroy() {
      agentItems.forEach((li, i) => (li.innerHTML = originals[i]))
      el.classList.remove('dvt')
      gsap.set([human, ...humanItems, ...agentItems], { clearProps: 'all' })
    },
  })
}
