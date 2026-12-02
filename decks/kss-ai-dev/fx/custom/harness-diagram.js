// LLM + harness = agent, drawn out. Entrance: the bare model box — stateless, tokens in → tokens out.
// Click 1: the harness draws itself around it. Then one click per responsibility: a compact block pops out of the
// model to its place in the harness, and a temporary flyout beside it explains it with a small example; the flyout
// folds away on the next click. Last click: "= Agent" stamps onto the harness.
// Target: the list in content.md, one item per block (max 6: left column top → bottom, then right column):
//   - **context**: history, AGENTS.md        ← block title + short label
//     - all the model sees, re-sent every call   ← flyout lines; a line starting with "e.g." is the example
//     - e.g. AGENTS.md: "use pnpm, not npm"
// The list is hidden visually (kept for screen readers and the reading view).
// params: at (default 1b), left / top (CSS, default 120px / 300px), count (list items, default 6).
import { gsap, fromTimeline } from '@present/engine/effect'
import './harness-diagram.css'

export const steps = (params) => 2 + (params.count ?? 6)

const W = 1680
const H = 620
const LLM = { x: 640, y: 190, w: 400, h: 220 }
const HARNESS = { x: 180, y: 20, w: 1320, h: 560 }
const CHIP = { w: 340, h: 64, rows: [90, 270, 450], cols: [220, 1120] }
const FLY = { w: 410, gap: 10 }

// `- **title**: label` + nested `- line` items → { title, label, lines }
function readList(list) {
  return [...list.children].slice(0, 6).map((li) => {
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

export default function harnessDiagram(el, params, { t, slide }) {
  const chips = readList(el)
  if (chips.length !== (params.count ?? 6)) throw new Error(`harness-diagram: the list has ${chips.length} items; set params.count to match`)
  el.classList.add('hd-source')

  const box = document.createElement('div')
  box.className = 'harness-diagram'
  box.setAttribute('aria-hidden', 'true')
  Object.assign(box.style, { left: params.left ?? '120px', top: params.top ?? '300px', width: `${W}px`, height: `${H}px` })

  const chipPos = (i) => ({ x: CHIP.cols[Math.floor(i / 3)], y: CHIP.rows[i % 3], left: i < 3, row: i % 3 })
  const wires = chips.map((_, i) => {
    const { x, y, left } = chipPos(i)
    const cy = y + CHIP.h / 2
    const ty = LLM.y + 40 + (i % 3) * ((LLM.h - 80) / 2)
    return left
      ? `<line class="hd-wire" x1="${x + CHIP.w}" y1="${cy}" x2="${LLM.x}" y2="${ty}"/>`
      : `<line class="hd-wire" x1="${x}" y1="${cy}" x2="${LLM.x + LLM.w}" y2="${ty}"/>`
  }).join('')

  // Flyout: below the block (above it for the bottom row), aligned to the block's outer edge, clear of the model.
  const flyout = ({ lines }, i) => {
    const { x, y, left, row } = chipPos(i)
    const fx = left ? x : x + CHIP.w - FLY.w
    const pos = row === 2 ? `bottom:${H - y + FLY.gap}px` : `top:${y + CHIP.h + FLY.gap}px`
    const body = lines.map((l) => {
      const m = l.match(/^e\.g\.\s*(.*)$/s)
      return m ? `<p class="hd-eg"><i>e.g.</i> ${m[1]}</p>` : `<p>${l}</p>`
    }).join('')
    return `<div class="hd-fly ${row === 2 ? 'hd-up' : 'hd-down'} ${left ? 'hd-l' : 'hd-r'}" style="left:${fx}px;${pos};width:${FLY.w}px">${body}</div>`
  }

  box.innerHTML = `
    <svg class="hd-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
      <rect class="hd-harness" x="${HARNESS.x}" y="${HARNESS.y}" width="${HARNESS.w}" height="${HARNESS.h}" rx="28" pathLength="1"/>
      ${wires}
    </svg>
    <div class="hd-llm-text" style="left:${LLM.x}px;top:${LLM.y}px;width:${LLM.w}px;height:${LLM.h}px">
      <b>LLM</b><span>the model · stateless</span><small>tokens in → tokens out</small>
    </div>
    <div class="hd-label" style="left:${HARNESS.x + 28}px;top:${HARNESS.y + 14}px">harness</div>
    ${chips.map(({ title, label }, i) => {
      const { x, y } = chipPos(i)
      return `<div class="hd-chip" style="left:${x}px;top:${y}px;width:${CHIP.w}px;height:${CHIP.h}px"><b>${title}</b><span>${label}</span></div>`
    }).join('')}
    ${chips.map(flyout).join('')}
    <div class="hd-agent">= Agent</div>`
  slide.querySelector('.frame').append(box)

  const $ = (s) => box.querySelector(s)
  const $$ = (s) => [...box.querySelectorAll(s)]
  const llm = $('.hd-llm-text')
  gsap.set($('.hd-agent'), { left: LLM.x + LLM.w / 2, xPercent: -50, yPercent: -50, top: HARNESS.y + HARNESS.h })

  const tl = gsap.timeline()
  const at = t(params.at, t('1b'))

  // Entrance: the bare model.
  tl.fromTo(llm, { autoAlpha: 0, scale: 0.85 }, { autoAlpha: 1, scale: 1, duration: t('0.5b'), ease: 'back.out(2)' }, at)

  // Click 1: the harness draws itself around the model.
  tl.addLabel('step1')
  tl.fromTo($('.hd-harness'), { strokeDashoffset: 1, autoAlpha: 1 }, { strokeDashoffset: 0, autoAlpha: 1, duration: t('1.5b'), ease: 'power2.inOut' }, 'step1')
  tl.fromTo($('.hd-label'), { autoAlpha: 0, x: -12 }, { autoAlpha: 1, x: 0, duration: t('0.5b'), ease: 'back.out(2)' }, `step1+=${t('0.5b')}`)

  // One click per responsibility: the block pops out of the model, its wire appears, its flyout unfolds;
  // the previous flyout folds away and the previous block dims back.
  const chipEls = $$('.hd-chip')
  const wireEls = $$('.hd-wire')
  const flyEls = $$('.hd-fly')
  const fold = (i, label) => {
    // immediateRender: false — these start later; their from-state must not show before then
    tl.fromTo(flyEls[i], { autoAlpha: 1, scale: 1 }, { autoAlpha: 0, scale: 0.9, duration: t('0.25b'), ease: 'power2.in', immediateRender: false }, label)
    tl.fromTo(chipEls[i], { '--hd-lit': 1 }, { '--hd-lit': 0, duration: t('0.5b'), immediateRender: false }, label)
  }
  chipEls.forEach((chip, i) => {
    const label = `step${i + 2}`
    tl.addLabel(label)
    if (i > 0) fold(i - 1, label)
    const { x, y } = chipPos(i)
    const dx = LLM.x + LLM.w / 2 - (x + CHIP.w / 2)
    const dy = LLM.y + LLM.h / 2 - (y + CHIP.h / 2)
    tl.fromTo(llm, { scale: 1 }, { scale: 1.03, duration: t('0.125b'), yoyo: true, repeat: 1, ease: 'power1.inOut' }, label)
    tl.fromTo(chip, { autoAlpha: 0, x: dx, y: dy, scale: 0.3, '--hd-lit': 1 }, { autoAlpha: 1, x: 0, y: 0, scale: 1, '--hd-lit': 1, duration: t('0.75b'), ease: 'back.out(1.4)' }, label)
    tl.fromTo(wireEls[i], { autoAlpha: 0 }, { autoAlpha: 1, duration: t('0.25b') }, `${label}+=${t('0.5b')}`)
    tl.fromTo(flyEls[i], { autoAlpha: 0, scale: 0.85 }, { autoAlpha: 1, scale: 1, duration: t('0.5b'), ease: 'back.out(2)' }, `${label}+=${t('0.75b')}`)
    tl.fromTo(flyEls[i].children, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: t('0.25b'), stagger: t('0.5b') }, `${label}+=${t('1b')}`)
  })

  // Last click: the last flyout folds away; together that's an agent.
  const last = `step${chipEls.length + 2}`
  tl.addLabel(last)
  fold(chipEls.length - 1, last)
  tl.fromTo(chipEls, { '--hd-lit': 0 }, { '--hd-lit': 1, duration: t('0.25b'), stagger: t('0.125b'), immediateRender: false }, `${last}+=${t('0.25b')}`)
  tl.fromTo($('.hd-agent'), { autoAlpha: 0, scale: 2.2, rotate: -8 }, { autoAlpha: 1, scale: 1, rotate: -3, duration: t('0.25b'), ease: 'expo.in' }, `${last}+=${t('1.25b')}`)
  tl.fromTo(box, { x: 0 }, { x: 3, duration: 0.04, yoyo: true, repeat: 3, ease: 'none', immediateRender: false }, `${last}+=${t('1.5b')}`)

  return fromTimeline(tl, {
    onDestroy() {
      box.remove()
      el.classList.remove('hd-source')
    },
  })
}
