// Inception: a small terminal window pops in showing this very slide — which shows the window, which shows the
// slide… — and it zooms in endlessly (a Droste loop), because we're about to use an agent to build a game that
// teaches agentic coding. On a click (or, with onEntrance: true, `at` after the slide appears).
// params: left / top (CSS px numbers of the window's screen area in the frame, default 1380 / 620), width (px, default 420),
// title (window title, default "vibe — ~/game"), depth (nested copies, default 4), period (beats per zoom loop, default 8),
// onEntrance, at (default 1b).
// full: true — a gag instead of a window: the window pops up over the whole slide, the slide zooms out through
// itself `cycles` times (default 2) and back in, and the window shrinks away; nothing stays on top of the text.
import { gsap, fromTimeline } from '@present/engine/effect'
import './droste.css'

export const steps = (params) => (params.onEntrance ? 0 : 1)

const SW = 1920
const SH = 1080
const BAR = 34

export default function droste(el, params, { t, slide, reduced }) {
  const x = params.left ?? 1380
  const y = params.top ?? 620
  const w = params.width ?? 420
  const r = w / SW
  const h = SH * r
  const title = params.title ?? 'vibe — ~/game'
  const frame = slide.querySelector('.frame')

  // A clean copy of the slide as it reads when finished: heading text restored, no overlays from other effects.
  const heading = frame.querySelector('.slide-head h2, .slide-head h1')
  const headingText = heading?.textContent
  const snapshot = () => {
    const copy = frame.cloneNode(true)
    copy.querySelectorAll('[aria-hidden="true"], .droste').forEach((n) => n.remove())
    // drop only what other effects animate (their entrances may still be at the start), keep layout styles
    copy.querySelectorAll('[style]').forEach((n) => ['opacity', 'visibility', 'transform', 'translate', 'rotate', 'scale'].forEach((k) => n.style.removeProperty(k)))
    copy.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'))
    const hd = copy.querySelector('.slide-head h2, .slide-head h1')
    if (hd && headingText) hd.textContent = headingText
    copy.classList.add('dr-copy')
    return copy
  }
  const chrome = () => `<div class="dr-bar"><i></i><i></i><i></i><span>${title}</span></div>`

  // level(n): a full-size slide with, at the window's spot, the window holding level(n - 1).
  const level = (n) => {
    const lv = document.createElement('div')
    lv.className = 'dr-level'
    lv.append(snapshot())
    if (n > 0) {
      const win = document.createElement('div')
      win.className = 'dr-win dr-nested'
      Object.assign(win.style, { left: `${x - 2}px`, top: `${y - BAR - 2}px`, width: `${w + 4}px` })
      win.innerHTML = `${chrome()}<div class="dr-view" style="height:${h}px"></div>`
      const inner = level(n - 1)
      Object.assign(inner.style, { transform: `scale(${r})`, transformOrigin: '0 0' })
      win.lastChild.append(inner)
      lv.append(win)
    }
    return lv
  }

  const win = document.createElement('div')
  win.className = 'droste dr-win'
  win.setAttribute('aria-hidden', 'true')
  Object.assign(win.style, { left: `${x - 2}px`, top: `${y - BAR - 2}px`, width: `${w + 4}px` })
  win.innerHTML = `${chrome()}<div class="dr-view" style="height:${h}px"><div class="dr-fit"><div class="dr-zoom"></div></div></div>`
  const fit = win.querySelector('.dr-fit')
  const zoom = win.querySelector('.dr-zoom')
  Object.assign(fit.style, { transform: `scale(${r})`, transformOrigin: '0 0' })
  // The zoom's fixed point: where the nested window maps onto itself, so scaling by 1/r there loops seamlessly.
  const fx = x / (1 - r)
  const fy = y / (1 - r)
  zoom.style.transformOrigin = `${fx}px ${fy}px`
  zoom.append(level(params.depth ?? 4))
  frame.append(win)

  if (params.full) return fullGag()

  let loop
  if (!reduced) loop = gsap.fromTo(zoom, { scale: 1 }, { scale: 1 / r, duration: t(params.period ?? '8b'), ease: 'none', repeat: -1 })

  function fullGag() {
    // The zoom layer covers the whole slide: at scale 1/r the nested window fills it, so the slide-with-window shows.
    const cover = document.createElement('div')
    cover.className = 'droste-full'
    cover.setAttribute('aria-hidden', 'true')
    cover.innerHTML = '<div class="dr-zoom"></div>'
    const z = cover.firstChild
    z.style.transformOrigin = `${fx}px ${fy}px`
    z.append(level(params.depth ?? 4))
    win.remove()
    frame.append(cover)
    const nested = z.querySelector('.dr-level > .dr-win')
    const cycles = params.cycles ?? 2
    const tl = gsap.timeline()
    if (params.onEntrance) tl.addLabel('step1', t(params.at, t('1b')))
    else tl.addLabel('step1')
    tl.fromTo(cover, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 'step1')
    tl.fromTo(z, { scale: 1 }, { scale: 1, duration: 0.01 }, 'step1')
    tl.fromTo(nested, { autoAlpha: 0, scale: 0.4, rotate: -6 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: t('0.75b'), ease: 'back.out(1.8)', transformOrigin: '50% 100%' }, 'step1')
    // zoom out: scale 1/r → 1 shows one level more; jump back to 1/r (looks identical) and go again
    let at = tl.labels.step1 + t('1.25b')
    for (let i = 0; i < cycles; i++) {
      tl.set(z, { scale: 1 / r }, at)
      tl.to(z, { scale: 1, duration: t('2b'), ease: i === 0 ? 'power2.in' : 'none' }, at)
      at += t('2b')
    }
    at += t('1b')
    for (let i = 0; i < cycles; i++) {
      tl.to(z, { scale: 1 / r, duration: t('2b'), ease: i === cycles - 1 ? 'power2.out' : 'none' }, at)
      at += t('2b')
      if (i < cycles - 1) tl.set(z, { scale: 1 }, at)
    }
    tl.set(z, { scale: 1 }, at + t('0.5b'))
    tl.to(nested, { autoAlpha: 0, scale: 0.4, rotate: 6, duration: t('0.5b'), ease: 'back.in(1.8)' }, at + t('0.5b'))
    tl.to(cover, { autoAlpha: 0, duration: 0.01 }, at + t('1b'))
    return fromTimeline(tl, { onDestroy: () => cover.remove() })
  }

  const tl = gsap.timeline()
  if (params.onEntrance) tl.addLabel('step1', t(params.at, t('1b')))
  else tl.addLabel('step1')
  tl.fromTo(win, { autoAlpha: 0, scale: 0.4, rotate: -6 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: t('0.75b'), ease: 'back.out(1.8)', transformOrigin: '50% 100%' }, 'step1')

  return fromTimeline(tl, {
    onDestroy() {
      loop?.kill()
      win.remove()
    },
  })
}
