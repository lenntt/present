// Elements rise into place one after another (charts, cards, list items); credits follow quietly.
// params: at (default 0.5b), stagger (default 1b), y (px, default 60).
import { gsap, fromTimeline } from '@present/engine/effect'

export default function riseIn(el, params, { t, index }) {
  const at = t(params.at, t('0.5b')) + index * t(params.stagger, t('1b'))
  const credit = el.querySelector('.credit')
  const tl = gsap.timeline()
  // fromTo, not from: inside a `. . .` fragment the element is still hidden (opacity 0) when this runs
  tl.fromTo(el, { opacity: 0, y: params.y ?? 60 }, { opacity: 1, y: 0, duration: t('1b'), ease: 'power3.out' }, at)
  if (credit) tl.fromTo(credit, { opacity: 0 }, { opacity: 1, duration: t('1b') }, at + t('1b'))
  return fromTimeline(tl)
}
