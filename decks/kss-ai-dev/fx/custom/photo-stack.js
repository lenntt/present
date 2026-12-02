// Pictures laid out as a pile of photos: each one placed freely (bigger than the media column allows), slightly
// rotated, overlapping, with a soft shadow. A later picture drops onto the pile (typically in a `. . .` fragment,
// so it lands on that click); the first can simply rise in. Target: the figure.
// params: left / top (px in the 1920×1080 frame) — or x / y (px relative to its column) —, width (px),
// rotate (deg, default 3), enter (drop | rise, default drop), at (default 0.25b).
import { gsap, fromTimeline } from '@present/engine/effect'
import './photo-stack.css'

export default function photoStack(el, params, { t, slide }) {
  const col = el.parentElement
  const prev = { col: col.style.position, el: el.getAttribute('style') }
  col.style.position = 'relative'
  let x = params.x ?? 0
  let y = params.y ?? 0
  if (params.left != null || params.top != null) {
    // frame coordinates → column coordinates (the deck is scaled, so divide by the rendered scale)
    const frame = slide.querySelector('.frame')
    const fr = frame.getBoundingClientRect()
    const cr = col.getBoundingClientRect()
    const scale = fr.width / frame.offsetWidth || 1
    x = (params.left ?? 0) - (cr.left - fr.left) / scale
    y = (params.top ?? 0) - (cr.top - fr.top) / scale
  }
  el.classList.add('photo-stack')
  Object.assign(el.style, { left: `${x}px`, top: `${y}px`, width: `${params.width ?? 600}px` })
  const r = params.rotate ?? 3

  const tl = gsap.timeline()
  const at = t(params.at, t('0.25b'))
  if (params.enter === 'rise') {
    tl.fromTo(el, { opacity: 0, y: 60, rotate: r }, { opacity: 1, y: 0, rotate: r, duration: t('1b'), ease: 'power3.out' }, at)
  } else {
    tl.fromTo(el, { opacity: 0, y: -50, rotate: r + 9, scale: 1.12 }, { opacity: 1, y: 0, rotate: r, scale: 1, duration: t('0.75b'), ease: 'back.out(1.6)' }, at)
  }
  return fromTimeline(tl, {
    onDestroy() {
      el.classList.remove('photo-stack')
      if (prev.el == null) el.removeAttribute('style')
      else el.setAttribute('style', prev.el)
      col.style.position = prev.col
    },
  })
}
