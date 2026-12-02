// A code block shown as the skill file it is: a window bar with the file name, the lines scanning in one by one.
// Click: the command that calls it (e.g. `/grill-me` in a "usage" line elsewhere on the slide) lights up and the
// file glows — calling the command loads exactly this file into the agent's context.
// Target: the `pre`. params: title (window title, default "SKILL.md"), command (text to light up, default first
// "/word" found in the slide body outside the pre), at (default 0.5b), stagger (beats per line, default 0.15b).
import { gsap, fromTimeline } from '@present/engine/effect'
import './skill-file.css'

export const steps = 1

function wrapFirst(root, text, skip) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (skip.contains(node)) continue
    const i = text ? node.data.indexOf(text) : node.data.search(/\/[\w-]+/)
    if (i < 0) continue
    const len = text ? text.length : node.data.slice(i).match(/^\/[\w-]+/)[0].length
    const hit = node.splitText(i)
    hit.splitText(len)
    const span = document.createElement('span')
    span.className = 'sf-cmd'
    hit.replaceWith(span)
    span.append(hit)
    return span
  }
  return null
}

export default function skillFile(el, params, { t, slide }) {
  const code = el.querySelector('code') ?? el
  const original = code.innerHTML
  const lines = code.textContent.replace(/\n$/, '').split('\n')
  code.innerHTML = lines.map((l) => `<span class="sf-line">${l.replace(/[&<]/g, (c) => (c === '&' ? '&amp;' : '&lt;')) || ' '}</span>`).join('\n')

  const win = document.createElement('div')
  win.className = 'skill-file'
  el.replaceWith(win)
  const bar = document.createElement('div')
  bar.className = 'sf-bar'
  bar.setAttribute('aria-hidden', 'true')
  bar.innerHTML = `<i></i><i></i><i></i><span>${params.title ?? 'SKILL.md'}</span>`
  win.append(bar, el)

  const body = slide.querySelector('.slide-body') ?? slide
  const cmd = wrapFirst(body, params.command, win)

  const tl = gsap.timeline()
  const at = t(params.at, t('0.5b'))
  tl.fromTo(win, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: t('0.75b'), ease: 'power3.out' }, at)
  tl.fromTo(code.querySelectorAll('.sf-line'), { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: t('0.25b'), stagger: t(params.stagger, t('0.15b')) }, at + t('0.5b'))
  tl.addLabel('step1')
  if (cmd) tl.fromTo(cmd, { '--sf-mark': 0 }, { '--sf-mark': 1, duration: t('0.5b'), ease: 'power2.out' }, 'step1')
  tl.fromTo(win, { '--sf-glow': 0 }, { '--sf-glow': 1, duration: t('0.5b'), ease: 'power2.out' }, `step1+=${t('0.5b')}`)
  tl.fromTo(win, { scale: 1 }, { scale: 1.015, duration: t('0.25b'), yoyo: true, repeat: 1, ease: 'sine.inOut' }, `step1+=${t('0.5b')}`)

  return fromTimeline(tl, {
    onDestroy() {
      if (cmd) {
        const parent = cmd.parentNode
        cmd.replaceWith(...cmd.childNodes)
        parent?.normalize()
      }
      win.replaceWith(el)
      code.innerHTML = original
    },
  })
}
