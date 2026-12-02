// The session countdown as a compact clock in the top-right corner, level with the heading, so a full slide
// (e.g. workshop instructions) keeps its room and the clock stays in sight. It slides in `at` (default 1b) after the slide appears.
// Target: `.component.countdown`. params: at, size (px of the digits, default 96), right / top (CSS, default 120px / 70px).
import { gsap, fromTimeline } from '@present/engine/effect'
import './countdown-corner.css'

export default function countdownCorner(el, params, { t, slide }) {
  const frame = slide.querySelector('.frame')
  const home = { parent: el.parentNode, next: el.nextSibling }
  frame.append(el)
  el.classList.add('cd-corner')
  Object.assign(el.style, { right: params.right ?? '120px', top: params.top ?? '70px', '--cdc-size': `${params.size ?? 96}px` })

  const tl = gsap.timeline()
  tl.fromTo(el, { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: t('0.5b'), ease: 'back.out(2)' }, t(params.at, t('1b')))
  return fromTimeline(tl, {
    onDestroy() {
      el.classList.remove('cd-corner')
      for (const p of ['right', 'top', '--cdc-size']) el.style.removeProperty(p)
      home.parent.insertBefore(el, home.next)
    },
  })
}
