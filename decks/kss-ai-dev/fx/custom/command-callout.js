// A command in running text gets a callout on the next click: the command (e.g. "/plan") is marked with a
// highlighter sweep and lights up, and a small card pops in beside it explaining what it does, one line per half beat.
// Target: the element whose text contains the command. params: command (default "/plan"; a list = the first one found),
// title (default: the command as found),
// lines (list), left / top (CSS, card position in the frame, default 800px / 600px), width (px, default 640),
// row (true = title and lines side by side in one strip), all (true = mark every occurrence of every listed command,
// e.g. a built-in and a skill together), onEntrance (true = `at` after the slide appears instead of a click), at (default 1b).
import { gsap, fromTimeline } from '@present/engine/effect'
import './command-callout.css'

export const steps = (params) => (params.onEntrance ? 0 : 1)

function wrapText(root, text, skip = []) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (skip.some((s) => s.contains(node)) || node.parentElement.closest('a')) continue   // not inside links (URLs)
    const i = node.data.indexOf(text)
    if (i < 0) continue
    const hit = node.splitText(i)
    hit.splitText(text.length)
    const span = document.createElement('span')
    span.className = 'cc-cmd'
    hit.replaceWith(span)
    span.append(hit)
    return span
  }
  return null
}

export default function commandCallout(el, params, { t, slide }) {
  const commands = [].concat(params.command ?? '/plan')
  const marks = []
  let command
  if (params.all) {
    for (const c of commands) for (let m; (m = wrapText(el, c, marks)); ) { marks.push(m); command ??= c }
  } else {
    for (command of commands) {
      const m = wrapText(el, command)
      if (m) { marks.push(m); break }
    }
  }
  if (!marks.length) throw new Error(`command-callout: none of ${commands.join(', ')} found in target`)

  const card = document.createElement('div')
  card.className = `command-callout${params.row ? ' cc-row' : ''}`
  card.setAttribute('aria-hidden', 'true')
  Object.assign(card.style, { left: params.left ?? '800px', top: params.top ?? '600px', width: typeof params.width === "string" ? params.width : `${params.width ?? 640}px` })
  card.innerHTML = `<b>${params.title ?? command}</b><ul>${(params.lines ?? []).map((l) => `<li>${l}</li>`).join('')}</ul>`
  slide.querySelector('.frame').append(card)

  const tl = gsap.timeline()
  if (params.onEntrance) tl.addLabel('step1', t(params.at, t('1b')))
  else tl.addLabel('step1')
  tl.fromTo(marks, { '--cc-mark': 0 }, { '--cc-mark': 1, duration: t('0.5b'), ease: 'power2.out', stagger: t('0.25b') }, 'step1')
  tl.fromTo(card, { autoAlpha: 0, y: 24, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: t('0.5b'), ease: 'back.out(2)' }, `step1+=${t('0.5b')}`)
  tl.fromTo(card.querySelectorAll('li'), { autoAlpha: 0, x: -12 }, { autoAlpha: 1, x: 0, duration: t('0.25b'), stagger: t('0.5b') }, `step1+=${t('1b')}`)

  return fromTimeline(tl, {
    onDestroy() {
      card.remove()
      for (const m of marks) {
        const parent = m.parentNode
        m.replaceWith(...m.childNodes)
        parent?.normalize()
      }
    },
  })
}
