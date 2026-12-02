import m1 from './m1.js';
import m2 from './m2.js';
import m3 from './m3.js';
import m4 from './m4.js';
import m5 from './m5.js';
import m6 from './m6.js';
import m7 from './m7.js';
import m8 from './m8.js';
import t1 from './t1.js';
import t2 from './t2.js';
import t3 from './t3.js';
import t4 from './t4.js';
import t5 from './t5.js';
import t6 from './t6.js';

export const track1 = {
  id: 'foundations',
  title: 'Track 1 · Foundations',
  subtitle: 'Agent loop, tools, context, skills, guardrails, verification — the core concepts of agentic software engineering.',
  sessionMinutes: 30,
  modules: [m1, m2, m3, m4, m5, m6, m7, m8],
};

export const track2 = {
  id: 'alignment-control',
  title: 'Track 2 · Alignment & control',
  subtitle: 'Plan before code: /grill-me to align, the plan artifact, /to-issues, staying in control with tools, and when vibe coding is safe.',
  sessionMinutes: 30,
  modules: [t1, t2, t3, t4, t5, t6],
};

export function getTrack(id) {
  return content.tracks.find((t) => t.id === id) ?? null;
}

const content = {
  title: 'agentic-101',
  tracks: [track1, track2],
};

export default content;
