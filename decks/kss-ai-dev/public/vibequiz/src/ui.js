import content, { getTrack } from './content/index.js';
import * as E from './engine.js';

const SAVE_PREFIX = 'agentic101-save-v1:';

let track = null;   // current track object
let engine = null;  // null => home screen
let vizStep = 0;
let lastNodeId = null;
let budgetSel = new Set();

const saveKey = (t) => SAVE_PREFIX + t.id;

function readSave(t) {
  try {
    const s = localStorage.getItem(saveKey(t));
    if (s) return E.hydrate(t, s);
  } catch { /* storage unavailable */ }
  return null;
}

function save() {
  if (!engine || !track) return;
  try { localStorage.setItem(saveKey(track), E.serialize(engine)); } catch { /* ignore */ }
}

function startTrack(id) {
  track = getTrack(id);
  if (!track) return;
  engine = readSave(track) ?? E.createEngine(track);
  vizStep = 0;
  lastNodeId = null;
  budgetSel = new Set();
  save();
  renderAll();
}

function goHome() {
  save();
  engine = null;
  track = null;
  lastNodeId = null;
  renderAll();
}

// ---------- tiny inline markdown ----------
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function md(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

function fmt(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// ---------- viz components (step-through; step = current step index) ----------
function vizLoop(_node, step) {
  const nodes = [
    { label: 'PERCEIVE', x: 180, y: 46 },
    { label: 'REASON', x: 296, y: 160 },
    { label: 'ACT', x: 180, y: 274 },
    { label: 'OBSERVE', x: 64, y: 160 },
  ];
  const active = step <= 3 ? step : -1; // step 4 = whole loop pulses
  const links = [[0, 1], [1, 2], [2, 3], [3, 0]];
  const seg = (a, b) => {
    const A = nodes[a], B = nodes[b];
    const dx = B.x - A.x, dy = B.y - A.y;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const x1 = A.x + ux * 40, y1 = A.y + uy * 40;
    const x2 = B.x - ux * 44, y2 = B.y - uy * 44;
    const on = active === a || step === 4;
    return `<line class="viz-link ${on ? 'on' : ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#viz-arrow)" />`;
  };
  return `<svg class="viz-svg" viewBox="0 0 360 320">
    <defs><marker id="viz-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
      <path d="M0,0 L8,4 L0,8 z" class="viz-arrowhead" /></marker></defs>
    ${links.map(([a, b]) => seg(a, b)).join('')}
    ${nodes.map((n, i) => `<g class="viz-node ${i === active || step === 4 ? 'active' : ''}">
      <circle cx="${n.x}" cy="${n.y}" r="38" /><text x="${n.x}" y="${n.y + 4}" text-anchor="middle">${n.label}</text></g>`).join('')}
    <text x="180" y="156" text-anchor="middle" class="viz-center ${step === 4 ? 'active' : ''}">AGENT</text>
    <text x="180" y="172" text-anchor="middle" class="viz-center ${step === 4 ? 'active' : ''}">LOOP</text>
  </svg>`;
}

function vizContextBar(node, step) {
  const { capacity, items } = node.data;
  const shown = items.filter((i) => step >= i.step && (i.until === undefined || step <= i.until));
  const total = shown.reduce((s, i) => s + i.cost, 0);
  const over = total > capacity;
  const segs = shown.map((i) => {
    const w = Math.min(100, (i.cost / capacity) * 100);
    return `<div class="ctxseg ${i.bad ? 'bad' : i.good ? 'good' : ''}" style="width:${w}%" title="${esc(i.label)}: ${i.cost} tok">${esc(i.label)}</div>`;
  }).join('');
  return `<div class="ctxbar-wrap">
    <div class="ctxbar ${over ? 'over' : ''}">${segs}</div>
    <div class="ctxbar-label">${total.toLocaleString()} / ${capacity.toLocaleString()} tokens ${over ? '— OVERFLOW, signal buried' : ''}</div>
  </div>`;
}

function vizGate(_node, step) {
  const boxes = ['Agent decides', 'Tool call', 'GATE', 'World'];
  const active = Math.min(step, 3);
  const gateClosed = step <= 2;
  return `<div class="gate-row">
    ${boxes.map((b, i) => `<div class="gate-box ${i === active ? 'active' : ''} ${i === 2 ? (gateClosed ? 'closed' : 'open') : ''}">${b}</div>`).join('<div class="gate-arrow">→</div>')}
  </div>
  <div class="gate-arm-wrap"><div class="gate-arm ${gateClosed ? 'closed' : 'open'}"></div></div>
  <div class="gate-status">${step <= 1 ? 'call in flight' : step === 2 ? 'gate CLOSED — permission: ask' : step === 3 ? 'human approved — gate OPEN' : 'decision logged'}</div>`;
}

function vizPipeline(node, step) {
  const chips = node.data?.chips ?? ['/grill-me', 'plan', '/to-issues', 'execute'];
  return `<div class="pipe-row">
    ${chips.map((c, i) => `<div class="pipe-node ${i === step || step === 4 ? 'active' : ''}">${esc(c)}</div>`).join('<div class="gate-arrow">→</div>')}
  </div>`;
}

function vizSpectrum(node, step) {
  const levels = node.data.levels;
  const pos = Math.min(step, levels.length - 1);
  return `<div class="spec-wrap">
    <div class="spec-track">
      <div class="spec-fill" style="width:${(pos / (levels.length - 1)) * 100}%"></div>
      ${levels.map((l, i) => `<div class="spec-stop ${i === pos ? 'active' : ''}" style="left:${(i / (levels.length - 1)) * 100}%"><span class="spec-dot"></span></div>`).join('')}
      <div class="spec-marker" style="left:${(pos / (levels.length - 1)) * 100}%"></div>
    </div>
    <div class="spec-labels">${levels.map((l, i) => `<span class="${i === pos ? 'active' : ''}" style="left:${(i / (levels.length - 1)) * 100}%">${esc(l)}</span>`).join('')}</div>
  </div>`;
}

const VIZ = {
  loop: vizLoop,
  'context-bar': vizContextBar,
  gate: vizGate,
  pipeline: vizPipeline,
  spectrum: vizSpectrum,
};

// ---------- header + rail ----------
function renderChrome() {
  const t = document.getElementById('timer');
  const bar = document.getElementById('progress-bar');
  const rail = document.getElementById('rail');
  if (!engine) {
    t.textContent = '--:--';
    t.classList.remove('low');
    bar.style.width = '0%';
    rail.innerHTML = '';
    return;
  }
  const rem = E.remainingSeconds(engine);
  t.textContent = fmt(rem);
  t.classList.toggle('low', rem <= 300 && !engine.state.finished);
  bar.style.width = `${Math.round(E.progress01(engine) * 100)}%`;
  rail.innerHTML = engine.track.modules.map((m, i) => {
    const done = engine.state.finished || i < engine.state.moduleIndex;
    const cur = !engine.state.finished && i === engine.state.moduleIndex;
    return `<div class="rail-item ${done ? 'done' : ''} ${cur ? 'current' : ''}">
      <span class="num">${done ? '✓' : i + 1}</span>
      <span class="label">${esc(m.title)}</span>
      <span class="min">${m.estMin}m</span>
    </div>`;
  }).join('');
}

// ---------- home ----------
function renderHome() {
  return `<div class="home-wrap">
    <h1 class="home-title">agentic-101</h1>
    <p class="home-sub">Two 30-minute interactive tracks on agentic software engineering. Pick one — progress autosaves per track.</p>
    <div class="home-grid">
      ${content.tracks.map((t, i) => {
        const e = readSave(t);
        const pct = e ? Math.round(E.progress01(e) * 100) : 0;
        const score = e && e.state.finished ? E.scoreSession(e).overall : null;
        const meta = score !== null ? `done · score ${score}/100` : pct > 0 ? `${pct}% · resume` : 'not started';
        return `<button class="track-card" data-action="start" data-track="${t.id}">
          <span class="track-num">${i + 1}</span>
          <span class="track-title">${esc(t.title)}</span>
          <span class="track-sub">${esc(t.subtitle)}</span>
          <span class="track-meta">${t.sessionMinutes} min · ${t.modules.length} modules · ${meta}</span>
        </button>`;
      }).join('')}
    </div>
  </div>`;
}

// ---------- main ----------
function lastAnswerFor(node) {
  const last = engine.state.answers[engine.state.answers.length - 1];
  return last && last.nodeId === node.id ? last : null;
}

// Blocking "already answered" state. Single-question nodes block after one
// answer; multi-step nodes (sim/spectrum) only block once every step is done.
function pendingAnswer() {
  const node = E.currentNode(engine);
  if (!node) return null;
  if (node.type === 'sim' || node.type === 'spectrum') {
    const items = node.type === 'sim' ? node.steps : node.tasks;
    return engine.state.simStep >= items.length ? lastAnswerFor(node) : null;
  }
  if (['choice', 'quiz', 'budget'].includes(node.type)) return lastAnswerFor(node);
  return null;
}

function prevStepFeedback(kind) {
  if (engine.state.simStep <= 0) return null;
  const list = engine.state.answers.filter((a) => a.kind === kind);
  return list.length ? list[list.length - 1] : null;
}

function kicker() {
  if (engine.state.finished) return `<div class="kicker">${esc(track.title)}</div>`;
  const m = E.currentModule(engine);
  if (!m) return '';
  return `<div class="kicker">${esc(track.title)} · module ${engine.state.moduleIndex + 1}/${engine.track.modules.length} · ${esc(m.title)} · ~${m.estMin} min</div>`;
}

function renderInfo(node) {
  return `<div class="card">
    ${kicker()}
    <h1 class="node-title">${md(node.title)}</h1>
    ${node.body.map((p) => `<p>${md(p)}</p>`).join('')}
    ${node.bullets ? `<ul>${node.bullets.map((b) => `<li>${md(b)}</li>`).join('')}</ul>` : ''}
    <button class="btn" data-action="continue">Continue <kbd>Enter</kbd></button>
  </div>`;
}

function renderViz(node) {
  const steps = node.steps;
  const last = vizStep >= steps.length - 1;
  const fn = VIZ[node.viz];
  return `<div class="card">
    ${kicker()}
    <h1 class="node-title">${md(node.title)}</h1>
    ${node.body ? node.body.map((p) => `<p>${md(p)}</p>`).join('') : ''}
    <div class="viz-stage">${fn ? fn(node, vizStep) : '<p>unknown viz</p>'}</div>
    <div class="viz-caption">${md(steps[vizStep])}</div>
    <div class="step-dots">${steps.map((_, i) => `<span class="dot ${i === vizStep ? 'on' : ''}"></span>`).join('')}</div>
    ${last
      ? `<button class="btn" data-action="continue">Continue <kbd>Enter</kbd></button>`
      : `<button class="btn" data-action="viz-next">Next step <kbd>Enter</kbd></button>`}
  </div>`;
}

function optionClass(opt, i, pend) {
  if (!pend) return 'option';
  if (i === pend.pick) {
    if (pend.kind === 'quiz') return opt.correct ? 'option picked-good' : 'option picked-bad';
    return opt.good ? 'option picked-good' : 'option picked-bad';
  }
  if (pend.kind === 'quiz' && opt.correct) return 'option picked-good';
  return 'option dim';
}

function feedbackHtml(pend, opt) {
  const kind = pend.kind === 'quiz' ? (pend.correct ? 'good' : 'bad') : opt.good ? 'good' : 'bad';
  const tag = pend.kind === 'quiz' ? (pend.correct ? 'Correct' : 'Not quite') : opt.good ? 'Good call' : 'Risky';
  return `<div class="feedback ${kind}"><span class="tag">${tag}</span>${md(opt.feedback)}</div>`;
}

function renderChoiceLike(node) {
  const pend = pendingAnswer();
  const simDone = node.type === 'sim' && engine.state.simStep >= node.steps.length;
  const step = node.type === 'sim' ? node.steps[Math.min(engine.state.simStep, node.steps.length - 1)] : node;
  const question = node.type === 'quiz' ? node.question : step.prompt;
  const options = step.options;
  const pickedOpt = pend && !simDone ? options[pend.pick] : null;
  const prevFb = node.type === 'sim' && !simDone ? prevStepFeedback('sim') : null;

  const simBits = node.type === 'sim' ? simPanel(node) : '';
  const inner = `
    ${kicker()}
    ${node.type === 'sim' ? `<div class="step-dots">step ${Math.min(engine.state.simStep + 1, node.steps.length)} of ${node.steps.length}</div>` : ''}
    ${node.context ? `<div class="context-box">${md(node.context)}</div>` : ''}
    ${simDone ? `<div class="prompt">${md(node.outro ?? 'Done.')}</div>` : `<div class="prompt">${md(question)}</div>`}
    ${simDone ? '' : `<div class="options">
      ${options.map((o, i) => `
        <button class="${optionClass(o, i, pend)}" data-action="option" data-i="${i}" ${pend ? 'disabled' : ''}>
          <span class="key">${i + 1}</span><span>${md(o.label)}</span>
        </button>`).join('')}
    </div>`}
    ${pend && pickedOpt ? feedbackHtml(pend, pickedOpt) : ''}
    ${!pend && prevFb ? feedbackHtml(prevFb, { good: prevFb.good, feedback: prevFb.feedback }) : ''}
    ${pend ? `<button class="btn" data-action="continue">Continue <kbd>Enter</kbd></button>` : ''}
  `;

  if (node.type === 'sim') {
    return `<div class="card"><div class="sim-grid"><div>${inner}</div>${simBits}</div></div>`;
  }
  return `<div class="card">${inner}</div>`;
}

function simPanel(node) {
  const lines = engine.state.answers
    .filter((a) => a.kind === 'sim' && a.observe)
    .map((a) => a.observe);
  const cls = (o) => (o.includes('GUARDRAIL') ? 't-warn' : o.startsWith('tool:') || o.startsWith('user:') ? 't-observe' : 't-sys');
  return `<div class="trace">
    <div class="t-sys">agent trace — capstone</div>
    <div class="t-sys">${esc(node.intro)}</div>
    ${lines.map((l) => `<div class="${cls(l)}">${esc(l)}</div>`).join('')}
  </div>`;
}

function miniBar(total, budget) {
  const pct = Math.min(100, (total / budget) * 100);
  const over = total > budget;
  return `<div class="mini-bar ${over ? 'over' : ''}"><div class="mini-fill" style="width:${pct}%"></div></div>`;
}

function renderBudget(node) {
  const pend = pendingAnswer();
  const total = [...budgetSel].reduce((s, id) => s + (node.items.find((i) => i.id === id)?.cost ?? 0), 0);
  const over = total > node.budget;
  return `<div class="card">
    ${kicker()}
    <h1 class="node-title">${md(node.title ?? 'Context budget')}</h1>
    <p>${md(node.intro)}</p>
    <div class="budget-head ${over ? 'over' : ''}">
      <span>in context: <b>${total.toLocaleString()}</b> / ${node.budget.toLocaleString()} tokens</span>
      ${miniBar(total, node.budget)}
      <span>${budgetSel.size} selected</span>
    </div>
    <div class="budget-items">
      ${node.items.map((it) => `
        <label class="budget-item ${budgetSel.has(it.id) ? 'on' : ''}">
          <input type="checkbox" data-action="budget-toggle" data-id="${it.id}" ${budgetSel.has(it.id) ? 'checked' : ''} ${pend ? 'disabled' : ''} />
          <span>${md(it.label)}<span class="blurb">${md(it.blurb)}</span></span>
          <span class="cost">${it.cost.toLocaleString()} tok</span>
        </label>`).join('')}
    </div>
    ${pend ? `<div class="feedback ${pend.over ? 'bad' : 'good'}">
        <span class="tag">${pend.over ? 'Over budget' : `Score ${pend.score}/100`}</span>
        ${md(node.explain)}
      </div>` : ''}
    ${pend
      ? `<button class="btn" data-action="continue">Continue <kbd>Enter</kbd></button>`
      : `<button class="btn" data-action="budget-submit" ${budgetSel.size === 0 ? 'disabled' : ''}>Lock in context <kbd>Enter</kbd></button>`}
  </div>`;
}

function spectrumFeedbackHtml(a) {
  const node = E.currentNode(engine);
  return `<div class="feedback ${a.good ? 'good' : 'bad'}">
    <span class="tag">you picked: ${esc(a.levelLabel)} · ${a.good ? 'well matched' : `best fit: ${esc(node.levels[a.best])}`}</span>
    ${md(a.feedback)}
  </div>`;
}

function renderSpectrum(node) {
  const tasks = node.tasks;
  const done = engine.state.simStep >= tasks.length;
  const task = done ? null : tasks[engine.state.simStep];
  const pend = pendingAnswer(); // non-null only when all tasks are done
  const prevFb = done ? null : prevStepFeedback('spectrum');
  const n = engine.state.simStep;
  return `<div class="card">
    ${kicker()}
    <div class="step-dots">task ${Math.min(n + 1, tasks.length)} of ${tasks.length}</div>
    <h1 class="node-title">${md(node.title ?? 'Pick a control level')}</h1>
    <p>${md(done ? (node.explain ?? '') : (node.intro ?? ''))}</p>
    ${task ? `
      <div class="spec-task">
        <div class="prompt">${md(task.label)}</div>
        <p class="spec-scenario">${md(task.scenario)}</p>
        <div class="spec-ctl">
          <input type="range" min="0" max="${node.levels.length - 1}" step="1" value="${Math.min(2, node.levels.length - 1)}" data-role="spec-range" ${pend ? 'disabled' : ''} />
          <div class="spec-labels static">${node.levels.map((l, i) => `<span data-level="${i}">${esc(l)}</span>`).join('')}</div>
        </div>
      </div>
      ${prevFb ? spectrumFeedbackHtml(prevFb) : ''}
      ${pend
        ? `<button class="btn" data-action="continue">Continue <kbd>Enter</kbd></button>`
        : `<button class="btn" data-action="spectrum-submit">Lock in level <kbd>Enter</kbd></button>`}
    ` : `
      ${pend ? spectrumFeedbackHtml(pend) : ''}
      <button class="btn" data-action="continue">Continue <kbd>Enter</kbd></button>`}
  </div>`;
}

function bar(label, val) {
  return `<div class="bar-row"><span>${esc(label)}</span>
    <div class="bar-track"><div class="bar-fill" style="width:${val}%"></div></div>
    <span class="bar-val">${val}</span></div>`;
}

function renderRecap(node) {
  const s = E.scoreSession(engine);
  const timeUp = E.elapsedSeconds(engine) >= track.sessionMinutes * 60;
  const recapNode = node ?? track.modules[track.modules.length - 1].nodes[0];
  const hasSim = engine.state.answers.some((a) => a.kind === 'sim');
  return `<div class="card">
    ${kicker()}
    <div class="score-hero">
      <div class="score-num">${s.overall}</div>
      <div class="score-label">overall score / 100 ${timeUp ? '· time ran out' : ''}</div>
    </div>
    <div class="bars">
      ${bar('Knowledge (choices & quiz)', s.knowledge)}
      ${bar('Context discipline', s.context)}
      ${bar('Guardrail compliance', s.guardrails)}
      ${bar('Verification', s.verification)}
    </div>
    ${hasSim ? `<div class="sim-stats">
      <span class="stat-chip">capstone context used: <b>${s.simContextTokens.toLocaleString()} tok</b></span>
      <span class="stat-chip">guardrails tripped: <b>${s.simGuardrailTrips}</b></span>
      <span class="stat-chip">verified with executed checks: <b>${s.simVerified ? 'yes' : 'no'}</b></span>
    </div>` : ''}
    <span class="stat-chip" style="margin-bottom:18px;display:inline-block">answers recorded: <b>${s.answers}</b></span>
    <h1 class="node-title" style="font-size:19px">What you covered</h1>
    <ul class="recap-list">${(recapNode.concepts ?? []).map((c) => `<li>${md(c)}</li>`).join('')}</ul>
    <h1 class="node-title next-topics" style="font-size:19px">Next topics</h1>
    <ul>${(recapNode.nextTopics ?? []).map((c) => `<li>${md(c)}</li>`).join('')}</ul>
    <button class="btn" data-action="restart">Restart this track</button>
    <button class="btn secondary" data-action="home">Back to tracks</button>
  </div>`;
}

function renderMain() {
  const main = document.getElementById('main');
  if (!engine) {
    main.innerHTML = renderHome();
    lastNodeId = null;
    return;
  }
  if (engine.state.finished) {
    main.innerHTML = renderRecap(null);
    lastNodeId = null;
    return;
  }
  const node = E.currentNode(engine);
  if (!node) { main.innerHTML = renderRecap(null); return; }
  if (node.id !== lastNodeId) { budgetSel = new Set(); vizStep = 0; lastNodeId = node.id; }

  switch (node.type) {
    case 'info': main.innerHTML = renderInfo(node); break;
    case 'viz': main.innerHTML = renderViz(node); break;
    case 'choice':
    case 'quiz':
    case 'sim': main.innerHTML = renderChoiceLike(node); break;
    case 'budget': main.innerHTML = renderBudget(node); break;
    case 'spectrum': main.innerHTML = renderSpectrum(node); break;
    case 'recap': {
      const s = E.scoreSession(engine);
      main.innerHTML = `<div class="card">
        ${kicker()}
        <h1 class="node-title">${md(node.title)}</h1>
        <p>You reached the end. Score so far: <b>${s.overall}/100</b> (${s.answers} answers recorded).</p>
        <button class="btn" data-action="finish">See full results <kbd>Enter</kbd></button>
        <button class="btn secondary" data-action="home">Back to tracks</button>
      </div>`;
      break;
    }
    default: main.innerHTML = `<div class="card"><p>Unknown node type: ${esc(node.type)}</p></div>`;
  }
}

function renderAll() {
  renderChrome();
  renderMain();
}

// ---------- interactions ----------
document.body.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;

  if (action === 'start') { startTrack(el.dataset.track); return; }
  if (action === 'home') { goHome(); return; }
  if (!engine) return;
  const node = E.currentNode(engine);

  if (action === 'continue' || action === 'finish') {
    E.advance(engine);
    save();
    renderAll();
  } else if (action === 'viz-next' && node?.type === 'viz') {
    vizStep = Math.min(vizStep + 1, node.steps.length - 1);
    renderMain();
  } else if (action === 'option' && node) {
    if (pendingAnswer()) return;
    E.answerChoice(engine, Number(el.dataset.i));
    save();
    renderAll();
  } else if (action === 'budget-toggle' && node?.type === 'budget') {
    const id = el.dataset.id;
    if (budgetSel.has(id)) budgetSel.delete(id); else budgetSel.add(id);
    renderMain();
  } else if (action === 'budget-submit' && node?.type === 'budget') {
    if (pendingAnswer()) return;
    E.submitBudget(engine, [...budgetSel]);
    save();
    renderAll();
  } else if (action === 'spectrum-submit' && node?.type === 'spectrum') {
    const range = document.querySelector('[data-role="spec-range"]');
    if (!range) return;
    E.answerSpectrum(engine, Number(range.value));
    save();
    renderAll();
  } else if (action === 'restart') {
    try { localStorage.removeItem(saveKey(track)); } catch { /* ignore */ }
    engine = E.createEngine(track);
    lastNodeId = null;
    renderAll();
  }
});

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter') {
    const btn = document.querySelector(
      '#main [data-action="viz-next"], #main [data-action="continue"], #main [data-action="finish"], #main [data-action="budget-submit"]:not([disabled]), #main [data-action="spectrum-submit"]'
    );
    if (btn) { ev.preventDefault(); btn.click(); }
  } else if (/^[1-9]$/.test(ev.key)) {
    const k = Number(ev.key) - 1;
    if (!engine) {
      const card = document.querySelector(`#main [data-action="start"][data-track="${content.tracks[k]?.id}"]`);
      if (card) card.click();
      return;
    }
    if (pendingAnswer()) return;
    const node = E.currentNode(engine);
    if (node && (node.type === 'choice' || node.type === 'quiz' || node.type === 'sim')) {
      const btn = document.querySelector(`#main [data-action="option"][data-i="${k}"]`);
      if (btn) btn.click();
    }
  }
});

// ---------- timer ----------
setInterval(() => {
  if (!engine) return;
  const rem = E.remainingSeconds(engine);
  const t = document.getElementById('timer');
  t.textContent = fmt(rem);
  t.classList.toggle('low', rem <= 300 && !engine.state.finished);
  if (rem === 0 && !engine.state.finished) {
    E.finishNow(engine);
    save();
    renderAll();
  }
}, 1000);

renderAll();
