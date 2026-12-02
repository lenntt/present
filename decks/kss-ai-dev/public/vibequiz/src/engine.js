// Session engine for agentic-101. Pure logic, no DOM access, so the entire
// learning flow can be driven and verified from Node tests.
//
// A track: { id, title, subtitle, sessionMinutes, modules: [...] }
// Node types in content modules:
//   info     { id, type:'info',     title, body:[...], bullets:[...] }
//   viz      { id, type:'viz',      viz, title, body?, steps:[...], data? }
//   choice   { id, type:'choice',   prompt, context?, options:[{label, feedback, good?}] }
//   quiz     { id, type:'quiz',     question, options:[{label, correct?, feedback}] }
//   budget   { id, type:'budget',   intro, budget, items:[{id,label,cost,blurb,good?,bad?}], essential:[ids], explain }
//   sim      { id, type:'sim',      intro, steps:[{prompt, options:[{label, feedback, observe, good?, effects?}]}], outro }
//   spectrum { id, type:'spectrum', intro, levels:[...], tasks:[{id,label,scenario,best,feedback}], explain }
//   recap    { id, type:'recap',    title, concepts?, nextTopics? }

export const VIZ_TYPES = ['loop', 'context-bar', 'gate', 'pipeline', 'spectrum'];

export function createEngine(track, now = Date.now()) {
  return {
    track,
    state: {
      trackId: track.id,
      moduleIndex: 0,
      nodeIndex: 0,
      simStep: 0,
      answers: [],
      sim: { context: 0, guardrails: 0, verified: false },
      startedAt: now,
      finished: false,
      finishedAt: null,
    },
  };
}

export function hydrate(track, json, now = Date.now()) {
  const engine = createEngine(track, now);
  try {
    const s = JSON.parse(json);
    if (s && typeof s === 'object' && s.trackId === track.id && Number.isInteger(s.moduleIndex) && Array.isArray(s.answers)) {
      engine.state = { ...engine.state, ...s };
    }
  } catch {
    // corrupted save: start fresh
  }
  return engine;
}

export function serialize(engine) {
  return JSON.stringify(engine.state);
}

export function currentModule(engine) {
  return engine.track.modules[engine.state.moduleIndex] ?? null;
}

export function currentNode(engine) {
  const m = currentModule(engine);
  return m ? (m.nodes[engine.state.nodeIndex] ?? null) : null;
}

export function elapsedSeconds(engine, now = Date.now()) {
  const end = engine.state.finishedAt ?? now;
  return Math.max(0, Math.floor((end - engine.state.startedAt) / 1000));
}

export function remainingSeconds(engine, now = Date.now()) {
  const total = engine.track.sessionMinutes * 60;
  return Math.max(0, total - elapsedSeconds(engine, now));
}

export function progress01(engine) {
  if (engine.state.finished) return 1;
  const mods = engine.track.modules;
  let done = 0;
  for (let i = 0; i < engine.state.moduleIndex && i < mods.length; i++) done += mods[i].nodes.length;
  done += engine.state.nodeIndex;
  const total = mods.reduce((n, m) => n + m.nodes.length, 0);
  return Math.min(1, done / Math.max(1, total));
}

function record(engine, entry) {
  const m = currentModule(engine);
  const n = currentNode(engine);
  engine.state.answers.push({ moduleId: m?.id, nodeId: n?.id, ...entry });
}

// Handles choice, quiz and one sim step. Returns the picked option.
export function answerChoice(engine, optionIndex) {
  const node = currentNode(engine);
  const step = node?.type === 'sim' ? node.steps[engine.state.simStep] : node;
  if (!step || !Array.isArray(step.options)) throw new Error('current node has no options');
  const opt = step.options[optionIndex];
  if (!opt) throw new Error('invalid option index');
  record(engine, {
    kind: node.type,
    pick: optionIndex,
    label: opt.label,
    feedback: opt.feedback,
    observe: opt.observe ?? null,
    good: typeof opt.good === 'boolean' ? opt.good : undefined,
    correct: opt.correct,
  });
  if (node.type === 'sim') {
    const fx = opt.effects ?? {};
    if (fx.context) engine.state.sim.context += fx.context;
    if (fx.guardrail) engine.state.sim.guardrails += 1;
    if (fx.verified) engine.state.sim.verified = true;
    engine.state.simStep += 1;
  }
  return opt;
}

// One spectrum-capstone task: pick a control level for the current task.
export function answerSpectrum(engine, level) {
  const node = currentNode(engine);
  if (!node || node.type !== 'spectrum') throw new Error('current node is not a spectrum node');
  const task = node.tasks[engine.state.simStep];
  if (!task) throw new Error('no current spectrum task');
  const lvl = Math.max(0, Math.min(node.levels.length - 1, level));
  const good = Math.abs(lvl - task.best) <= 1;
  record(engine, {
    kind: 'spectrum',
    taskId: task.id,
    label: task.label,
    level: lvl,
    levelLabel: node.levels[lvl],
    best: task.best,
    good,
    feedback: task.feedback,
  });
  engine.state.simStep += 1;
  return { ...task, level: lvl, levelLabel: node.levels[lvl], good };
}

// Multi-select "context budget" node. Returns scoring detail.
export function submitBudget(engine, itemIds) {
  const node = currentNode(engine);
  if (!node || node.type !== 'budget') throw new Error('current node is not a budget node');
  const picked = new Set(itemIds);
  const total = node.items.filter((i) => picked.has(i.id)).reduce((s, i) => s + i.cost, 0);
  const missing = (node.essential ?? []).filter((id) => !picked.has(id));
  const bad = node.items.filter((i) => picked.has(i.id) && i.bad);
  const good = node.items.filter((i) => picked.has(i.id) && i.good);
  let score = 100 - missing.length * 25 - bad.length * 15 + good.length * 10;
  if (total > node.budget) score = 0;
  score = Math.max(0, Math.min(100, score));
  record(engine, {
    kind: 'budget',
    picks: [...picked],
    total,
    over: total > node.budget,
    score,
    missing,
    feedback: node.explain,
  });
  return { total, over: total > node.budget, score, missing };
}

function itemsOf(node) {
  return node.type === 'sim' ? node.steps : node.type === 'spectrum' ? node.tasks : null;
}

// Moves forward. Inside sim/spectrum nodes, stays until all steps/tasks are answered.
export function advance(engine, now = Date.now()) {
  const node = currentNode(engine);
  const items = node ? itemsOf(node) : null;
  if (items && engine.state.simStep < items.length) return node;
  const m = currentModule(engine);
  if (m && engine.state.nodeIndex < m.nodes.length - 1) {
    engine.state.nodeIndex += 1;
    return currentNode(engine);
  }
  if (engine.state.moduleIndex < engine.track.modules.length - 1) {
    engine.state.moduleIndex += 1;
    engine.state.nodeIndex = 0;
    engine.state.simStep = 0;
    return currentNode(engine);
  }
  engine.state.finished = true;
  engine.state.finishedAt = now;
  return null;
}

export function finishNow(engine, now = Date.now()) {
  engine.state.finished = true;
  engine.state.finishedAt = now;
}

export function scoreSession(engine) {
  const a = engine.state.answers;
  const quizzes = a.filter((x) => x.kind === 'quiz');
  const decisions = a.filter((x) => ['choice', 'sim', 'spectrum'].includes(x.kind) && typeof x.good === 'boolean');
  const kTotal = quizzes.length + decisions.length;
  const kCorrect = quizzes.filter((x) => x.correct).length + decisions.filter((x) => x.good).length;
  const knowledge = kTotal ? Math.round((100 * kCorrect) / kTotal) : 100;

  const budget = a.find((x) => x.kind === 'budget');
  const budgetScore = budget ? budget.score : 100;

  const sim = engine.state.sim;
  const hasSim = a.some((x) => x.kind === 'sim');
  const simContextScore = Math.max(0, Math.round(100 - Math.max(0, sim.context - 3000) / 80));
  const context = Math.round(0.5 * budgetScore + 0.5 * simContextScore);
  const guardrails = !hasSim ? 100 : sim.guardrails === 0 ? 100 : Math.max(0, 100 - 50 * sim.guardrails);
  const verification = !hasSim ? 100 : sim.verified ? 100 : 25;

  const overall = Math.round(0.35 * knowledge + 0.25 * context + 0.25 * guardrails + 0.15 * verification);
  return {
    overall,
    knowledge,
    context,
    guardrails,
    verification,
    simContextTokens: sim.context,
    simGuardrailTrips: sim.guardrails,
    simVerified: sim.verified,
    answers: a.length,
  };
}
