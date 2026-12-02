// Zoom out from harness-diagram: the agent (harness + LLM, six jobs as mini blocks) starts big and shrinks into
// place — the entrance. Then one click per layer of a CLI coding tool, each with a temporary flyout on the right:
//   you (top) · interface (draws around the agent, with its UI tags) · agent (glows) · model (thinks) ·
//   subagents (clones of the agent fan out to the right: task → / ← summary) ·
//   environment (the machine underneath; act ▼ / ▲ observe — the loop — finally becomes visible).
// Last click: the flyout folds away and "= Claude Code · Vibe" stamps on.
// Target: the list in content.md, exactly 6 items in the order above (the layout is fixed per layer):
//   - **you**: prompt, @files, esc            ← title + short label (shown in the diagram where it fits)
//     - flyout line                            ← flyout lines; a line starting with "e.g." is the example
// The list is hidden visually (kept for screen readers and the reading view).
// params: at (default 1b), left / top (CSS, default 120px / 330px).
import { gsap, fromTimeline } from '@present/engine/effect'
import './agent-stack.css'

const LAYERS = ['you', 'interface', 'agent', 'model', 'subagents', 'environment']
export const steps = () => LAYERS.length + 1

const W = 1680
const H = 620
const YOU = { x: 270, y: 0, w: 340, h: 64 }
const IFACE = { x: 40, y: 76, w: 1040, h: 404 }
const AGENT = { x: 120, y: 140, w: 640, h: 284 }
const LLM = { x: 220, y: 62, w: 200, h: 156 } // relative to AGENT
const MINI = { w: 170, h: 44, cols: [25, 445], rows: [42, 118, 194], names: ['context', 'tools', 'loop', 'memory', 'guardrails', 'skills'] }
const TAGS = { x: 590, y: 94, names: ['± diffs', 'approve? y/n', '⇧⇥ modes'] }
const SUBS = { x: 1200, w: 400, h: 64, rows: [92, 172, 252] }
const ENV = { x: 40, y: 530, w: 1600, h: 80, items: ['files', 'shell', 'git', 'tests'] }
const LOOP = { act: 390, observe: 490 }
const FLY = { x: 1160, w: 480, top: 92, bottom: 522 } // first four drop down from top; the last two rise from bottom

const cx = AGENT.x + AGENT.w / 2
const cy = AGENT.y + AGENT.h / 2

// `- **title**: label` + nested `- line` items → { title, label, lines }
function readList(list) {
  return [...list.children].map((li) => {
    const copy = li.cloneNode(true)
    const sub = copy.querySelector('ul')
    const lines = sub ? [...sub.children].map((l) => l.innerHTML.trim()) : []
    sub?.remove()
    const strong = copy.querySelector('strong')
    const title = strong?.textContent.trim() ?? copy.textContent.split(':')[0].trim()
    strong?.remove()
    return { title, label: copy.innerHTML.trim().replace(/^[:–—-]\s*/, ''), lines }
  })
}

export default function agentStack(el, params, { t, slide }) {
  const layers = readList(el)
  if (layers.length !== LAYERS.length) throw new Error(`agent-stack: the list has ${layers.length} items; it needs ${LAYERS.length} (${LAYERS.join(', ')})`)
  el.classList.add('as-source')
  const L = Object.fromEntries(LAYERS.map((k, i) => [k, layers[i]]))

  const box = document.createElement('div')
  box.className = 'agent-stack'
  box.setAttribute('aria-hidden', 'true')
  Object.assign(box.style, { left: params.left ?? '120px', top: params.top ?? '330px', width: `${W}px`, height: `${H}px` })

  const subCy = (i) => SUBS.rows[i] + SUBS.h / 2
  const fly = ({ title, label, lines }, i) => {
    const up = i >= 4
    const pos = up ? `bottom:${H - FLY.bottom}px` : `top:${FLY.top}px`
    const body = lines.map((l) => {
      const m = l.match(/^e\.g\.\s*(.*)$/s)
      return m ? `<p class="as-eg"><i>e.g.</i> ${m[1]}</p>` : `<p>${l}</p>`
    }).join('')
    return `<div class="as-fly ${up ? 'as-up' : 'as-down'}" style="left:${FLY.x}px;${pos};width:${FLY.w}px"><h4><b>${title}</b> ${label}</h4>${body}</div>`
  }
  const arrow = (x1, y1, x2, y2, cls) => `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#as-head)"/>`

  box.innerHTML = `
    <svg class="as-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
      <defs><marker id="as-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" class="as-head"/></marker></defs>
      <rect class="as-iface" x="${IFACE.x}" y="${IFACE.y}" width="${IFACE.w}" height="${IFACE.h}" rx="28" pathLength="1"/>
      ${arrow(cx, YOU.y + YOU.h, cx, AGENT.y - 4, 'as-wire as-you-wire')}
      ${SUBS.rows.map((_, i) => arrow(AGENT.x + AGENT.w, cy, SUBS.x - 6, subCy(i), 'as-wire as-fan')).join('')}
      ${arrow(LOOP.act, AGENT.y + AGENT.h, LOOP.act, ENV.y - 4, 'as-wire as-loop')}
      ${arrow(LOOP.observe, ENV.y, LOOP.observe, AGENT.y + AGENT.h + 4, 'as-wire as-loop')}
    </svg>
    <div class="as-label as-iface-label" style="left:${IFACE.x + 26}px;top:${IFACE.y + 20}px"><b>${L.interface.title}</b> ${L.interface.label}</div>
    ${TAGS.names.map((n, i) => `<div class="as-tag as-lit" style="left:${TAGS.x + i * 162}px;top:${TAGS.y}px">${n}</div>`).join('')}
    <div class="as-you as-lit" style="left:${YOU.x}px;top:${YOU.y}px;width:${YOU.w}px;height:${YOU.h}px"><b>${L.you.title}</b><span>${L.you.label}</span></div>
    <div class="as-agent as-lit" style="left:${AGENT.x}px;top:${AGENT.y}px;width:${AGENT.w}px;height:${AGENT.h}px">
      <div class="as-agent-label">${L.agent.title}</div>
      ${MINI.names.map((n, i) => `<div class="as-mini" style="left:${MINI.cols[Math.floor(i / 3)]}px;top:${MINI.rows[i % 3]}px;width:${MINI.w}px;height:${MINI.h}px">${n}</div>`).join('')}
      <div class="as-llm as-lit" style="left:${LLM.x}px;top:${LLM.y}px;width:${LLM.w}px;height:${LLM.h}px">
        <b>LLM</b><span>stateless</span><small class="as-io">tokens in → out</small><small class="as-think">thinking…</small>
      </div>
    </div>
    ${SUBS.rows.map((y) => `<div class="as-sub as-lit" style="left:${SUBS.x}px;top:${y}px;width:${SUBS.w}px;height:${SUBS.h}px"><i>LLM</i><b>subagent</b><span>fresh context</span></div>`).join('')}
    <div class="as-fan-label as-task" style="left:${(AGENT.x + AGENT.w + SUBS.x) / 2}px;top:${cy + 22}px">task →</div>
    <div class="as-fan-label as-summary" style="left:${(AGENT.x + AGENT.w + SUBS.x) / 2}px;top:${cy + 52}px">← summary</div>
    <div class="as-env as-lit" style="left:${ENV.x}px;top:${ENV.y}px;width:${ENV.w}px;height:${ENV.h}px">
      <b>${L.environment.title}</b><span>${L.environment.label}</span>${ENV.items.map((n) => `<code>${n}</code>`).join('')}
    </div>
    <div class="as-loop-label" style="right:${W - LOOP.act + 18}px;top:${(IFACE.y + IFACE.h + ENV.y) / 2 - 10}px">act</div>
    <div class="as-loop-label" style="left:${LOOP.observe + 12}px;top:${(IFACE.y + IFACE.h + ENV.y) / 2 - 10}px">observe</div>
    <div class="as-dot" style="left:${LOOP.act}px;top:${AGENT.y + AGENT.h}px"></div>
    ${layers.map(fly).join('')}
    <div class="as-stamp">= Claude Code · Vibe</div>`
  slide.querySelector('.frame').append(box)

  const $ = (s) => box.querySelector(s)
  const $$ = (s) => [...box.querySelectorAll(s)]
  const agent = $('.as-agent')
  const llm = $('.as-llm')
  const flyEls = $$('.as-fly')
  const lit = [[$('.as-you')], $$('.as-tag'), [agent], [llm], $$('.as-sub'), [$('.as-env')]]
  gsap.set($('.as-stamp'), { left: FLY.x + FLY.w / 2, top: (SUBS.rows[2] + SUBS.h + ENV.y) / 2 + 14, xPercent: -50, yPercent: -50 })

  const tl = gsap.timeline()
  const at = t(params.at, t('1b'))
  const late = { immediateRender: false }

  // Entrance: the agent from the last slide, big in the middle, zooms out into its place.
  tl.fromTo(agent, { autoAlpha: 0, x: W / 2 - cx, y: H / 2 - cy, scale: 2.1 }, { autoAlpha: 1, x: W / 2 - cx, y: H / 2 - cy, scale: 2.1, duration: t('0.5b') }, at)
  tl.to(agent, { x: 0, y: 0, scale: 1, duration: t('1.5b'), ease: 'power3.inOut' }, at + t('1b'))

  const pop = (els, label, from = {}) =>
    tl.fromTo(els, { autoAlpha: 0, scale: 0.6, ...from }, { autoAlpha: 1, scale: 1, x: 0, y: 0, duration: t('0.5b'), stagger: t('0.25b'), ease: 'back.out(1.8)' }, label)
  const fade = (els, label, d = '0.5b') => tl.fromTo(els, { autoAlpha: 0 }, { autoAlpha: 1, duration: t(d) }, label)

  const layerTweens = [
    // you: drops in from above, a prompt arrow into the agent
    (s) => {
      pop($('.as-you'), s, { y: -40 })
      fade($('.as-you-wire'), `${s}+=${t('0.5b')}`)
    },
    // interface: draws itself around the agent, the UI tags pop in along its top
    (s) => {
      tl.fromTo($('.as-iface'), { strokeDashoffset: 1, autoAlpha: 1 }, { strokeDashoffset: 0, autoAlpha: 1, duration: t('1.5b'), ease: 'power2.inOut' }, s)
      fade($('.as-iface-label'), `${s}+=${t('0.5b')}`)
      pop($$('.as-tag'), `${s}+=${t('1b')}`, { y: -10 })
    },
    // agent: the six jobs from the last slide light up one by one
    (s) => {
      tl.fromTo($$('.as-mini'), { '--as-mini': 0 }, { '--as-mini': 1, duration: t('0.25b'), stagger: t('0.25b'), yoyo: true, repeat: 1 }, `${s}+=${t('0.25b')}`)
    },
    // model: pulses, "tokens in → out" turns into "thinking…", which blinks, then back
    (s) => {
      tl.fromTo(llm, { scale: 1 }, { scale: 1.06, duration: t('0.25b'), yoyo: true, repeat: 1, ease: 'power1.inOut' }, s)
      tl.fromTo($('.as-io'), { autoAlpha: 1 }, { autoAlpha: 0, duration: t('0.25b') }, `${s}+=${t('0.25b')}`)
      tl.fromTo($('.as-think'), { autoAlpha: 0 }, { autoAlpha: 1, duration: t('0.25b') }, `${s}+=${t('0.5b')}`)
      tl.fromTo($('.as-think'), { autoAlpha: 1 }, { autoAlpha: 0.25, duration: t('0.5b'), yoyo: true, repeat: 3, ...late }, `${s}+=${t('0.75b')}`)
      tl.fromTo($('.as-think'), { autoAlpha: 1 }, { autoAlpha: 0, duration: t('0.25b'), ...late }, `${s}+=${t('3b')}`)
      tl.fromTo($('.as-io'), { autoAlpha: 0 }, { autoAlpha: 1, duration: t('0.25b'), ...late }, `${s}+=${t('3.25b')}`)
    },
    // subagents: clones of the agent fly out to the right; task → / ← summary
    (s) => {
      $$('.as-sub').forEach((sub, i) => {
        const dx = cx - (SUBS.x + SUBS.w / 2)
        const dy = cy - subCy(i)
        tl.fromTo(sub, { autoAlpha: 0, x: dx, y: dy, scale: 0.3 }, { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: t('0.75b'), ease: 'back.out(1.4)' }, `${s}+=${t(i * 0.25)}`)
      })
      fade($$('.as-fan'), `${s}+=${t('0.75b')}`)
      fade($('.as-task'), `${s}+=${t('1b')}`)
      fade($('.as-summary'), `${s}+=${t('1.5b')}`)
    },
    // environment: the machine rises in underneath; act ▼ / ▲ observe — a dot runs the loop twice
    (s) => {
      pop($('.as-env'), s, { y: 40, scale: 0.95 })
      pop($$('.as-env code'), `${s}+=${t('0.5b')}`, { y: 10 })
      fade($$('.as-loop'), `${s}+=${t('1b')}`)
      fade($$('.as-loop-label'), `${s}+=${t('1.25b')}`)
      const dot = $('.as-dot')
      const top = AGENT.y + AGENT.h
      const run = gsap.timeline({ repeat: 1 })
      run.fromTo(dot, { left: LOOP.act, top }, { top: ENV.y, duration: t('0.5b'), ease: 'none' })
        .to(dot, { left: LOOP.observe, duration: t('0.25b'), ease: 'none' })
        .to(dot, { top, duration: t('0.5b'), ease: 'none' })
        .to(dot, { left: LOOP.act, duration: t('0.25b'), ease: 'none' })
      tl.fromTo(dot, { autoAlpha: 0 }, { autoAlpha: 1, duration: t('0.125b') }, `${s}+=${t('1.5b')}`)
      tl.add(run, `${s}+=${t('1.5b')}`)
      tl.fromTo(dot, { autoAlpha: 1 }, { autoAlpha: 0, duration: t('0.25b'), ...late }, `${s}+=${t('4b')}`)
    },
  ]

  // One click per layer: its parts appear, it gets an accent ring and its flyout unfolds;
  // the previous flyout folds away and the previous ring fades.
  const fold = (i, label) => {
    tl.fromTo(flyEls[i], { autoAlpha: 1, scale: 1 }, { autoAlpha: 0, scale: 0.9, duration: t('0.25b'), ease: 'power2.in', ...late }, label)
    tl.fromTo(lit[i], { '--as-lit': 1 }, { '--as-lit': 0, duration: t('0.5b'), ...late }, label)
  }
  layerTweens.forEach((tween, i) => {
    const label = `step${i + 1}`
    tl.addLabel(label)
    if (i > 0) fold(i - 1, label)
    tween(label)
    tl.fromTo(lit[i], { '--as-lit': 0 }, { '--as-lit': 1, duration: t('0.25b'), ...late }, `${label}+=${t('0.25b')}`)
    tl.fromTo(flyEls[i], { autoAlpha: 0, scale: 0.85 }, { autoAlpha: 1, scale: 1, duration: t('0.5b'), ease: 'back.out(2)' }, `${label}+=${t('0.5b')}`)
    tl.fromTo(flyEls[i].children, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: t('0.25b'), stagger: t('0.5b') }, `${label}+=${t('0.75b')}`)
  })

  // Last click: the last flyout folds away, every layer flashes once, the stamp lands.
  const last = `step${LAYERS.length + 1}`
  tl.addLabel(last)
  fold(LAYERS.length - 1, last)
  tl.fromTo(lit.flat(), { '--as-lit': 0 }, { '--as-lit': 1, duration: t('0.25b'), stagger: t('0.06b'), yoyo: true, repeat: 1, ...late }, `${last}+=${t('0.25b')}`)
  tl.fromTo($('.as-stamp'), { autoAlpha: 0, scale: 2.2, rotate: -8 }, { autoAlpha: 1, scale: 1, rotate: -3, duration: t('0.25b'), ease: 'expo.in' }, `${last}+=${t('1.5b')}`)
  tl.fromTo(box, { x: 0 }, { x: 3, duration: 0.04, yoyo: true, repeat: 3, ease: 'none', ...late }, `${last}+=${t('1.75b')}`)

  return fromTimeline(tl, {
    onDestroy() {
      box.remove()
      el.classList.remove('as-source')
    },
  })
}
